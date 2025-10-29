from typing import List

from fastapi import APIRouter, Depends
from lib.auth import get_current_doctor
from lib.database import get_db
from models.doctor import Doctor
from schemas.doctor_schema import AvailabilitySlotCreate
from services.availability_slot_service import AvailabilitySlotService
from sqlalchemy.orm import Session

router = APIRouter()


@router.get("/availability-slots", response_model=dict)
async def get_availability_slots(
    current_doctor: Doctor = Depends(get_current_doctor),
    db: Session = Depends(get_db),
):
    """Get availability slots for the authenticated doctor."""
    service = AvailabilitySlotService(db)
    slots = service.get_availability_slots(current_doctor.id)
    return {"status": "success", "data": slots}


@router.post("/availability-slots", response_model=dict)
async def create_availability_slots(
    slots_data: List[AvailabilitySlotCreate],
    current_doctor: Doctor = Depends(get_current_doctor),
    db: Session = Depends(get_db),
):
    """Create/update availability slots for the authenticated doctor."""
    service = AvailabilitySlotService(db)
    print(f"Received slots data: {slots_data}")
    print(f"Doctor ID: {current_doctor.id}")

    # Validate individual slots
    for i, slot in enumerate(slots_data):
        print(f"Slot {i}: {slot}")

    slots = service.create_or_update_availability_slots(current_doctor.id, slots_data)
    return {"status": "success", "data": slots}
