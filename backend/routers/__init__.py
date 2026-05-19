from fastapi import APIRouter
from .class9 import class9_router
from .class10 import class10_router
from .class11 import class11_router
from .class12 import class12_router

api_router = APIRouter(prefix="/api")
api_router.include_router(class9_router)
api_router.include_router(class10_router)
api_router.include_router(class11_router)
api_router.include_router(class12_router)


@api_router.get("/health")
async def health():
    return {"status": "ok"}
