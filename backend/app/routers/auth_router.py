"""Authentication router for login/logout endpoints."""

from fastapi import APIRouter, Depends
from lib.database import get_db
from schemas.auth_schema import LoginRequest, LoginResponse
from services.auth_service import AuthService
from sqlalchemy.orm import Session

router = APIRouter(prefix="/auth", tags=["authentication"])


@router.post("/login", response_model=LoginResponse)
def login(login_request: LoginRequest, db: Session = Depends(get_db)) -> LoginResponse:
    """
    Authenticate doctor and return JWT token.

    Returns:
        LoginResponse: Contains access token and doctor information

    Raises:
        HTTPException: 401 if credentials are invalid
    """
    auth_service = AuthService(db)
    return auth_service.login(login_request)
