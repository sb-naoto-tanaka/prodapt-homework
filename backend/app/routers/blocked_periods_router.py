from fastapi import APIRouter, Depends, HTTPException, status
from lib.auth import get_current_doctor
from lib.database import get_db
from models.doctor import Doctor
from schemas.doctor_schema import BlockedPeriodCreate
from services.blocked_period_service import BlockedPeriodService
from sqlalchemy.orm import Session

router = APIRouter(tags=["blocked_periods"])


@router.get("/blocked-periods", response_model=dict)
async def get_blocked_periods(
    current_doctor: Doctor = Depends(get_current_doctor),
    db: Session = Depends(get_db),
):
    service = BlockedPeriodService(db)
    periods = service.get_blocked_periods(current_doctor.id)
    return {"status": "success", "data": periods}


@router.post("/blocked-periods", response_model=dict)
async def create_blocked_period(
    period_data: BlockedPeriodCreate,
    current_doctor: Doctor = Depends(get_current_doctor),
    db: Session = Depends(get_db),
):
    service = BlockedPeriodService(db)
    period = service.create_blocked_period(current_doctor.id, period_data)
    return {"status": "success", "data": period}


@router.delete("/blocked-periods/{period_id}")
async def delete_blocked_period(
    period_id: int,
    current_doctor: Doctor = Depends(get_current_doctor),
    db: Session = Depends(get_db),
):
    service = BlockedPeriodService(db)
    deleted = service.delete_blocked_period(current_doctor.id, period_id)
    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Blocked period not found"
        )
    return {"status": "success", "message": "Blocked period deleted successfully."}
