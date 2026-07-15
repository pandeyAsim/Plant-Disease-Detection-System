"""
Prediction route:

POST /predict
- Accepts an uploaded leaf image (multipart/form-data)
- Validates file type and size
- Saves the image to disk
- Runs it through the trained CNN model
- Looks up the predicted disease's full info from the database
- Stores a Prediction row for the user's history
- Returns the full result (disease info + confidence)
"""

import io
import uuid
from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, status
from sqlalchemy.orm import Session

from app.config import settings
from app.database.session import get_db
from app.models.user import User
from app.models.disease import Disease
from app.models.prediction import Prediction
from app.schemas.prediction import PredictionResult
from app.services.auth_service import get_current_user
from app.services.ml_service import ml_service

router = APIRouter(tags=["Prediction"])

ALLOWED_CONTENT_TYPES = {"image/jpeg", "image/jpg", "image/png"}


def _split_class_label(class_label: str) -> tuple[str, str]:
    """
    Convert a raw model class label like 'Tomato___Early_blight' into
    ('Tomato', 'Early blight') for readable storage/display.
    """
    if "___" in class_label:
        plant, disease = class_label.split("___", 1)
    else:
        plant, disease = class_label, "Unknown"
    return plant.replace("_", " ").strip(), disease.replace("_", " ").strip()


@router.post("/predict", response_model=PredictionResult, status_code=status.HTTP_201_CREATED)
async def predict(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # ---- Validate file type ----
    if file.content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only JPEG and PNG images are supported.",
        )

    # ---- Validate file size ----
    raw_bytes = await file.read()
    max_bytes = settings.max_upload_size_mb * 1024 * 1024
    if len(raw_bytes) > max_bytes:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Image exceeds the {settings.max_upload_size_mb}MB size limit.",
        )

    # ---- Save the image to disk with a unique filename ----
    upload_dir = Path(settings.upload_dir)
    upload_dir.mkdir(parents=True, exist_ok=True)

    extension = Path(file.filename or "image.jpg").suffix or ".jpg"
    unique_filename = f"{uuid.uuid4().hex}{extension}"
    saved_path = upload_dir / unique_filename

    with open(saved_path, "wb") as out_file:
        out_file.write(raw_bytes)

    # ---- Run inference ----
    try:
        class_label, confidence = ml_service.predict(io.BytesIO(raw_bytes))
    except RuntimeError as e:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=str(e))

    plant_name, disease_name = _split_class_label(class_label)

    # ---- Look up (or lazily create) the matching Disease record ----
    disease = db.query(Disease).filter(Disease.disease_name == disease_name).first()
    if disease is None:
        # Fallback so the app never breaks if the seed data doesn't yet
        # cover a class the model predicts.
        disease = Disease(
            plant_name=plant_name,
            disease_name=disease_name,
            description="Detailed information for this disease has not been added yet.",
            symptoms="Not available.",
            causes="Not available.",
            treatment="Not available.",
            prevention="Not available.",
        )
        db.add(disease)
        db.commit()
        db.refresh(disease)

    # ---- Save the prediction to history ----
    prediction = Prediction(
        user_id=current_user.id,
        disease_id=disease.id,
        image_path=f"{settings.upload_dir}/{unique_filename}",
        confidence=confidence,
    )
    db.add(prediction)
    db.commit()
    db.refresh(prediction)

    return PredictionResult(
        id=prediction.id,
        confidence=prediction.confidence,
        image_path=prediction.image_path,
        prediction_date=prediction.prediction_date,
        disease=disease,
    )
