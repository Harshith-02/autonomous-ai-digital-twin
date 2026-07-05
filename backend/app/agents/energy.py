from typing import List, Dict, Any
from sqlalchemy.orm import Session
from app.models.machine import Machine

class EnergyAgent:
    def optimize_energy(self, db: Session) -> Dict[str, Any]:
        """
        Analyzes machinery electricity loads, calculates peak tariff impacts,
        and recommends scheduling improvements to minimize bills.
        """
        machines = db.query(Machine).all()
        
        # Calculate live load
        total_live_kw = sum(m.power_consumption for m in machines)
        
        # Energy pricing rules
        # Peak: 10 AM - 4 PM ($0.18/kWh)
        # Standard: 6 AM - 10 AM, 4 PM - 10 PM ($0.12/kWh)
        # Off-Peak: 10 PM - 6 AM ($0.06/kWh)
        
        # Determine current pricing tier based on hour of day
        from datetime import datetime
        current_hour = datetime.now().hour
        
        if 10 <= current_hour < 16:
            tier = "Peak"
            tariff = 0.18
        elif 22 <= current_hour or current_hour < 6:
            tier = "Off-Peak"
            tariff = 0.06
        else:
            tier = "Standard"
            tariff = 0.12

        live_hourly_cost = total_live_kw * tariff
        
        # Estimate monthly savings if we shift heavy loaders (welding, cutting) to off-peak
        # Let's say welding runs 8 hours standard/peak. Shifting 4 of those hours to off-peak:
        # Savings = 4 hours * 22 kW * (0.15 - 0.06) * 30 days = $237.60 / month per machine
        heavy_loaders_kw = sum(m.power_consumption for m in machines if m.id in ["welding", "cutting"])
        
        # Rescheduling calculation: shift 6 hours of heavy load to off-peak daily
        daily_savings = heavy_loaders_kw * 6.0 * (0.16 - 0.06)
        monthly_savings = daily_savings * 30.0
        
        warnings = []
        recommendations = []
        
        if tier == "Peak" and total_live_kw > 40.0:
            warnings.append(f"Operating at peak tariff ({tier} - ${tariff}/kWh) with heavy load ({total_live_kw:.1f} kW).")
            recommendations.append("Pause Cutting buffer production. Drive conveyor at ECO speed mode (120 RPM).")
        else:
            recommendations.append("Maintain baseline power limits. Load is within safe tariff envelope.")
            
        recommendations.append("Shift bulk Welding runs to off-peak night cycles (10 PM to 6 AM) to reduce costs.")
        recommendations.append("Configure Machine B (Drilling) to enter standby sleep mode when conveyor is idle > 3 mins.")

        return {
            "total_live_load_kw": round(total_live_kw, 2),
            "current_tariff_tier": tier,
            "current_rate_per_kwh": tariff,
            "live_hourly_cost_usd": round(live_hourly_cost, 2),
            "estimated_monthly_savings_usd": round(monthly_savings, 2),
            "warnings": warnings,
            "recommendations": recommendations,
            "message": f"Energy Audit: Tariff tier: {tier} (${tariff}/kWh). Projected monthly savings via reschedule: ${monthly_savings:,.2f}."
        }

energy_agent = EnergyAgent()
