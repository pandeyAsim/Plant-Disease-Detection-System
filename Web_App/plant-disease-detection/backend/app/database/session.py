"""
Database engine and session management.

Provides:
- `engine`: the SQLAlchemy engine connected to PostgreSQL (Neon)
- `SessionLocal`: a session factory
- `get_db`: a FastAPI dependency that yields a request-scoped DB session
            and always closes it afterwards
"""

from typing import Generator

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, Session

from app.config import settings

# `pool_pre_ping=True` avoids "server closed the connection unexpectedly"
# errors on serverless Postgres providers (like Neon) after idle periods.
engine = create_engine(
    settings.database_url,
    pool_pre_ping=True,
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def get_db() -> Generator[Session, None, None]:
    """
    FastAPI dependency that provides a database session per request.

    Usage:
        @router.get("/example")
        def example(db: Session = Depends(get_db)):
            ...
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
