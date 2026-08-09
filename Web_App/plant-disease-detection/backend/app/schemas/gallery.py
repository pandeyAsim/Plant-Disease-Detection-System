"""Pydantic schema for the public gallery endpoint."""

from pydantic import BaseModel, ConfigDict


class RandomImageResponse(BaseModel):
    """
    Response for GET /gallery/random-image.

    Deliberately minimal: only the image and its diagnosis label/confidence
    are exposed. This endpoint is public/unauthenticated (used on the
    marketing landing page), so it must never leak who uploaded the image
    or any other account/user detail.
    """

    model_config = ConfigDict(from_attributes=True)

    image_path: str
    plant_name: str
    disease_name: str
    confidence: float
