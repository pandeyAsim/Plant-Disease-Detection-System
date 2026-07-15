"""
SQLAlchemy declarative base.

All ORM models (User, Disease, Prediction) inherit from this Base
so that `Base.metadata.create_all()` knows about every table.
"""

from sqlalchemy.orm import declarative_base

Base = declarative_base()
