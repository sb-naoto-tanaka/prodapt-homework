from datetime import datetime
from typing import List

from models.blocked_period import BlockedPeriod
from schemas.doctor_schema import (
    BlockedPeriodCreate,
)
from sqlalchemy import and_, or_
from sqlalchemy.orm import Session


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

    def get_by_id(self, period_id: int) -> BlockedPeriod | None:
        return (
            self.db.query(BlockedPeriod).filter(BlockedPeriod.id == period_id).first()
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

    def delete(self, period_id: int) -> bool:
        period = (
            self.db.query(BlockedPeriod).filter(BlockedPeriod.id == period_id).first()
        )
        if period:
            self.db.delete(period)
            self.db.commit()
            return True
        return False
