import numpy as np
import logging

logger = logging.getLogger("ml.failure")

try:
    import xgboost as xgb
    XGB_AVAILABLE = True
except ImportError:
    from sklearn.ensemble import GradientBoostingClassifier
    XGB_AVAILABLE = False
    logger.warning("XGBoost not available on system, falling back to sklearn GradientBoostingClassifier.")

class FailurePredictor:
    def __init__(self):
        self._initialize_model()
        self._pretrain_model()

    def _initialize_model(self):
        if XGB_AVAILABLE:
            # Train a standard XGBoost classifier
            self.model = xgb.XGBClassifier(
                n_estimators=50, 
                max_depth=3, 
                learning_rate=0.1, 
                random_state=42
            )
        else:
            self.model = GradientBoostingClassifier(n_estimators=50, random_state=42)

    def _pretrain_model(self):
        logger.info("Training failure prediction classifier...")
        np.random.seed(42)
        
        # Features: [temperature, vibration, noise, operating_hours, efficiency]
        X = []
        y = []
        
        # Safe samples (will not fail) - 600 entries
        for _ in range(600):
            temp = np.random.normal(50.0, 5.0)
            vibration = np.random.normal(1.8, 0.5)
            noise = np.random.normal(75.0, 3.0)
            hours = np.random.normal(100.0, 40.0)
            efficiency = np.random.normal(98.0, 1.0)
            X.append([temp, vibration, noise, hours, efficiency])
            y.append(0)
            
        # Dangerous samples (impending failure in 24 hours) - 200 entries
        for _ in range(200):
            temp = np.random.normal(90.0, 10.0)
            vibration = np.random.normal(7.2, 1.5)
            noise = np.random.normal(95.0, 5.0)
            hours = np.random.normal(450.0, 100.0)
            efficiency = np.random.normal(65.0, 8.0)
            X.append([temp, vibration, noise, hours, efficiency])
            y.append(1)
            
        self.model.fit(np.array(X), np.array(y))
        logger.info("Failure prediction classifier trained successfully.")

    def predict_failure_probability(self, temp: float, vibration: float, noise: float, hours: float, efficiency: float) -> float:
        """
        Calculate failure probability (0.0 to 1.0) for the machine.
        """
        features = np.array([[temp, vibration, noise, hours, efficiency]])
        probs = self.model.predict_proba(features)[0]
        # Return probability of failure class (1)
        return float(probs[1])

# Singleton instance
failure_predictor = FailurePredictor()
