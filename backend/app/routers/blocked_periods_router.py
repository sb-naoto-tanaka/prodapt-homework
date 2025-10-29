from fastapi import APIRouter, Depends
from lib.auth import get_current_doctor
from lib.database import get_db
from models.doctor import Doctor
from schemas.doctor_schema import BlockedPeriodCreate
from services.blocked_period_service import BlockedPeriodService
from sqlalchemy.orm import Session

router = APIRouter()


@router.get("/blocked-periods", response_model=dict)
async def get_blocked_periods(
    current_doctor: Doctor = Depends(get_current_doctor),
    db: Session = Depends(get_db),
):
    """Get blocked periods for the authenticated doctor."""
    service = BlockedPeriodService(db)
    periods = service.get_blocked_periods(current_doctor.id)
    return {"status": "success", "data": periods}


@router.post("/blocked-periods", response_model=dict)
async def create_blocked_period(
    period_data: BlockedPeriodCreate,
    current_doctor: Doctor = Depends(get_current_doctor),
    db: Session = Depends(get_db),
):
    """Create a new blocked period for the authenticated doctor."""
    service = BlockedPeriodService(db)
    period = service.create_blocked_period(current_doctor.id, period_data)
    return {"status": "success", "data": period}
