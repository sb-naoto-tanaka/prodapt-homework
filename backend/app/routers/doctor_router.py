from fastapi import APIRouter, Depends
from lib.database import get_db
from services.doctor_service import DoctorService
from sqlalchemy.orm import Session

router = APIRouter()


@router.get("/doctors/{doctor_id}", response_model=dict)
async def get_doctor(
    doctor_id: int,
    db: Session = Depends(get_db),
):
    """Get doctor's public information."""
    service = DoctorService(db)
    doctor = service.get_doctor_by_id(doctor_id)

    return {
        "status": "success",
        "data": {"id": doctor.id, "name": doctor.name, "email": doctor.email},
    }
