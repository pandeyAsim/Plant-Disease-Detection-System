"""SQLAlchemy model for application users."""

from datetime import datetime, timezone

from sqlalchemy import Column, Integer, String, DateTime
from sqlalchemy.orm import relationship

from app.database.base import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(150), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)

    # One user has many predictions. `cascade="all, delete-orphan"` ensures
    # a user's predictions are removed if the user is ever deleted.
    predictions = relationship(
        "Prediction",
        back_populates="user",
        cascade="all, delete-orphan",
    )
