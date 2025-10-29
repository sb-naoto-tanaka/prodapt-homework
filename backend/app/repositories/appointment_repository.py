from datetime import date, datetime
from typing import List, Optional

from models.appointment import Appointment, AppointmentStatus
from schemas.doctor_schema import (
    AppointmentCreate,
    AppointmentUpdate,
)
from sqlalchemy import and_, func, or_
from sqlalchemy.orm import Session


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

    def get_appointments_with_filters(
        self,
        doctor_id: Optional[int],
        from_date: Optional[date],
        to_date: Optional[date],
    ) -> List[Appointment]:
        """Get appointments with optional filters."""
        query = self.db.query(Appointment)

        if doctor_id is not None:
            query = query.filter(Appointment.doctor_id == doctor_id)

        if from_date is not None:
            query = query.filter(func.date(Appointment.starts_at) >= from_date)

        if to_date is not None:
            query = query.filter(func.date(Appointment.starts_at) <= to_date)

        return query.all()

    def get_doctor_appointments(
        self,
        doctor_id: int,
        from_date: Optional[date],
        to_date: Optional[date],
        status: Optional[str],
        limit: int,
        offset: int,
    ) -> List[Appointment]:
        """Get appointments for a specific doctor with pagination and filters."""
        query = self.db.query(Appointment).filter(Appointment.doctor_id == doctor_id)

        if from_date is not None:
            query = query.filter(func.date(Appointment.starts_at) >= from_date)

        if to_date is not None:
            query = query.filter(func.date(Appointment.starts_at) <= to_date)

        if status is not None:
            query = query.filter(Appointment.status == status)

        return query.offset(offset).limit(limit).all()

    def count_doctor_appointments(
        self,
        doctor_id: int,
        from_date: Optional[date],
        to_date: Optional[date],
        status: Optional[str],
    ) -> int:
        """Count appointments for a specific doctor with filters."""
        query = self.db.query(Appointment).filter(Appointment.doctor_id == doctor_id)

        if from_date is not None:
            query = query.filter(func.date(Appointment.starts_at) >= from_date)

        if to_date is not None:
            query = query.filter(func.date(Appointment.starts_at) <= to_date)

        if status is not None:
            query = query.filter(Appointment.status == status)

        return query.count()
