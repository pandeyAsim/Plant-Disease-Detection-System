"""Pydantic schemas for disease information."""

from pydantic import BaseModel, ConfigDict


class DiseaseBase(BaseModel):
    plant_name: str
    disease_name: str
    description: str
    symptoms: str
    causes: str
    treatment: str
    prevention: str


class DiseaseResponse(DiseaseBase):
    """Full disease record, e.g. returned by GET /disease/{id}"""

    model_config = ConfigDict(from_attributes=True)

    id: int


class DiseaseListItem(BaseModel):
    """Lightweight shape for GET /diseases (list view)"""

    model_config = ConfigDict(from_attributes=True)

    id: int
    plant_name: str
    disease_name: str
