"""
Prediction history routes:

GET    /history       -> list the current user's past predictions
DELETE /history/{id}  -> delete one of the current user's predictions
"""

import os

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload

from app.database.session import get_db
from app.models.user import User
from app.models.prediction import Prediction
from app.schemas.prediction import PredictionHistoryItem
from app.services.auth_service import get_current_user

router = APIRouter(tags=["History"])


@router.get("/history", response_model=list[PredictionHistoryItem])
def get_history(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Return all predictions made by the currently authenticated user, newest first."""
    predictions = (
        db.query(Prediction)
        .options(joinedload(Prediction.disease))
        .filter(Prediction.user_id == current_user.id)
        .order_by(Prediction.prediction_date.desc())
        .all()
    )

    return [
        PredictionHistoryItem(
            id=p.id,
            confidence=p.confidence,
            image_path=p.image_path,
            prediction_date=p.prediction_date,
            plant_name=p.disease.plant_name,
            disease_name=p.disease.disease_name,
        )
        for p in predictions
    ]


@router.delete("/history/{prediction_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_prediction(
    prediction_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Delete a single prediction that belongs to the current user."""
    prediction = (
        db.query(Prediction)
        .filter(Prediction.id == prediction_id, Prediction.user_id == current_user.id)
        .first()
    )

    if prediction is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Prediction not found.",
        )

    # Best-effort cleanup of the stored image file; the DB row is the source
    # of truth, so we don't fail the request if the file is already gone.
    if os.path.exists(prediction.image_path):
        try:
            os.remove(prediction.image_path)
        except OSError:
            pass

    db.delete(prediction)
    db.commit()
