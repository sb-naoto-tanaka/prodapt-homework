from lib.database import Base
from sqlalchemy import Column, DateTime, ForeignKey, Integer, SmallInteger, Time, func
from sqlalchemy.orm import relationship


class AvailabilitySlot(Base):
    __tablename__ = "availability_slots"

    id = Column(Integer, primary_key=True, autoincrement=True)
    doctor_id = Column(Integer, ForeignKey("doctors.id"), nullable=False, index=True)
    weekday = Column(SmallInteger, nullable=False)  # 0=Sun .. 6=Sat
    start_time = Column(Time, nullable=False)
    end_time = Column(Time, nullable=False)
    slot_minutes = Column(Integer, nullable=False, default=30)
    created_at = Column(DateTime, nullable=False, default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())

    # Relationships
    doctor = relationship("Doctor", back_populates="availability_slots")
