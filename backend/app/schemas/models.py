"""
Pydantic Schemas for Request and Response Payloads
"""

from typing import List, Dict, Any, Optional
from pydantic import BaseModel, Field

class ChatMessage(BaseModel):
    role: str # "user" or "assistant"
    content: str

class ChatRequest(BaseModel):
    message: str
    target_agent: Optional[str] = "orchestrator" # "orchestrator", "groundwater", "crop", "recharge", "drought"
    district_id: Optional[str] = "rajkot"
    conversation_history: Optional[List[ChatMessage]] = []
    language: Optional[str] = "en" # "en" or "gu"

class ChatResponse(BaseModel):
    agent: str
    agent_name: str
    agent_name_gu: str
    response: str
    thought_trace: List[str]
    suggested_actions: List[str]
    model_info: Dict[str, Any]

class CropBudgetRequest(BaseModel):
    district_id: str
    crop_name: str
    land_area_vigha: float
    current_irrigation_type: Optional[str] = "Flood"

class RechargeSimulationRequest(BaseModel):
    district_id: str
    check_dams: int = 0
    farm_ponds: int = 0
    recharge_wells: int = 0
    subsurface_dykes: int = 0
    years_horizon: Optional[int] = 5

class VillageWaterBalanceRequest(BaseModel):
    district_id: str
    population: int = 3500
    cultivated_land_ha: float = 450.0
    livestock_count: int = 1200

class WatsonxConfigPayload(BaseModel):
    api_key: str
    project_id: str
    url: Optional[str] = "https://us-south.ml.cloud.ibm.com"
    model_id: Optional[str] = "ibm/granite-3-8b-instruct"
