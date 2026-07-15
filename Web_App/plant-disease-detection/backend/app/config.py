"""
Application configuration.

Loads all settings from environment variables (or a local .env file
during development). Import `settings` anywhere in the app to access
configuration values.
"""

from functools import lru_cache
from typing import List

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    # Database
    database_url: str

    # JWT
    jwt_secret_key: str
    jwt_algorithm: str = "HS256"
    jwt_access_token_expire_minutes: int = 1440

    # CORS
    cors_origins: str = "http://localhost:5173"

    # File uploads
    upload_dir: str = "uploads"
    max_upload_size_mb: int = 5

    # ML model
    model_path: str = "app/ml/trained_model.keras"
    class_labels_path: str = "app/ml/class_labels.json"
    model_input_size: int = 128

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8")

    @property
    def cors_origins_list(self) -> List[str]:
        """Split the comma-separated CORS_ORIGINS env var into a list."""
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    """Cached settings instance so the .env file is only parsed once."""
    return Settings()


settings = get_settings()
