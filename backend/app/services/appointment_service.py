from datetime import date
from typing import List, Optional

from fastapi import HTTPException, status
from repositories.appointment_repository import AppointmentRepository
from repositories.blocked_period_repository import BlockedPeriodRepository
from repositories.doctor_repository import DoctorRepository
from schemas.doctor_schema import (
    AppointmentCreate,
    AppointmentResponse,
    AppointmentUpdate,
)
from sqlalchemy.orm import Session

# Constants
DOCTOR_NOT_FOUND_MSG = "Doctor not found"
APPOINTMENT_NOT_FOUND_MSG = "Appointment not found"
END_TIME_AFTER_START_MSG = "End time must be after start time"


class AppointmentService:
    def __init__(self, db: Session):
        self.db = db
        self.appointment_repo = AppointmentRepository(db)
        self.blocked_period_repo = BlockedPeriodRepository(db)
        self.doctor_repo = DoctorRepository(db)

    def get_appointments_with_filters(
        self, doctor_id: Optional[int], from_date: Optional[date], to_date: Optional[date]
    ) -> List[dict]:
        """Get appointments with optional filters."""
        appointments = self.appointment_repo.get_appointments_with_filters(
            doctor_id, from_date, to_date
        )
        return [
            {
                "id": appointment.id,
                "doctor_id": appointment.doctor_id,
                "starts_at": appointment.starts_at.isoformat(),
                "ends_at": appointment.ends_at.isoformat(),
                "status": appointment.status.value,
            }
            for appointment in appointments
        ]

    def create_appointment_public(self, appointment_data: AppointmentCreate) -> dict:
        """Create appointment from public endpoint."""
        # Check if doctor exists
        doctor = self.doctor_repo.get_by_id(appointment_data.doctor_id)
        if not doctor:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail=DOCTOR_NOT_FOUND_MSG
            )

        # Validate appointment times
        if appointment_data.ends_at <= appointment_data.starts_at:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=END_TIME_AFTER_START_MSG,
            )

        # Check for conflicting appointments
        conflicting_appointments = self.appointment_repo.get_overlapping_appointments(
            appointment_data.doctor_id, appointment_data.starts_at, appointment_data.ends_at
        )
        if conflicting_appointments:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Slot already booked",
            )

        # Check for blocked periods
        blocked_periods = self.blocked_period_repo.get_overlapping_periods(
            appointment_data.doctor_id, appointment_data.starts_at, appointment_data.ends_at
        )
        if blocked_periods:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="Appointment time conflicts with blocked period",
            )

        appointment = self.appointment_repo.create(appointment_data.doctor_id, appointment_data)
        return {
            "id": appointment.id,
            "doctor_id": appointment.doctor_id,
            "starts_at": appointment.starts_at.isoformat(),
            "ends_at": appointment.ends_at.isoformat(),
            "patient_name": appointment.patient_name,
            "patient_email": appointment.patient_email,
            "status": appointment.status.value,
            "created_at": appointment.created_at.isoformat() if appointment.created_at else None,
        }

    def update_appointment_with_auth(
        self, appointment_id: int, update_data: AppointmentUpdate, doctor_id: int
    ) -> dict:
        """Update appointment with authentication check."""
        # Check if appointment exists and belongs to doctor
        appointment = self.appointment_repo.get_by_id(appointment_id)
        if not appointment:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail=APPOINTMENT_NOT_FOUND_MSG
            )
        
        if appointment.doctor_id != doctor_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied"
            )

        updated_appointment = self.appointment_repo.update(appointment_id, update_data)
        return {
            "id": updated_appointment.id,
            "doctor_id": updated_appointment.doctor_id,
            "starts_at": updated_appointment.starts_at.isoformat(),
            "ends_at": updated_appointment.ends_at.isoformat(),
            "patient_name": updated_appointment.patient_name,
            "patient_email": updated_appointment.patient_email,
            "status": updated_appointment.status.value,
        }

    def get_doctor_appointments(
        self,
        doctor_id: int,
        from_date: Optional[date],
        to_date: Optional[date],
        status: Optional[str],
        limit: int,
        offset: int,
    ) -> dict:
        """Get appointments for authenticated doctor."""
        appointments = self.appointment_repo.get_doctor_appointments(
            doctor_id, from_date, to_date, status, limit, offset
        )
        total = self.appointment_repo.count_doctor_appointments(
            doctor_id, from_date, to_date, status
        )
        
        return {
            "appointments": [
                {
                    "id": appointment.id,
                    "starts_at": appointment.starts_at.isoformat(),
                    "ends_at": appointment.ends_at.isoformat(),
                    "patient_name": appointment.patient_name,
                    "patient_email": appointment.patient_email,
                    "status": appointment.status.value,
                    "created_at": appointment.created_at.isoformat() if appointment.created_at else None,
                    "metadata": appointment.metadata,
                }
                for appointment in appointments
            ],
            "total": total,
            "limit": limit,
            "offset": offset,
        }

    def update_appointment_status(
        self, appointment_id: int, update_data: AppointmentUpdate, doctor_id: int
    ) -> dict:
        """Update appointment status with authentication check."""
        # Check if appointment exists and belongs to doctor
        appointment = self.appointment_repo.get_by_id(appointment_id)
        if not appointment:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail=APPOINTMENT_NOT_FOUND_MSG
            )
        
        if appointment.doctor_id != doctor_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied"
            )

        updated_appointment = self.appointment_repo.update(appointment_id, update_data)
        return {
            "id": updated_appointment.id,
            "starts_at": updated_appointment.starts_at.isoformat(),
            "ends_at": updated_appointment.ends_at.isoformat(),
            "patient_name": updated_appointment.patient_name,
            "patient_email": updated_appointment.patient_email,
            "status": updated_appointment.status.value,
            "updated_at": updated_appointment.updated_at.isoformat() if updated_appointment.updated_at else None,
        }

    # Legacy methods (for compatibility)
    def create_appointment(
        self, doctor_id: int, appointment_data: AppointmentCreate
    ) -> AppointmentResponse:
        # Check if doctor exists
        doctor = self.doctor_repo.get_by_id(doctor_id)
        if not doctor:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail=DOCTOR_NOT_FOUND_MSG
            )

        # Validate appointment times
        if appointment_data.ends_at <= appointment_data.starts_at:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=END_TIME_AFTER_START_MSG,
            )

        # Check for conflicting appointments
        conflicting_appointments = self.appointment_repo.get_overlapping_appointments(
            doctor_id, appointment_data.starts_at, appointment_data.ends_at
        )
        if conflicting_appointments:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Appointment time conflicts with existing appointment",
            )

        # Check for blocked periods
        blocked_periods = self.blocked_period_repo.get_overlapping_periods(
            doctor_id, appointment_data.starts_at, appointment_data.ends_at
        )
        if blocked_periods:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Appointment time conflicts with blocked period",
            )

        appointment = self.appointment_repo.create(doctor_id, appointment_data)
        return AppointmentResponse.model_validate(appointment)

    def get_appointments(self, doctor_id: int) -> List[AppointmentResponse]:
        # Check if doctor exists
        doctor = self.doctor_repo.get_by_id(doctor_id)
        if not doctor:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail=DOCTOR_NOT_FOUND_MSG
            )

        appointments = self.appointment_repo.get_by_doctor_id(doctor_id)
        return [
            AppointmentResponse.model_validate(appointment)
            for appointment in appointments
        ]

    def update_appointment(
        self, appointment_id: int, update_data: AppointmentUpdate
    ) -> AppointmentResponse:
        appointment = self.appointment_repo.update(appointment_id, update_data)
        if not appointment:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail=APPOINTMENT_NOT_FOUND_MSG
            )

        return AppointmentResponse.model_validate(appointment)