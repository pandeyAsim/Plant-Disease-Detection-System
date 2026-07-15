"""SQLAlchemy model for the disease knowledge base.

Each row maps a (plant, disease) pair to the information shown to the
user after a prediction: description, symptoms, causes, treatment,
and prevention. The ML model predicts a class index, which is mapped
to a `disease_name` (via class_labels.json) and looked up here.
"""

from sqlalchemy import Column, Integer, String, Text
from sqlalchemy.orm import relationship

from app.database.base import Base


class Disease(Base):
    __tablename__ = "diseases"

    id = Column(Integer, primary_key=True, index=True)
    plant_name = Column(String(100), nullable=False)
    disease_name = Column(String(150), nullable=False, unique=True, index=True)
    description = Column(Text, nullable=False)
    symptoms = Column(Text, nullable=False)
    causes = Column(Text, nullable=False)
    treatment = Column(Text, nullable=False)
    prevention = Column(Text, nullable=False)

    predictions = relationship("Prediction", back_populates="disease")
