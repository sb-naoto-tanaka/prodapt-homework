from datetime import datetime, time
from enum import Enum
from typing import Optional

from pydantic import BaseModel, EmailStr, Field


# Availability Slots
class AvailabilitySlotCreate(BaseModel):
    weekday: int = Field(..., ge=0, le=6, description="0=Sun .. 6=Sat")
    start_time: time
    end_time: time
    slot_minutes: int = Field(default=30, gt=0)


class AvailabilitySlotResponse(BaseModel):
    id: int
    doctor_id: int
    weekday: int
    start_time: time
    end_time: time
    slot_minutes: int
    created_at: datetime

    class Config:
        from_attributes = True


# Blocked Periods
class BlockedPeriodCreate(BaseModel):
    starts_at: datetime
    ends_at: datetime
    reason: Optional[str] = None


class BlockedPeriodResponse(BaseModel):
    id: int
    doctor_id: int
    starts_at: datetime
    ends_at: datetime
    reason: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True


# Appointments
class AppointmentStatus(str, Enum):
    SCHEDULED = "SCHEDULED"
    COMPLETED = "COMPLETED"
    NO_SHOW = "NO_SHOW"
    CANCELLED = "CANCELLED"


class AppointmentCreate(BaseModel):
    starts_at: datetime
    ends_at: datetime
    patient_name: str = Field(..., min_length=1, max_length=100)
    patient_email: EmailStr


class AppointmentUpdate(BaseModel):
    status: AppointmentStatus


class AppointmentResponse(BaseModel):
    id: int
    doctor_id: int
    starts_at: datetime
    ends_at: datetime
    patient_name: str
    patient_email: str
    status: AppointmentStatus
    created_at: datetime

    class Config:
        from_attributes = True


# Availability Query
class AvailabilitySlot(BaseModel):
    starts_at: datetime
    ends_at: datetime
    available: bool


class AvailabilityResponse(BaseModel):
    doctor_id: int
    slots: list[AvailabilitySlot]
