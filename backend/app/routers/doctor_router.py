from datetime import date
from typing import List

from fastapi import APIRouter, Depends, Query
from lib.auth import get_current_doctor
from lib.database import get_db
from models.doctor import Doctor
from schemas.doctor_schema import (
    AppointmentCreate,
    AppointmentResponse,
    AppointmentUpdate,
    AvailabilityResponse,
    AvailabilitySlotCreate,
    AvailabilitySlotResponse,
    BlockedPeriodCreate,
    BlockedPeriodResponse,
)
from services.doctor_service import DoctorService
from sqlalchemy.orm import Session

router = APIRouter()


# Public endpoints for patients
@router.get("/doctors/{doctor_id}/availability", response_model=AvailabilityResponse)
async def get_doctor_availability(
    doctor_id: int,
    from_date: date = Query(..., alias="from"),
    to_date: date = Query(..., alias="to"),
    db: Session = Depends(get_db),
):
    """Get doctor's availability for a date range."""
    service = DoctorService(db)
    return service.get_doctor_availability(doctor_id, from_date, to_date)


@router.post("/doctors/{doctor_id}/appointments", response_model=AppointmentResponse)
async def create_appointment(
    doctor_id: int, appointment_data: AppointmentCreate, db: Session = Depends(get_db)
):
    """Create a new appointment with a doctor."""
    service = DoctorService(db)
    return service.create_appointment(doctor_id, appointment_data)


# Protected endpoints for doctors
@router.get("/me/appointments", response_model=List[AppointmentResponse])
async def get_my_appointments(
    current_doctor: Doctor = Depends(get_current_doctor), db: Session = Depends(get_db)
):
    """Get all appointments for the authenticated doctor."""
    service = DoctorService(db)
    return service.get_appointments(current_doctor.id)


@router.patch("/appointments/{appointment_id}", response_model=AppointmentResponse)
async def update_appointment(
    appointment_id: int,
    update_data: AppointmentUpdate,
    current_doctor: Doctor = Depends(get_current_doctor),
    db: Session = Depends(get_db),
):
    """Update an appointment status."""
    service = DoctorService(db)
    # Note: In a real app, you'd verify the appointment belongs to the current doctor
    return service.update_appointment(appointment_id, update_data)


@router.get("/me/availability-slots", response_model=List[AvailabilitySlotResponse])
async def get_my_availability_slots(
    current_doctor: Doctor = Depends(get_current_doctor), db: Session = Depends(get_db)
):
    """Get availability slots for the authenticated doctor."""
    service = DoctorService(db)
    return service.get_availability_slots(current_doctor.id)


@router.post("/me/availability-slots", response_model=AvailabilitySlotResponse)
async def create_availability_slot(
    slot_data: AvailabilitySlotCreate,
    current_doctor: Doctor = Depends(get_current_doctor),
    db: Session = Depends(get_db),
):
    """Create a new availability slot for the authenticated doctor."""
    service = DoctorService(db)
    return service.create_availability_slot(current_doctor.id, slot_data)


@router.get("/me/blocked-periods", response_model=List[BlockedPeriodResponse])
async def get_my_blocked_periods(
    current_doctor: Doctor = Depends(get_current_doctor), db: Session = Depends(get_db)
):
    """Get blocked periods for the authenticated doctor."""
    service = DoctorService(db)
    return service.get_blocked_periods(current_doctor.id)


@router.post("/me/blocked-periods", response_model=BlockedPeriodResponse)
async def create_blocked_period(
    period_data: BlockedPeriodCreate,
    current_doctor: Doctor = Depends(get_current_doctor),
    db: Session = Depends(get_db),
):
    """Create a new blocked period for the authenticated doctor."""
    service = DoctorService(db)
    return service.create_blocked_period(current_doctor.id, period_data)
