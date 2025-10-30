from datetime import date
from typing import Optional

from fastapi import APIRouter, Depends, Query
from lib.auth import get_current_doctor
from lib.database import get_db
from models.doctor import Doctor
from schemas.doctor_schema import (
    AppointmentCreate,
    AppointmentUpdate,
)
from services.appointment_service import AppointmentService
from sqlalchemy.orm import Session

router = APIRouter(tags=["appointments"])


@router.get("/appointments", response_model=dict)
async def get_appointments(
    doctor_id: Optional[int] = Query(None),
    from_date: Optional[date] = Query(None, alias="from"),
    to_date: Optional[date] = Query(None, alias="to"),
    db: Session = Depends(get_db),
):
    service = AppointmentService(db)
    appointments = service.get_appointments_with_filters(doctor_id, from_date, to_date)
    return {"status": "success", "data": appointments}


@router.post("/appointments", response_model=dict)
async def create_appointment(
    appointment_data: AppointmentCreate, db: Session = Depends(get_db)
):
    service = AppointmentService(db)
    appointment = service.create_appointment_public(appointment_data)
    return {"status": "success", "data": appointment}


@router.patch("/appointments/{appointment_id}", response_model=dict)
async def patch_appointment_status(
    appointment_id: int,
    update_data: AppointmentUpdate,
    current_doctor: Doctor = Depends(get_current_doctor),
    db: Session = Depends(get_db),
):
    service = AppointmentService(db)
    appointment = service.update_appointment_status(
        appointment_id, update_data, current_doctor.id
    )
    return {"status": "success", "data": appointment}


@router.get("/appointments/authorized", response_model=dict)
async def get_doctor_appointments(
    from_date: Optional[date] = Query(None, alias="from"),
    to_date: Optional[date] = Query(None, alias="to"),
    status: Optional[str] = Query(None),
    current_doctor: Doctor = Depends(get_current_doctor),
    db: Session = Depends(get_db),
):
    service = AppointmentService(db)
    result = service.get_doctor_appointments(
        current_doctor.id, from_date, to_date, status, 100, 0
    )
    return {"status": "success", "data": result}
