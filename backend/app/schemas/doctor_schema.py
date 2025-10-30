from datetime import datetime, time
from enum import Enum
from typing import Optional

import pytz
from pydantic import BaseModel, EmailStr, Field, field_validator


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
    doctor_id: int = Field(..., gt=0, description="ID of the doctor")
    starts_at: datetime
    ends_at: datetime
    patient_name: str = Field(..., min_length=1, max_length=100)
    patient_email: EmailStr

    @field_validator("starts_at", "ends_at")
    @classmethod
    def normalize_datetime(cls, v: datetime) -> datetime:
        """Convert datetime to JST naive datetime for database storage."""
        JST = pytz.timezone("Asia/Tokyo")

        if v.tzinfo is None:
            # If naive, assume it's already in JST
            jst_dt = JST.localize(v)
        else:
            # Convert to JST
            jst_dt = v.astimezone(JST)

        # Return as naive datetime (remove timezone info for database)
        return jst_dt.replace(tzinfo=None)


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
    updated_at: Optional[datetime] = None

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
