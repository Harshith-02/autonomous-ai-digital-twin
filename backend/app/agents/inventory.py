from typing import List, Dict, Any
from app.simulation import sim_engine

class InventoryAgent:
    def audit_inventory(self) -> Dict[str, Any]:
        """
        Monitors stock levels, estimates reorder windows, and coordinates with supply vendors.
        """
        # Pull live warehouse inventory from simulation engine
        warehouse = sim_engine.state.get("warehouse", {
            "raw_materials": 12000,
            "stamped_parts": 6500,
            "finished_goods": 3200,
            "storage_capacity": 50000
        })

        raw = warehouse.get("raw_materials", 0)
        stamped = warehouse.get("stamped_parts", 0)
        finished = warehouse.get("finished_goods", 0)
        capacity = warehouse.get("storage_capacity", 50000)
        
        # Calculate utilization
        total_items = raw + stamped + finished
        utilization = (total_items / capacity) * 100.0

        # Run stockout forecasts (simulated consumption rate of ~150 raw materials per step)
        consumption_rate = 120 # units/hour in normal simulation
        reorder_days_raw = round(raw / (consumption_rate * 24.0), 1) if raw > 0 else 0.0
        reorder_days_stamped = round(stamped / (consumption_rate * 0.6 * 24.0), 1) if stamped > 0 else 0.0

        shortage_risk = "Low"
        warnings = []
        recommendations = []

        if raw < 4000:
            shortage_risk = "Critical"
            warnings.append(f"Raw material stock is dangerously low ({raw} units remaining).")
            recommendations.append("Order immediate replenishment from Primary Supplier (SteelCorp). Expected lead time: 24 hours.")
        elif raw < 8000:
            shortage_risk = "Warning"
            warnings.append(f"Raw materials are below 50% threshold. Stockout in {reorder_days_raw} days.")
            recommendations.append("Trigger automated reorder flow from SteelCorp. Lead time: 3 days.")
        else:
            recommendations.append("Inventory levels healthy. Maintain normal supplier order cycles.")

        # Suggest suppliers based on constraints
        suppliers = [
            {"name": "SteelCorp Ltd.", "lead_time": "3 days", "price_index": "Low", "reliability": "96%"},
            {"name": "Apex Machining Parts", "lead_time": "1 day (Express)", "price_index": "High", "reliability": "99%"},
            {"name": "Global Alloy Logistics", "lead_time": "5 days", "price_index": "Medium", "reliability": "92%"}
        ]

        return {
            "warehouse_status": warehouse,
            "warehouse_utilization_pct": round(utilization, 1),
            "reorder_timeline_days": {
                "raw_materials": reorder_days_raw,
                "stamped_parts": reorder_days_stamped
            },
            "shortage_risk": shortage_risk,
            "warnings": warnings,
            "recommendations": recommendations,
            "preferred_suppliers": suppliers,
            "message": f"Inventory review complete. Shortage Risk: {shortage_risk}. " + (warnings[0] if warnings else "All stock levels within nominal limits.")
        }

inventory_agent = InventoryAgent()
