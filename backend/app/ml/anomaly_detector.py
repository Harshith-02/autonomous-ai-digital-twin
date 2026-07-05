import numpy as np
import pandas as pd
from sklearn.ensemble import IsolationForest
import logging

logger = logging.getLogger("ml.anomaly")

# Initialize and pre-train a baseline Isolation Forest model
class AnomalyDetector:
    def __init__(self):
        self.model = IsolationForest(n_estimators=100, contamination=0.05, random_state=42)
        self._pretrain_model()

    def _pretrain_model(self):
        """Train the Isolation Forest on standard baseline machine telemetry."""
        logger.info("Training baseline Isolation Forest...")
        np.random.seed(42)
        # Create normal sensor baseline distributions: [temp, vibration, power_consumption, noise]
        # Cutting baseline: temp ~ 62, vib ~ 2.1, power ~ 14.8, noise ~ 82
        normal_samples = []
        for _ in range(1000):
            temp = np.random.normal(62.5, 3.0)
            vibration = np.random.normal(2.1, 0.4)
            power = np.random.normal(14.8, 1.0)
            noise = np.random.normal(82.0, 2.0)
            normal_samples.append([temp, vibration, power, noise])
            
        data = np.array(normal_samples)
        self.model.fit(data)
        logger.info("Baseline Isolation Forest trained successfully.")

    def detect(self, temperature: float, vibration: float, power: float, noise: float) -> dict:
        """
        Predict if telemetry is an anomaly.
        Returns:
            dict containing is_anomaly (bool) and confidence score
        """
        features = np.array([[temperature, vibration, power, noise]])
        # predict returns 1 for inliers, -1 for outliers
        prediction = self.model.predict(features)[0]
        score = self.model.score_samples(features)[0] # negative anomaly score (lower is more anomalous)
        
        # Normalize score to a 0-1 confidence index
        confidence = float(np.clip(1.0 - (score + 1.0) / 2.0, 0.0, 1.0))
        is_anomaly = bool(prediction == -1)
        
        return {
            "is_anomaly": is_anomaly,
            "anomaly_score": float(score),
            "confidence": confidence
        }

# Singleton instance
anomaly_detector = AnomalyDetector()
