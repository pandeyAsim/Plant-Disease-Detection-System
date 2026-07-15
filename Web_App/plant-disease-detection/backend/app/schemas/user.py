"""Pydantic schemas for authentication and user data."""

from datetime import datetime

from pydantic import BaseModel, EmailStr, Field, ConfigDict


class UserRegister(BaseModel):
    """Payload for POST /register"""

    full_name: str = Field(..., min_length=2, max_length=150)
    email: EmailStr
    password: str = Field(..., min_length=6, max_length=128)


class UserLogin(BaseModel):
    """Payload for POST /login"""

    email: EmailStr
    password: str


class UserProfile(BaseModel):
    """Response shape for GET /profile"""

    model_config = ConfigDict(from_attributes=True)

    id: int
    full_name: str
    email: EmailStr
    created_at: datetime


class Token(BaseModel):
    """JWT response returned after successful login/registration"""

    access_token: str
    token_type: str = "bearer"
    user: UserProfile
