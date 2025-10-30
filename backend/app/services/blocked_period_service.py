from typing import List

from fastapi import HTTPException, status
from repositories.blocked_period_repository import BlockedPeriodRepository
from repositories.doctor_repository import DoctorRepository
from schemas.doctor_schema import BlockedPeriodCreate
from sqlalchemy.orm import Session

# Constants
DOCTOR_NOT_FOUND_MSG = "Doctor not found"
END_TIME_AFTER_START_MSG = "End time must be after start time"


class BlockedPeriodService:
    def __init__(self, db: Session):
        self.db = db
        self.blocked_period_repo = BlockedPeriodRepository(db)
        self.doctor_repo = DoctorRepository(db)

    def create_blocked_period(
        self, doctor_id: int, period_data: BlockedPeriodCreate
    ) -> dict:
        # Check if doctor exists
        doctor = self.doctor_repo.get_by_id(doctor_id)
        if not doctor:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail=DOCTOR_NOT_FOUND_MSG
            )

        # Validate period
        if period_data.ends_at <= period_data.starts_at:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=END_TIME_AFTER_START_MSG,
            )

        period = self.blocked_period_repo.create(doctor_id, period_data)
        return {
            "id": period.id,
            "starts_at": period.starts_at.isoformat(),
            "ends_at": period.ends_at.isoformat(),
            "reason": period.reason,
        }

    def get_blocked_periods(self, doctor_id: int) -> List[dict]:
        # Check if doctor exists
        doctor = self.doctor_repo.get_by_id(doctor_id)
        if not doctor:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail=DOCTOR_NOT_FOUND_MSG
            )

        periods = self.blocked_period_repo.get_by_doctor_id(doctor_id)
        return [
            {
                "id": period.id,
                "starts_at": period.starts_at.isoformat(),
                "ends_at": period.ends_at.isoformat(),
                "reason": period.reason,
            }
            for period in periods
        ]

    def delete_blocked_period(self, doctor_id: int, period_id: int) -> bool:
        # Check if doctor exists
        doctor = self.doctor_repo.get_by_id(doctor_id)
        if not doctor:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail=DOCTOR_NOT_FOUND_MSG
            )

        period = self.blocked_period_repo.get_by_id(period_id)
        if not period or period.doctor_id != doctor_id:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Blocked period not found"
            )

        return self.blocked_period_repo.delete(period_id)
