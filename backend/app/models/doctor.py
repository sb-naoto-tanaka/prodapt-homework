from lib.database import Base
from sqlalchemy import Column, DateTime, Integer, String, func
from sqlalchemy.orm import relationship


class Doctor(Base):
    """Doctor model representing medical practitioners."""

    __tablename__ = "doctors"

    id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, nullable=False, index=True)
    password_hash = Column(String, nullable=False)
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())

    # Relationships
    availability_slots = relationship("AvailabilitySlot", back_populates="doctor")
    blocked_periods = relationship("BlockedPeriod", back_populates="doctor")
    appointments = relationship("Appointment", back_populates="doctor")
