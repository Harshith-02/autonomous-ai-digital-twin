import numpy as np
from sklearn.ensemble import RandomForestClassifier
import logging

logger = logging.getLogger("ml.health")

class HealthClassifier:
    def __init__(self):
        self.model = RandomForestClassifier(n_estimators=50, random_state=42)
        self.classes = {0: "Healthy", 1: "Wear/Warning", 2: "Critical"}
        self._pretrain_model()

    def _pretrain_model(self):
        """Train Random Forest to map telemetry values to health status."""
        logger.info("Training health status Random Forest...")
        np.random.seed(42)
        
        # Features: [temperature, vibration, operating_hours, health_percentage]
        X = []
        y = []
        
        # Generate Healthy class (0)
        for _ in range(500):
            temp = np.random.normal(55.0, 10.0)
            vibration = np.random.normal(2.0, 0.8)
            hours = np.random.normal(100.0, 50.0)
            health_pct = np.random.normal(90.0, 5.0)
            X.append([temp, vibration, hours, health_pct])
            y.append(0)
            
        # Generate Warning class (1)
        for _ in range(300):
            temp = np.random.normal(78.0, 8.0)
            vibration = np.random.normal(4.8, 1.2)
            hours = np.random.normal(250.0, 100.0)
            health_pct = np.random.normal(55.0, 10.0)
            X.append([temp, vibration, hours, health_pct])
            y.append(1)
            
        # Generate Critical class (2)
        for _ in range(200):
            temp = np.random.normal(95.0, 12.0)
            vibration = np.random.normal(7.5, 1.8)
            hours = np.random.normal(400.0, 150.0)
            health_pct = np.random.normal(20.0, 8.0)
            X.append([temp, vibration, hours, health_pct])
            y.append(2)
            
        self.model.fit(np.array(X), np.array(y))
        logger.info("Health status Random Forest trained successfully.")

    def classify(self, temperature: float, vibration: float, operating_hours: float, health_pct: float) -> dict:
        """
        Classify machine health into Healthy, Warning, or Critical.
        """
        features = np.array([[temperature, vibration, operating_hours, health_pct]])
        class_idx = self.model.predict(features)[0]
        probs = self.model.predict_proba(features)[0]
        
        return {
            "class_index": int(class_idx),
            "status": self.classes[class_idx],
            "probability": float(probs[class_idx])
        }

# Singleton instance
health_classifier = HealthClassifier()
