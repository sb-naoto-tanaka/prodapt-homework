"""Repository for doctor database operations."""

from typing import Optional

from lib.auth import hash_password
from models.doctor import Doctor
from sqlalchemy.orm import Session


class DoctorRepository:
    """Repository for doctor database operations."""

    def __init__(self, db: Session):
        self.db = db

    def get_by_email(self, email: str) -> Optional[Doctor]:
        """Get doctor by email address."""
        return self.db.query(Doctor).filter(Doctor.email == email).first()

    def get_by_id(self, doctor_id: int) -> Optional[Doctor]:
        """Get doctor by ID."""
        return self.db.query(Doctor).filter(Doctor.id == doctor_id).first()

    def create(self, name: str, email: str, password: str) -> Doctor:
        """Create a new doctor."""
        password_hash = hash_password(password)
        doctor = Doctor(name=name, email=email, password_hash=password_hash)
        self.db.add(doctor)
        self.db.commit()
        self.db.refresh(doctor)
        return doctor
