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

router = APIRouter()


@router.get("/appointments", response_model=dict)
async def get_appointments(
    doctor_id: Optional[int] = Query(None),
    from_date: Optional[date] = Query(None, alias="from"),
    to_date: Optional[date] = Query(None, alias="to"),
    db: Session = Depends(get_db),
):
    """Get appointments with optional filters."""
    service = AppointmentService(db)
    appointments = service.get_appointments_with_filters(doctor_id, from_date, to_date)
    return {"status": "success", "data": appointments}


@router.post("/appointments", response_model=dict)
async def create_appointment(
    appointment_data: AppointmentCreate, db: Session = Depends(get_db)
):
    """Create a new appointment."""
    service = AppointmentService(db)
    appointment = service.create_appointment_public(appointment_data)
    return {"status": "success", "data": appointment}


@router.put("/appointments/{appointment_id}", response_model=dict)
async def update_appointment(
    appointment_id: int,
    update_data: AppointmentUpdate,
    current_doctor: Doctor = Depends(get_current_doctor),
    db: Session = Depends(get_db),
):
    """Update an appointment (requires authentication)."""
    service = AppointmentService(db)
    appointment = service.update_appointment_with_auth(
        appointment_id, update_data, current_doctor.id
    )
    return {"status": "success", "data": appointment}


@router.get("/doctor/appointments", response_model=dict)
async def get_doctor_appointments(
    from_date: Optional[date] = Query(None, alias="from"),
    to_date: Optional[date] = Query(None, alias="to"),
    status: Optional[str] = Query(None),
    limit: int = Query(100),
    offset: int = Query(0),
    current_doctor: Doctor = Depends(get_current_doctor),
    db: Session = Depends(get_db),
):
    """Get appointments for authenticated doctor."""
    service = AppointmentService(db)
    result = service.get_doctor_appointments(
        current_doctor.id, from_date, to_date, status, limit, offset
    )
    return {"status": "success", "data": result}


@router.patch("/appointments/{appointment_id}", response_model=dict)
async def patch_appointment_status(
    appointment_id: int,
    update_data: AppointmentUpdate,
    current_doctor: Doctor = Depends(get_current_doctor),
    db: Session = Depends(get_db),
):
    """Update appointment status (requires authentication)."""
    service = AppointmentService(db)
    appointment = service.update_appointment_status(
        appointment_id, update_data, current_doctor.id
    )
    return {"status": "success", "data": appointment}
