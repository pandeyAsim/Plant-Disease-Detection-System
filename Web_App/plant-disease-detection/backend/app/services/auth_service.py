"""
Authentication service.

Handles:
- Password hashing & verification (bcrypt via passlib)
- JWT access token creation & decoding
- A FastAPI dependency (`get_current_user`) that protects routes by
  requiring a valid Bearer token and resolving it to a `User` row.
"""

from datetime import datetime, timedelta, timezone
from typing import Optional

from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, jwt
from passlib.context import CryptContext
from sqlalchemy.orm import Session

from app.config import settings
from app.database.session import get_db
from app.models.user import User

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# tokenUrl is only used by interactive docs (Swagger UI) to know where to
# send the login form; our actual login endpoint is POST /login.
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="login", auto_error=True)


# ------------------------------------------------------------------
# Password hashing
# ------------------------------------------------------------------
def hash_password(plain_password: str) -> str:
    """Hash a plaintext password for storage."""
    return pwd_context.hash(plain_password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Check a plaintext password against a stored bcrypt hash."""
    return pwd_context.verify(plain_password, hashed_password)


# ------------------------------------------------------------------
# JWT tokens
# ------------------------------------------------------------------
def create_access_token(user_id: int, expires_delta: Optional[timedelta] = None) -> str:
    """
    Create a signed JWT access token.

    The token payload ("claims") stores the user id under `sub`
    (the standard JWT "subject" claim) plus an expiry timestamp.
    """
    expire = datetime.now(timezone.utc) + (
        expires_delta or timedelta(minutes=settings.jwt_access_token_expire_minutes)
    )
    payload = {"sub": str(user_id), "exp": expire}
    return jwt.encode(payload, settings.jwt_secret_key, algorithm=settings.jwt_algorithm)


def decode_access_token(token: str) -> int:
    """
    Decode and validate a JWT, returning the user id stored in it.

    Raises HTTPException(401) if the token is missing, malformed,
    expired, or signed with the wrong key.
    """
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, settings.jwt_secret_key, algorithms=[settings.jwt_algorithm])
        user_id: str = payload.get("sub")
        if user_id is None:
            raise credentials_exception
        return int(user_id)
    except JWTError:
        raise credentials_exception


# ------------------------------------------------------------------
# FastAPI dependency: get the currently authenticated user
# ------------------------------------------------------------------
def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db),
) -> User:
    """
    Dependency used on protected routes.

    Usage:
        @router.get("/profile")
        def profile(current_user: User = Depends(get_current_user)):
            ...
    """
    user_id = decode_access_token(token)
    user = db.query(User).filter(User.id == user_id).first()
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return user
