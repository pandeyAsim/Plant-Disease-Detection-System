"""Pydantic schema for the public gallery endpoint."""

from pydantic import BaseModel, ConfigDict


class RandomImageResponse(BaseModel):
    """
    Response for GET /gallery/random-image.

    Deliberately minimal: only the image path is exposed. This endpoint is
    public/unauthenticated (used on the marketing landing page), so it must
    never leak who uploaded the image, what it was diagnosed as, or any
    other prediction detail.
    """

    model_config = ConfigDict(from_attributes=True)

    image_path: str
