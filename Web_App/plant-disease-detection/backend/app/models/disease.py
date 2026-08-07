"""SQLAlchemy model for the disease knowledge base.

Each row maps a (plant, disease) pair to the information shown to the
user after a prediction: description, symptoms, causes, treatment,
and prevention. The ML model predicts a class index, which is mapped
to a (plant_name, disease_name) pair (via class_labels.json) and looked
up here.

NOTE: disease_name is NOT unique on its own -- many plants share a disease
name (e.g. "healthy" applies to every plant, "Bacterial spot" applies to
Peach, Pepper, and Tomato). The uniqueness constraint is on the
(plant_name, disease_name) pair instead.
"""

from sqlalchemy import Column, Integer, String, Text, UniqueConstraint
from sqlalchemy.orm import relationship

from app.database.base import Base


class Disease(Base):
    __tablename__ = "diseases"
    __table_args__ = (
        UniqueConstraint("plant_name", "disease_name", name="uq_diseases_plant_disease_name"),
    )

    id = Column(Integer, primary_key=True, index=True)
    plant_name = Column(String(100), nullable=False, index=True)
    disease_name = Column(String(150), nullable=False, index=True)
    description = Column(Text, nullable=False)
    symptoms = Column(Text, nullable=False)
    causes = Column(Text, nullable=False)
    treatment = Column(Text, nullable=False)
    prevention = Column(Text, nullable=False)

    predictions = relationship("Prediction", back_populates="disease")

