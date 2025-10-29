from datetime import date, datetime, time, timedelta
from typing import List

from fastapi import HTTPException, status
from repositories.appointment_repository import (
    AppointmentRepository,
    AvailabilitySlotRepository,
    BlockedPeriodRepository,
)
from repositories.doctor_repository import DoctorRepository
from schemas.doctor_schema import (
    AppointmentCreate,
    AppointmentResponse,
    AppointmentUpdate,
    AvailabilityResponse,
    AvailabilitySlot,
    AvailabilitySlotCreate,
    AvailabilitySlotResponse,
    BlockedPeriodCreate,
    BlockedPeriodResponse,
)
from sqlalchemy.orm import Session

# Constants
DOCTOR_NOT_FOUND_MSG = "Doctor not found"


class DoctorService:
    def __init__(self, db: Session):
        self.db = db
        self.availability_repo = AvailabilitySlotRepository(db)
        self.blocked_period_repo = BlockedPeriodRepository(db)
        self.appointment_repo = AppointmentRepository(db)
        self.doctor_repo = DoctorRepository(db)

    # Availability Slots Management
    def create_availability_slot(
        self, doctor_id: int, slot_data: AvailabilitySlotCreate
    ) -> AvailabilitySlotResponse:
        # Check if doctor exists
        doctor = self.doctor_repo.get_by_id(doctor_id)
        if not doctor:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail=DOCTOR_NOT_FOUND_MSG
            )

        slot = self.availability_repo.create(doctor_id, slot_data)
        return AvailabilitySlotResponse.model_validate(slot)

    def get_availability_slots(self, doctor_id: int) -> List[AvailabilitySlotResponse]:
        # Check if doctor exists
        doctor = self.doctor_repo.get_by_id(doctor_id)
        if not doctor:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Doctor not found"
            )

        slots = self.availability_repo.get_by_doctor_id(doctor_id)
        return [AvailabilitySlotResponse.model_validate(slot) for slot in slots]

    # Blocked Periods Management
    def create_blocked_period(
        self, doctor_id: int, period_data: BlockedPeriodCreate
    ) -> BlockedPeriodResponse:
        # Check if doctor exists
        doctor = self.doctor_repo.get_by_id(doctor_id)
        if not doctor:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Doctor not found"
            )

        # Validate period
        if period_data.ends_at <= period_data.starts_at:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="End time must be after start time",
            )

        period = self.blocked_period_repo.create(doctor_id, period_data)
        return BlockedPeriodResponse.model_validate(period)

    def get_blocked_periods(self, doctor_id: int) -> List[BlockedPeriodResponse]:
        # Check if doctor exists
        doctor = self.doctor_repo.get_by_id(doctor_id)
        if not doctor:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Doctor not found"
            )

        periods = self.blocked_period_repo.get_by_doctor_id(doctor_id)
        return [BlockedPeriodResponse.model_validate(period) for period in periods]

    # Appointment Management
    def create_appointment(
        self, doctor_id: int, appointment_data: AppointmentCreate
    ) -> AppointmentResponse:
        # Check if doctor exists
        doctor = self.doctor_repo.get_by_id(doctor_id)
        if not doctor:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Doctor not found"
            )

        # Validate appointment times
        if appointment_data.ends_at <= appointment_data.starts_at:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="End time must be after start time",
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
                status_code=status.HTTP_404_NOT_FOUND, detail="Doctor not found"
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
                status_code=status.HTTP_404_NOT_FOUND, detail="Appointment not found"
            )

        return AppointmentResponse.model_validate(appointment)

    # Availability Query
    def get_doctor_availability(
        self, doctor_id: int, from_date: date, to_date: date
    ) -> AvailabilityResponse:
        # Check if doctor exists
        doctor = self.doctor_repo.get_by_id(doctor_id)
        if not doctor:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail="Doctor not found"
            )

        # Get availability slots pattern
        availability_slots = self.availability_repo.get_by_doctor_id(doctor_id)

        # Get blocked periods in the range
        from_datetime = datetime.combine(from_date, time.min)
        to_datetime = datetime.combine(to_date + timedelta(days=1), time.min)

        blocked_periods = self.blocked_period_repo.get_overlapping_periods(
            doctor_id, from_datetime, to_datetime
        )

        # Get existing appointments in the range
        appointments = self.appointment_repo.get_appointments_in_range(
            doctor_id, from_datetime, to_datetime
        )

        # Generate available slots
        slots = []
        current_date = from_date

        while current_date <= to_date:
            weekday = current_date.weekday()
            # Convert to our weekday format (0=Sun .. 6=Sat)
            our_weekday = (weekday + 1) % 7

            # Find availability slots for this weekday
            day_slots = [
                slot for slot in availability_slots if slot.weekday == our_weekday
            ]

            for availability_slot in day_slots:
                # Generate time slots based on slot_minutes
                start_datetime = datetime.combine(
                    current_date, availability_slot.start_time
                )
                end_datetime = datetime.combine(
                    current_date, availability_slot.end_time
                )

                current_slot_start = start_datetime
                while current_slot_start < end_datetime:
                    current_slot_end = current_slot_start + timedelta(
                        minutes=availability_slot.slot_minutes
                    )
                    if current_slot_end > end_datetime:
                        break

                    # Check if this slot is available
                    is_available = self._is_slot_available(
                        current_slot_start,
                        current_slot_end,
                        blocked_periods,
                        appointments,
                    )

                    slots.append(
                        AvailabilitySlot(
                            starts_at=current_slot_start,
                            ends_at=current_slot_end,
                            available=is_available,
                        )
                    )

                    current_slot_start = current_slot_end

            current_date += timedelta(days=1)

        return AvailabilityResponse(doctor_id=doctor_id, slots=slots)

    def _is_slot_available(
        self,
        slot_start: datetime,
        slot_end: datetime,
        blocked_periods: List,
        appointments: List,
    ) -> bool:
        # Check against blocked periods
        for period in blocked_periods:
            if period.starts_at < slot_end and period.ends_at > slot_start:
                return False

        # Check against existing appointments
        for appointment in appointments:
            if (
                appointment.starts_at < slot_end
                and appointment.ends_at > slot_start
                and appointment.status.value == "SCHEDULED"
            ):
                return False

        return True
