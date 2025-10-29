"""Pydantic schemas for API request/response validation."""

from pydantic import BaseModel, EmailStr


class DoctorBase(BaseModel):
    """Base doctor schema."""

    name: str
    email: EmailStr
    timezone: str = "Asia/Tokyo"


class DoctorCreate(DoctorBase):
    """Schema for creating a doctor."""

    password: str


class DoctorResponse(DoctorBase):
    """Schema for doctor response."""

    id: int

    class Config:
        from_attributes = True


class LoginRequest(BaseModel):
    """Schema for login request."""

    email: EmailStr
    password: str


class LoginResponse(BaseModel):
    """Schema for login response."""

    status: str = "success"
    data: "LoginData"


class LoginData(BaseModel):
    """Schema for login response data."""

    access_token: str
    token_type: str = "bearer"
    expires_in: int
    doctor: DoctorResponse


class LogoutResponse(BaseModel):
    """Schema for logout response."""

    status: str = "success"
    message: str = "Successfully logged out"
