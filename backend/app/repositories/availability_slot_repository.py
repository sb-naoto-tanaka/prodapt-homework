from typing import List

from models.availability_slot import AvailabilitySlot
from schemas.doctor_schema import (
    AvailabilitySlotCreate,
)
from sqlalchemy.orm import Session


class AvailabilitySlotRepository:
    def __init__(self, db: Session):
        self.db = db

    def create(
        self, doctor_id: int, slot_data: AvailabilitySlotCreate
    ) -> AvailabilitySlot:
        slot = AvailabilitySlot(doctor_id=doctor_id, **slot_data.model_dump())
        self.db.add(slot)
        self.db.commit()
        self.db.refresh(slot)
        return slot

    def get_by_doctor_id(self, doctor_id: int) -> List[AvailabilitySlot]:
        return (
            self.db.query(AvailabilitySlot)
            .filter(AvailabilitySlot.doctor_id == doctor_id)
            .all()
        )

    def delete_by_doctor_id(self, doctor_id: int) -> None:
        """Delete all availability slots for a doctor."""
        self.db.query(AvailabilitySlot).filter(
            AvailabilitySlot.doctor_id == doctor_id
        ).delete()
        self.db.commit()
