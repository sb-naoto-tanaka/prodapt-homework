from typing import List

from fastapi import HTTPException, status
from repositories.availability_slot_repository import AvailabilitySlotRepository
from repositories.doctor_repository import DoctorRepository
from schemas.doctor_schema import (
    AvailabilitySlotCreate,
    AvailabilitySlotResponse,
)
from sqlalchemy.orm import Session

# Constants
DOCTOR_NOT_FOUND_MSG = "Doctor not found"


class AvailabilitySlotService:
    def __init__(self, db: Session):
        self.db = db
        self.availability_repo = AvailabilitySlotRepository(db)
        self.doctor_repo = DoctorRepository(db)

    def create_or_update_availability_slots(
        self, doctor_id: int, slots_data: List[AvailabilitySlotCreate]
    ) -> List[dict]:
        """Create or update availability slots (bulk operation)."""
        # Check if doctor exists
        doctor = self.doctor_repo.get_by_id(doctor_id)
        if not doctor:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail=DOCTOR_NOT_FOUND_MSG
            )

        # Delete existing slots and create new ones
        self.availability_repo.delete_by_doctor_id(doctor_id)
        
        slots = []
        for slot_data in slots_data:
            slot = self.availability_repo.create(doctor_id, slot_data)
            slots.append({
                "id": slot.id,
                "weekday": slot.weekday,
                "start_time": slot.start_time.strftime("%H:%M:%S"),
                "end_time": slot.end_time.strftime("%H:%M:%S"),
                "slot_minutes": slot.slot_minutes,
            })
        
        return slots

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

    def get_availability_slots(self, doctor_id: int) -> List[dict]:
        # Check if doctor exists
        doctor = self.doctor_repo.get_by_id(doctor_id)
        if not doctor:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND, detail=DOCTOR_NOT_FOUND_MSG
            )

        slots = self.availability_repo.get_by_doctor_id(doctor_id)
        return [
            {
                "id": slot.id,
                "weekday": slot.weekday,
                "start_time": slot.start_time.strftime("%H:%M:%S"),
                "end_time": slot.end_time.strftime("%H:%M:%S"),
                "slot_minutes": slot.slot_minutes,
            }
            for slot in slots
        ]