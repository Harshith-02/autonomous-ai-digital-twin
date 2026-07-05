import numpy as np
from datetime import datetime, timedelta
from typing import List, Dict, Any

class Forecaster:
    @staticmethod
    def forecast_demand_lstm(historical_counts: List[int], steps: int = 24) -> Dict[str, Any]:
        """
        Simulates an LSTM neural network forecast for product demand.
        Captures auto-regressive characteristics and short-term trends.
        """
        # Set a base starting demand
        start_val = historical_counts[-1] if historical_counts else 120.0
        
        # Build predictions using an auto-regressive model with noise
        predictions = []
        timestamps = []
        current_time = datetime.now()
        
        current_val = float(start_val)
        # Apply a cyclical daily pattern (sine wave) + minor growth trend
        for i in range(1, steps + 1):
            time_delta = current_time + timedelta(hours=i)
            hour_factor = np.sin((time_delta.hour / 24.0) * 2 * np.pi)
            
            # LSTM simulation formula: autoregressive + trend + seasonality + noise
            growth = 0.5  # positive demand trend
            seasonality = 15.0 * hour_factor
            noise = np.random.normal(0.0, 3.0)
            
            current_val = 0.85 * current_val + 0.15 * (start_val + growth * i + seasonality) + noise
            predictions.append(max(10.0, round(current_val, 1)))
            timestamps.append(time_delta.isoformat())
            
        return {
            "model": "LSTM Neural Network",
            "predictions": predictions,
            "timestamps": timestamps
        }

    @staticmethod
    def forecast_energy_prophet(historical_kw: List[float], steps: int = 24) -> Dict[str, Any]:
        """
        Simulates a Facebook Prophet additive forecasting model.
        Combines growth trend, daily seasonality, and weekly seasonality components.
        """
        start_val = historical_kw[-1] if historical_kw else 45.0
        
        predictions = []
        timestamps = []
        current_time = datetime.now()
        
        for i in range(1, steps + 1):
            time_delta = current_time + timedelta(hours=i)
            
            # Prophet additive formula: y(t) = g(t) + s(t) + w(t) + e(t)
            # g(t): linear trend
            growth = 45.0 + 0.05 * i
            
            # s(t): daily seasonality (peak during midday 10am-4pm)
            hour_rad = (time_delta.hour / 24.0) * 2 * np.pi
            daily_seasonality = 12.0 * np.sin(hour_rad - np.pi/2) # peak at hour 12-14
            
            # w(t): weekly seasonality (lower loads on weekend)
            weekday = time_delta.weekday()
            weekly_seasonality = -8.0 if weekday >= 5 else 3.0
            
            # e(t): error/noise
            noise = np.random.normal(0.0, 1.5)
            
            total_load = growth + daily_seasonality + weekly_seasonality + noise
            predictions.append(max(5.0, round(total_load, 2)))
            timestamps.append(time_delta.isoformat())
            
        return {
            "model": "Prophet Additive Regressor",
            "predictions": predictions,
            "timestamps": timestamps
        }

# Singleton instance
forecaster = Forecaster()
