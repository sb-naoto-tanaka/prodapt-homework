"""Authentication service for login/logout operations."""

from datetime import timedelta

from fastapi import HTTPException, status
from lib.auth import ACCESS_TOKEN_EXPIRE_MINUTES, create_access_token, verify_password
from repositories.doctor_repository import DoctorRepository
from schemas.auth_schema import (
    DoctorResponse,
    LoginData,
    LoginRequest,
    LoginResponse,
)
from sqlalchemy.orm import Session


class AuthService:
    """Service for authentication operations."""

    def __init__(self, db: Session):
        self.db = db
        self.doctor_repo = DoctorRepository(db)

    def login(self, login_request: LoginRequest) -> LoginResponse:
        """Authenticate doctor and return JWT token."""

        # Get doctor by email
        doctor = self.doctor_repo.get_by_email(login_request.email)
        if not doctor:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials"
            )

        # Verify password
        if not verify_password(login_request.password, doctor.password_hash):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials"
            )

        # Create access token
        access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
        access_token = create_access_token(
            data={"sub": str(doctor.id)}, expires_delta=access_token_expires
        )

        # Prepare response
        doctor_response = DoctorResponse(
            id=doctor.id, name=doctor.name, email=doctor.email, timezone=doctor.timezone
        )

        login_data = LoginData(
            access_token=access_token,
            expires_in=ACCESS_TOKEN_EXPIRE_MINUTES * 60,  # Convert to seconds
            doctor=doctor_response,
        )

        return LoginResponse(data=login_data)
