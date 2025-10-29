from datetime import datetime
from typing import List, Optional

from models.appointment import Appointment, AppointmentStatus
from models.availability_slot import AvailabilitySlot
from models.blocked_period import BlockedPeriod
from schemas.doctor_schema import (
    AppointmentCreate,
    AppointmentUpdate,
    AvailabilitySlotCreate,
    BlockedPeriodCreate,
)
from sqlalchemy import and_, or_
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


class BlockedPeriodRepository:
    def __init__(self, db: Session):
        self.db = db

    def create(self, doctor_id: int, period_data: BlockedPeriodCreate) -> BlockedPeriod:
        period = BlockedPeriod(doctor_id=doctor_id, **period_data.model_dump())
        self.db.add(period)
        self.db.commit()
        self.db.refresh(period)
        return period

    def get_by_doctor_id(self, doctor_id: int) -> List[BlockedPeriod]:
        return (
            self.db.query(BlockedPeriod)
            .filter(BlockedPeriod.doctor_id == doctor_id)
            .all()
        )

    def get_overlapping_periods(
        self, doctor_id: int, start_time: datetime, end_time: datetime
    ) -> List[BlockedPeriod]:
        return (
            self.db.query(BlockedPeriod)
            .filter(
                and_(
                    BlockedPeriod.doctor_id == doctor_id,
                    or_(
                        and_(
                            BlockedPeriod.starts_at <= start_time,
                            BlockedPeriod.ends_at > start_time,
                        ),
                        and_(
                            BlockedPeriod.starts_at < end_time,
                            BlockedPeriod.ends_at >= end_time,
                        ),
                        and_(
                            BlockedPeriod.starts_at >= start_time,
                            BlockedPeriod.ends_at <= end_time,
                        ),
                    ),
                )
            )
            .all()
        )


class AppointmentRepository:
    def __init__(self, db: Session):
        self.db = db

    def create(
        self, doctor_id: int, appointment_data: AppointmentCreate
    ) -> Appointment:
        appointment = Appointment(doctor_id=doctor_id, **appointment_data.model_dump())
        self.db.add(appointment)
        self.db.commit()
        self.db.refresh(appointment)
        return appointment

    def get_by_id(self, appointment_id: int) -> Optional[Appointment]:
        return (
            self.db.query(Appointment).filter(Appointment.id == appointment_id).first()
        )

    def get_by_doctor_id(self, doctor_id: int) -> List[Appointment]:
        return (
            self.db.query(Appointment).filter(Appointment.doctor_id == doctor_id).all()
        )

    def get_overlapping_appointments(
        self, doctor_id: int, start_time: datetime, end_time: datetime
    ) -> List[Appointment]:
        return (
            self.db.query(Appointment)
            .filter(
                and_(
                    Appointment.doctor_id == doctor_id,
                    Appointment.status == AppointmentStatus.SCHEDULED,
                    or_(
                        and_(
                            Appointment.starts_at <= start_time,
                            Appointment.ends_at > start_time,
                        ),
                        and_(
                            Appointment.starts_at < end_time,
                            Appointment.ends_at >= end_time,
                        ),
                        and_(
                            Appointment.starts_at >= start_time,
                            Appointment.ends_at <= end_time,
                        ),
                    ),
                )
            )
            .all()
        )

    def update(
        self, appointment_id: int, update_data: AppointmentUpdate
    ) -> Optional[Appointment]:
        appointment = self.get_by_id(appointment_id)
        if not appointment:
            return None

        for field, value in update_data.model_dump(exclude_unset=True).items():
            setattr(appointment, field, value)

        self.db.commit()
        self.db.refresh(appointment)
        return appointment

    def get_appointments_in_range(
        self, doctor_id: int, start_date: datetime, end_date: datetime
    ) -> List[Appointment]:
        return (
            self.db.query(Appointment)
            .filter(
                and_(
                    Appointment.doctor_id == doctor_id,
                    Appointment.starts_at >= start_date,
                    Appointment.starts_at < end_date,
                )
            )
            .all()
        )
