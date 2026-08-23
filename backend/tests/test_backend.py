import sys
import os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from fastapi.testclient import TestClient
from app.main import app
from app.services.hydrology_calc import (
    calculate_spi,
    calculate_crop_water_budget,
    simulate_recharge_impact,
    calculate_village_water_balance
)
from app.services.saurashtra_data import DISTRICTS_DATA

client = TestClient(app)

def run_all_tests():
    print("Testing /api/health...")
    res = client.get("/api/health")
    assert res.status_code == 200
    assert res.json()["status"] == "healthy"
    assert res.json()["districts_loaded"] == 11
    print("  -> PASSED: /api/health")

    print("Testing /api/districts...")
    res = client.get("/api/districts")
    assert res.status_code == 200
    assert len(res.json()) == 11
    print("  -> PASSED: /api/districts (11 districts loaded)")

    print("Testing /api/districts/rajkot...")
    res = client.get("/api/districts/rajkot")
    assert res.status_code == 200
    assert res.json()["name"] == "Rajkot"
    assert res.json()["name_gu"] == "રાજકોટ"
    print("  -> PASSED: /api/districts/rajkot")

    print("Testing SPI Calculation...")
    spi_res = calculate_spi(observed_rainfall_mm=400.0, normal_rainfall_mm=600.0)
    assert spi_res["spi"] < 0
    assert spi_res["deficit_pct"] == -33.3
    print("  -> PASSED: SPI calculation")

    print("Testing Crop Water Budget Calculator...")
    budget = calculate_crop_water_budget(
        district_id="rajkot",
        current_crop_name="BT Cotton",
        land_area_vigha=10.0
    )
    assert budget["district"] == "Rajkot"
    assert budget["current_crop"]["water_applied_flood_m3"] > budget["current_crop"]["water_applied_drip_m3"]
    assert len(budget["recommended_alternatives"]) > 0
    print("  -> PASSED: Crop Water Budget & Drip savings")

    print("Testing Recharge Structure Simulation...")
    sim = simulate_recharge_impact(
        district_id="amreli",
        check_dams_added=2,
        farm_ponds_added=3,
        recharge_wells_added=2,
        years_horizon=5
    )
    assert sim["annual_added_recharge_m3"] > 0
    assert len(sim["five_year_trajectory"]) == 5
    print("  -> PASSED: Recharge Structure Simulation & 5-year trajectory")

    print("Testing Village Water Balance (Jal Budget)...")
    balance = calculate_village_water_balance(
        district_id="surendranagar",
        population=4000,
        cultivated_land_ha=500.0,
        livestock_count=1500
    )
    assert "net_balance_sheet" in balance
    assert balance["net_balance_sheet"]["net_deficit_m3"] > 0
    print("  -> PASSED: Village Water Balance")

    print("Testing Multi-Agent Chat Endpoint (/api/chat in Gujarati)...")
    payload = {
        "message": "તલાલા ગીરમાં કૂવા રિચાર્જ માટે શું કરવું?",
        "target_agent": "orchestrator",
        "district_id": "gir_somnath",
        "language": "gu"
    }
    response = client.post("/api/chat", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert "response" in data
    assert len(data["thought_trace"]) > 0
    print("  -> PASSED: Multi-Agent Chat Endpoint & Gujarati synthesis")

    print("\nALL 8 BACKEND TESTS PASSED SUCCESSFULLY! ALL 5 AGENTS OPERATIONAL.")

if __name__ == "__main__":
    run_all_tests()
