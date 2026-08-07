"""
FastAPI application entrypoint for the Plant Disease Detection API.

Responsibilities:
- Create the FastAPI app instance
- Configure CORS
- Create database tables on startup (if they don't exist)
- Load the ML model once at startup (see app.services.ml_service)
- Register all API routers
"""

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.config import settings
from app.database.session import engine, SessionLocal
from app.database.base import Base

# Import models so they are registered on Base.metadata before create_all()
from app.models import user, disease, prediction  # noqa: F401
from app.models.disease import Disease

from app.services.ml_service import ml_service

from app.routers import auth, predict, history, diseases, gallery

from seed_diseases import seed as seed_diseases


@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Application lifespan handler.

    Runs once on startup (before requests are served) and once on shutdown.
    Used here to create DB tables, seed reference data, and load the ML
    model exactly once.
    """
    # Create tables if they don't already exist
    Base.metadata.create_all(bind=engine)

    # Seed the disease knowledge base, but only if it's empty -- avoids a
    # DB round-trip through the full seed list on every restart once the
    # table has been populated.
    db = SessionLocal()
    try:
        if db.query(Disease).count() == 0:
            seed_diseases(db=db)
    finally:
        db.close()

    # Load the trained Keras model into memory (single load, reused for all requests)
    ml_service.load_model()

    yield  # ---- app runs here ----

    # (Nothing required on shutdown for this project)


app = FastAPI(
    title="Plant Disease Detection API",
    description="Backend API for detecting plant diseases from leaf images using a trained CNN model.",
    version="1.0.0",
    lifespan=lifespan,
)

# ------------------------------------------------------------------
# CORS
# ------------------------------------------------------------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ------------------------------------------------------------------
# Static files (serve uploaded leaf images)
# ------------------------------------------------------------------
app.mount("/uploads", StaticFiles(directory=settings.upload_dir), name="uploads")

# ------------------------------------------------------------------
# Routers
# ------------------------------------------------------------------
app.include_router(auth.router)
app.include_router(predict.router)
app.include_router(history.router)
app.include_router(diseases.router)
app.include_router(gallery.router)


@app.get("/", tags=["Health"])
def health_check():
    """Simple health check endpoint."""
    return {
        "status": "ok",
        "service": "Plant Disease Detection API",
        "model_loaded": ml_service.is_loaded(),
    }
