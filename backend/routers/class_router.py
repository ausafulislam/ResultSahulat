import asyncio
import logging
from datetime import datetime
from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from typing import Optional
import json
from utils.api_handler import filter_results, stream_results

logger = logging.getLogger(__name__)
from utils.validators import (
    validate_roll_range,
    validate_search_query,
    validate_year,
    validate_class,
)
from configs import get_class_config


class SearchRequest(BaseModel):
    type: str
    query: str = ""
    startRoll: str = ""
    endRoll: str = ""
    year: str = str(datetime.now().year)
    faculty: Optional[str] = None
    resultType: Optional[str] = None


def create_class_router(class_num: int) -> APIRouter:
    router = APIRouter(tags=[f"Class {class_num}"])

    if class_num in [11, 12]:
        @router.get(f"/get-result-types/{class_num}/{{year}}")
        async def get_result_types(year: str):
            try:
                config = get_class_config(class_num)
                if hasattr(config, 'get_result_type_options'):
                    return config.get_result_type_options(year)
                raise HTTPException(status_code=500, detail="Result type options not configured")
            except HTTPException:
                raise
            except Exception as e:
                logger.error("Result types error for class %s year %s: %s", class_num, year, e)
                raise HTTPException(status_code=500, detail="Failed to load result types")

    @router.post(f"/search/class{class_num}")
    async def search_class(request: SearchRequest):
        try:
            search_type = request.type.strip()
            query = (request.query or "").strip()
            start_roll = request.startRoll
            end_roll = request.endRoll
            year = request.year
            faculty = request.faculty
            result_type = request.resultType

            if search_type not in ["range", "name", "institute", "individual"]:
                raise HTTPException(status_code=400, detail="Invalid search type")

            is_valid, error = validate_year(year, class_num)
            if not is_valid:
                raise HTTPException(status_code=400, detail=error)

            is_valid, error = validate_class(class_num)
            if not is_valid:
                raise HTTPException(status_code=400, detail=error)

            is_valid, error = validate_search_query(search_type, query)
            if not is_valid:
                raise HTTPException(status_code=400, detail=error)

            if search_type in ["range", "individual"]:
                is_valid, error = validate_roll_range(start_roll, end_roll)
                if not is_valid:
                    raise HTTPException(status_code=400, detail=error)

            async def event_stream():
                collected = []
                queue = asyncio.Queue()
                loop = asyncio.get_event_loop()
                errors = {"server_down": 0, "not_found": 0, "invalid_response": 0, "network_error": 0}
                total_attempted = 0

                def _run_search():
                    try:
                        sr = int(start_roll) if start_roll else 0
                        er = int(end_roll) if end_roll else 0
                        for item_type, payload in stream_results(
                            (sr, er), year, class_num, faculty, result_type
                        ):
                            loop.call_soon_threadsafe(queue.put_nowait, (item_type, payload))
                        loop.call_soon_threadsafe(queue.put_nowait, ('done', None))
                    except Exception as e:
                        logger.error("Search thread crashed for class %s: %s", class_num, e)
                        loop.call_soon_threadsafe(queue.put_nowait, ('thread_error', 'Search engine error'))

                loop.run_in_executor(None, _run_search)

                try:
                    while True:
                        msg_type, payload = await queue.get()
                        if msg_type == 'done':
                            break
                        if msg_type == 'thread_error':
                            raise Exception(payload)
                        total_attempted += 1
                        if msg_type == 'result' and payload is not None:
                            collected.append(payload)
                            yield f"data: {json.dumps({'type': 'result', 'data': payload})}\n\n"
                        elif msg_type == 'error' and payload is not None:
                            code = payload.get("code", "unknown")
                            errors[code] = errors.get(code, 0) + 1

                    server_down_total = errors.get("server_down", 0) + errors.get("network_error", 0)

                    if total_attempted > 5 and server_down_total == total_attempted:
                        yield f"data: {json.dumps({'type': 'error', 'message': 'Result server is not responding. Please try again in a few minutes.', 'persistent': True})}\n\n"
                        return

                    if server_down_total > 0 and len(collected) > 0:
                        yield f"data: {json.dumps({'type': 'warning', 'message': f'{server_down_total} result(s) could not be loaded due to a server issue.'})}\n\n"

                    filtered = filter_results(collected, search_type, query)

                    if len(filtered) == 0 and len(collected) > 0:
                        yield f"data: {json.dumps({'type': 'warning', 'message': f'Search returned 0 results matching &quot;{query}&quot;. Try a different search.'})}\n\n"

                    yield f"data: {json.dumps({'type': 'complete', 'results': filtered, 'count': len(filtered), 'apiError': server_down_total > 0})}\n\n"

                except Exception as e:
                    logger.error("SSE stream error for class %s: %s", class_num, e)
                    yield f"data: {json.dumps({'type': 'error', 'message': 'An unexpected error occurred. Please try again.'})}\n\n"

            return StreamingResponse(event_stream(), media_type="text/event-stream")

        except HTTPException:
            raise
        except Exception:
            raise HTTPException(status_code=500, detail="An error occurred during search")

    return router
