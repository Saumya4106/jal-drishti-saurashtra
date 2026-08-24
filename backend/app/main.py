"""
FastAPI Server for Jal-Drishti Saurashtra
Intelligent Drought & Groundwater Depletion Advisor
Powered by IBM watsonx / IBM Granite LLM & 5-Agent Collaborative AI
"""

from fastapi import FastAPI, HTTPException, Body
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pathlib import Path
from typing import Dict, Any, List

from app.config import settings
from app.services.saurashtra_data import DISTRICTS_DATA, CROPS_DATABASE, RECHARGE_STRUCTURES_GUIDE
from app.services.hydrology_calc import (
    calculate_spi,
    calculate_crop_water_budget,
    simulate_recharge_impact,
    calculate_village_water_balance
)
from app.services.watsonx_client import granite_client
from app.agents.orchestrator import orchestrator_agent
from app.agents.groundwater_agent import groundwater_agent
from app.agents.crop_agent import crop_agent
from app.agents.recharge_agent import recharge_agent
from app.agents.drought_agent import drought_agent
from app.schemas.models import (
    ChatRequest,
    ChatResponse,
    CropBudgetRequest,
    RechargeSimulationRequest,
    VillageWaterBalanceRequest,
    WatsonxConfigPayload
)

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="Agentic AI solution assessing groundwater depletion, water-efficient cropping, and recharge structures in Saurashtra.",
    version="1.0.0"
)

# CORS middleware for frontend connection
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/api/health")
async def health_check():
    return {
        "status": "healthy",
        "service": settings.PROJECT_NAME,
        "watsonx_configured": granite_client.is_configured(),
        "granite_model": granite_client.model_id,
        "districts_loaded": len(DISTRICTS_DATA)
    }

@app.get("/api/districts")
async def get_all_districts():
    return list(DISTRICTS_DATA.values())

@app.get("/api/districts/{district_id}")
async def get_district(district_id: str):
    dist = DISTRICTS_DATA.get(district_id.lower())
    if not dist:
        raise HTTPException(status_code=404, detail="District not found in Saurashtra database")
    return dist

@app.get("/api/crops")
async def get_crops_list():
    return list(CROPS_DATABASE.values())

@app.get("/api/recharge-structures")
async def get_recharge_structures():
    return list(RECHARGE_STRUCTURES_GUIDE.values())

@app.post("/api/chat", response_model=ChatResponse)
async def chat_handler(request: ChatRequest):
    res = await orchestrator_agent.route_and_solve(
        query=request.message,
        target_agent=request.target_agent or "orchestrator",
        district_id=request.district_id or "rajkot",
        language=request.language or "en"
    )
    return res

@app.post("/api/crop-advisory")
async def crop_advisory_handler(req: CropBudgetRequest):
    return calculate_crop_water_budget(
        district_id=req.district_id,
        current_crop_name=req.crop_name,
        land_area_vigha=req.land_area_vigha,
        current_irrigation_type=req.current_irrigation_type or "Flood"
    )

@app.post("/api/recharge-simulation")
async def recharge_simulation_handler(req: RechargeSimulationRequest):
    return simulate_recharge_impact(
        district_id=req.district_id,
        check_dams_added=req.check_dams,
        farm_ponds_added=req.farm_ponds,
        recharge_wells_added=req.recharge_wells,
        subsurface_dykes_added=req.subsurface_dykes,
        years_horizon=req.years_horizon or 5
    )

@app.post("/api/village-water-balance")
async def village_balance_handler(req: VillageWaterBalanceRequest):
    return calculate_village_water_balance(
        district_id=req.district_id,
        population=req.population,
        cultivated_land_ha=req.cultivated_land_ha,
        livestock_count=req.livestock_count
    )

@app.get("/api/drought-summary")
async def get_drought_summary():
    summary = []
    for d_id, d in DISTRICTS_DATA.items():
        spi = calculate_spi(d["current_year_rainfall_mm"], d["annual_rainfall_normal_mm"])
        summary.append({
            "id": d["id"],
            "name": d["name"],
            "name_gu": d["name_gu"],
            "spi_3": spi["spi"],
            "category": spi["category"],
            "category_gu": spi["category_gu"],
            "alert_level": spi["alert_level"],
            "rainfall_deficit_pct": d["rainfall_deficit_pct"],
            "water_table_depth_mbgl": d["water_table_depth_mbgl_current"],
            "salinity_risk": d["salinity_risk"],
            "stage_of_extraction_soc": d["groundwater_stage_soc_pct"]
        })
    return summary

@app.post("/api/watsonx/config")
async def update_watsonx_config(config: WatsonxConfigPayload):
    granite_client.update_credentials(
        api_key=config.api_key,
        project_id=config.project_id,
        url=config.url,
        model_id=config.model_id
    )
    # Test IAM token if key provided
    token = await granite_client.get_iam_token()
    return {
        "status": "updated",
        "authenticated": bool(token),
        "model_id": granite_client.model_id,
        "url": granite_client.url
    }

@app.get("/api/watsonx/status")
async def get_watsonx_status():
    return {
        "is_configured": granite_client.is_configured(),
        "model_id": granite_client.model_id,
        "url": granite_client.url
    }

# In production, Render builds the Vite app into frontend/dist.  Serve that
# build from FastAPI so the dashboard and its /api routes share one origin.
FRONTEND_DIST = Path(__file__).resolve().parents[2] / "frontend" / "dist"
if FRONTEND_DIST.is_dir():
    app.mount("/assets", StaticFiles(directory=FRONTEND_DIST / "assets"), name="assets")

    @app.get("/{path:path}", include_in_schema=False)
    async def serve_frontend(path: str):
        requested_file = FRONTEND_DIST / path
        if path and requested_file.is_file():
            return FileResponse(requested_file)
        return FileResponse(FRONTEND_DIST / "index.html")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
