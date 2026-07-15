"""Pydantic schemas for predictions and prediction history."""

from datetime import datetime

from pydantic import BaseModel, ConfigDict

from app.schemas.disease import DiseaseResponse


class PredictionResult(BaseModel):
    """
    Response returned immediately after POST /predict.

    Combines the raw prediction (confidence, image path) with the full
    disease info the frontend needs to render the result card.
    """

    model_config = ConfigDict(from_attributes=True)

    id: int
    confidence: float
    image_path: str
    prediction_date: datetime
    disease: DiseaseResponse


class PredictionHistoryItem(BaseModel):
    """
    Lightweight shape for GET /history (one row of the history table/list).
    """

    model_config = ConfigDict(from_attributes=True)

    id: int
    confidence: float
    image_path: str
    prediction_date: datetime
    plant_name: str
    disease_name: str
