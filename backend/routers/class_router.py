from datetime import datetime
from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from typing import Optional
import json
from utils.api_handler import filter_results, stream_results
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

    @router.get(f"/get-result-types/{class_num}/{{year}}")
    async def get_result_types(year: str):
        try:
            if class_num not in [11, 12]:
                raise HTTPException(status_code=400, detail="Only classes 11 and 12 have result types")
            config = get_class_config(class_num)
            if hasattr(config, 'get_result_type_options'):
                result_types = config.get_result_type_options(year)
            else:
                raise HTTPException(status_code=500, detail="Result type options not configured")
            return result_types
        except HTTPException:
            raise
        except Exception as e:
            raise HTTPException(status_code=500, detail=str(e))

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

            is_valid, error = validate_roll_range(start_roll, end_roll)
            if not is_valid:
                raise HTTPException(status_code=400, detail=error)

            async def event_stream():
                collected = []
                try:
                    for result in stream_results(
                        (int(start_roll), int(end_roll)), year, class_num, faculty, result_type
                    ):
                        collected.append(result)
                        yield f"data: {json.dumps({'type': 'result', 'data': result})}\n\n"

                    filtered = filter_results(collected, search_type, query)
                    yield f"data: {json.dumps({'type': 'complete', 'results': filtered, 'count': len(filtered)})}\n\n"
                except Exception as e:
                    yield f"data: {json.dumps({'type': 'error', 'message': str(e)})}\n\n"

            return StreamingResponse(event_stream(), media_type="text/event-stream")

        except HTTPException:
            raise
        except Exception:
            raise HTTPException(status_code=500, detail="An error occurred during search")

    return router
