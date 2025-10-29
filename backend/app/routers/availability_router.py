from datetime import date

from fastapi import APIRouter, Depends, Query
from lib.database import get_db
from services.availability_service import AvailabilityService
from sqlalchemy.orm import Session

router = APIRouter()


@router.get("/availability", response_model=dict)
async def get_availability(
    doctor_id: int = Query(...),
    from_date: date = Query(..., alias="from"),
    to_date: date = Query(..., alias="to"),
    db: Session = Depends(get_db),
):
    """Get doctor's availability for a date range."""
    service = AvailabilityService(db)
    availability = service.get_doctor_availability(doctor_id, from_date, to_date)

    # Convert to the expected format
    slots = [
        {"starts_at": slot.starts_at.isoformat(), "ends_at": slot.ends_at.isoformat()}
        for slot in availability.slots
        if slot.available
    ]

    return {
        "status": "success",
        "data": {"doctor_id": availability.doctor_id, "slots": slots},
    }
