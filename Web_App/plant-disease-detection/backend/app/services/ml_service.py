"""
Machine learning service.

Wraps the trained Keras CNN model so it is:
- Loaded exactly once (at FastAPI startup, via the `lifespan` handler in main.py)
- Reused for every prediction request (no reloading per-request)
- Responsible for preprocessing images into the exact shape/scale the
  model expects, and mapping its output back to a human-readable label.
"""

import json
import logging
from pathlib import Path
from typing import Tuple

import numpy as np
from PIL import Image

from app.config import settings

logger = logging.getLogger("ml_service")


class MLService:
    """Singleton-style wrapper around the trained plant disease model."""

    def __init__(self) -> None:
        self._model = None
        self._class_labels: list[str] = []

    def load_model(self) -> None:
        """
        Load the trained Keras model and class labels into memory.

        Called once during FastAPI startup (see the `lifespan` handler
        in app/main.py). TensorFlow is imported lazily inside this
        method so that importing this module doesn't force TensorFlow
        to load until it's actually needed.
        """
        import tensorflow as tf  # lazy import: keeps startup/tests fast if model unused

        model_path = Path(settings.model_path)
        if not model_path.exists():
            logger.warning(
                "Model file not found at '%s'. The /predict endpoint will fail "
                "until trained_model.keras is placed there.",
                model_path,
            )
            return

        logger.info("Loading trained model from %s ...", model_path)

        self._model = tf.keras.models.load_model(model_path)

        print("=" * 80)
        print("Loaded model from:", model_path)
        self._model.summary()
        print("=" * 80)

        logger.info("Model loaded successfully.")

        labels_path = Path(settings.class_labels_path)
        with open(labels_path, "r") as f:
            self._class_labels = json.load(f)
        logger.info("Loaded %d class labels.", len(self._class_labels))

    def is_loaded(self) -> bool:
        return self._model is not None

    def _preprocess(self, image_bytes: bytes) -> np.ndarray:
        """
        Convert raw uploaded image bytes into a model-ready numpy array:
        - Decode image
        - Convert to RGB (drops alpha channel / handles grayscale uploads)
        - Resize to the model's expected input size
        - Add a batch dimension -> shape (1, H, W, 3)

        NOTE: pixel values are intentionally left in the raw [0, 255] range.
        This model was trained without a 1/255 rescale step, so dividing by
        255 here would feed it out-of-distribution input and produce
        near-uniform, effectively random predictions.
        """
        size = settings.model_input_size
        image = Image.open(image_bytes).convert("RGB")
        image = image.resize((size, size))

        array = np.array(image, dtype=np.float32)
        array = np.expand_dims(array, axis=0)  # (1, H, W, 3)
        return array

    def predict(self, image_bytes) -> Tuple[str, float]:
        """
        Run inference on an uploaded image.

        Args:
            image_bytes: a file-like object containing the image data.

        Returns:
            (predicted_class_name, confidence_percentage)

        Raises:
            RuntimeError: if the model hasn't been loaded (e.g. the
                          .keras file was missing at startup).
        """
        if self._model is None:
            raise RuntimeError(
                "Model is not loaded. Ensure trained_model.keras exists at "
                f"'{settings.model_path}' and restart the server."
            )

        input_tensor = self._preprocess(image_bytes)
        predictions = self._model.predict(input_tensor, verbose=0)[0]  # shape: (num_classes,)

        predicted_index = int(np.argmax(predictions))
        confidence = float(predictions[predicted_index]) * 100.0

        if predicted_index >= len(self._class_labels):
            raise RuntimeError(
                "Model predicted a class index outside the range of class_labels.json. "
                "Check that class_labels.json matches the model's training class order."
            )

        predicted_class = self._class_labels[predicted_index]
        return predicted_class, round(confidence, 2)


# Single shared instance used across the whole app.
ml_service = MLService()