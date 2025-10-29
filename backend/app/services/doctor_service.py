from fastapi import HTTPException, status
from repositories.doctor_repository import DoctorRepository
from sqlalchemy.orm import Session

# Constants
DOCTOR_NOT_FOUND_MSG = "Doctor not found"


class DoctorService:
    def __init__(self, db: Session):
        self.db = db
        self.doctor_repo = DoctorRepository(db)

    def get_doctor_by_id(self, doctor_id: int):
        """Get doctor by ID."""
        doctor = self.doctor_repo.get_by_id(doctor_id)
        if not doctor:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail=DOCTOR_NOT_FOUND_MSG
            )
        return doctor
