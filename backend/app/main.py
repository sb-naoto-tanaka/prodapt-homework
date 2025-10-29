import logging

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers.appointment_router import router as appointment_router
from routers.auth_router import router as auth_router
from routers.availability_router import router as availability_router
from routers.availability_slots_router import router as availability_slots_router
from routers.blocked_periods_router import router as blocked_periods_router
from routers.doctor_router import router as doctor_router

load_dotenv()

# ログ設定
logging.basicConfig(level=logging.DEBUG)
logger = logging.getLogger(__name__)


app = FastAPI(
    title="Doctor SaaS REST API",
    description="Doctor SaaS REST API Documentation",
    version="1.0.0",
)

# CORS設定
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth_router)
app.include_router(doctor_router)
app.include_router(appointment_router)
app.include_router(availability_router)
app.include_router(availability_slots_router)
app.include_router(blocked_periods_router)


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", host="0.0.0.0", port=8010, reload=True, log_level="debug")
