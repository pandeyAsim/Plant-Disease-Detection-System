"""
Public gallery routes -- no authentication required.

GET /gallery/random-image  -> path + diagnosis label/confidence of one
                               randomly chosen uploaded prediction image

Used by the marketing landing page hero to show a real sample photo and
result instead of static placeholder text. Deliberately exposes only the
image and its diagnosis -- never the uploader or any account detail --
since this endpoint has no auth guard and is reachable by anyone, logged
in or not.
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.prediction import Prediction
from app.schemas.gallery import RandomImageResponse

router = APIRouter(tags=["Gallery"])


@router.get("/gallery/random-image", response_model=RandomImageResponse)
def get_random_image(db: Session = Depends(get_db)):
    """Return the image + diagnosis of one randomly chosen prediction."""
    prediction = db.query(Prediction).order_by(func.random()).first()
    if prediction is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No prediction images available yet.",
        )
    return RandomImageResponse(
        image_path=prediction.image_path,
        plant_name=prediction.disease.plant_name,
        disease_name=prediction.disease.disease_name,
        confidence=prediction.confidence,
    )
