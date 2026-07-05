import pytest
from app.ml.anomaly_detector import anomaly_detector
from app.ml.health_classifier import health_classifier
from app.ml.failure_predictor import failure_predictor

def test_anomaly_detector_inlier():
    # Normal cutting parameters
    res = anomaly_detector.detect(temperature=62.5, vibration=2.1, power=14.8, noise=82.0)
    assert res["is_anomaly"] is False
    assert 0.0 <= res["confidence"] <= 1.0

def test_anomaly_detector_outlier():
    # Extreme vibration and temp spike
    res = anomaly_detector.detect(temperature=180.0, vibration=12.5, power=45.0, noise=115.0)
    assert res["is_anomaly"] is True

def test_health_classifier_healthy():
    res = health_classifier.classify(temperature=55.0, vibration=2.0, operating_hours=100.0, health_pct=90.0)
    assert res["status"] == "Healthy"

def test_health_classifier_critical():
    res = health_classifier.classify(temperature=110.0, vibration=9.0, operating_hours=500.0, health_pct=15.0)
    assert res["status"] == "Critical"

def test_failure_predictor():
    # Safe vs Dangerous
    safe_prob = failure_predictor.predict_failure_probability(temp=50.0, vibration=1.8, noise=75.0, hours=100.0, efficiency=98.0)
    danger_prob = failure_predictor.predict_failure_probability(temp=95.0, vibration=8.0, noise=98.0, hours=500.0, efficiency=60.0)
    
    assert safe_prob < 0.5
    assert danger_prob > 0.5
