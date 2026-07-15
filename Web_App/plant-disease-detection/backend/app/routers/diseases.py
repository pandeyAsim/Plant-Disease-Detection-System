"""
Disease knowledge base routes:

GET /diseases      -> list all diseases (lightweight)
GET /disease/{id}  -> full detail for a single disease
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.disease import Disease
from app.schemas.disease import DiseaseListItem, DiseaseResponse

router = APIRouter(tags=["Diseases"])


@router.get("/diseases", response_model=list[DiseaseListItem])
def list_diseases(db: Session = Depends(get_db)):
    """Return a lightweight list of every disease in the knowledge base."""
    return db.query(Disease).order_by(Disease.plant_name, Disease.disease_name).all()


@router.get("/disease/{disease_id}", response_model=DiseaseResponse)
def get_disease(disease_id: int, db: Session = Depends(get_db)):
    """Return full details for a single disease."""
    disease = db.query(Disease).filter(Disease.id == disease_id).first()
    if disease is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Disease not found.",
        )
    return disease
