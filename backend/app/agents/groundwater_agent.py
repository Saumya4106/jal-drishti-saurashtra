"""
Groundwater Depletion Monitoring Agent
Specialized in aquifer dynamics, extraction velocity, basalt storage stress,
and coastal salinity ingress for the 11 Saurashtra districts.
"""

from typing import Dict, Any, List
from app.services.saurashtra_data import DISTRICTS_DATA
from app.services.watsonx_client import granite_client

class GroundwaterAgent:
    name = "Groundwater Depletion Monitoring Agent"
    name_gu = "ભૂગર્ભજળ ઘટાડો મોનિટરિંગ એજન્ટ"
    agent_id = "groundwater"

    async def process_query(self, query: str, district_id: str = "rajkot", language: str = "en") -> Dict[str, Any]:
        district = DISTRICTS_DATA.get(district_id.lower(), DISTRICTS_DATA["rajkot"])
        
        # Telemetry extraction
        current_depth = district["water_table_depth_mbgl_current"]
        pre_monsoon = district["water_table_depth_mbgl_pre_monsoon"]
        post_monsoon = district["water_table_depth_mbgl_post_monsoon"]
        trend = district["ten_year_trend_rate_m_per_year"]
        soc = district["groundwater_stage_soc_pct"]
        category = district["category"]
        salinity_ec = district["salinity_ec_ds_m"]
        salinity_risk = district["salinity_risk"]
        aquifer = district["aquifer_type"]

        thought_trace = [
            f"Retrieved groundwater telemetry for {district['name']} ({district['name_gu']})",
            f"Aquifer Lithology: {aquifer} | Stage of Groundwater Extraction (SOC): {soc}% ({category})",
            f"Water Table: {current_depth} mbgl (Pre: {pre_monsoon} mbgl, Post: {post_monsoon} mbgl) | 10-Yr Trend: {trend} m/year",
            f"Coastal Salinity EC: {salinity_ec} dS/m | Risk Level: {salinity_risk}",
            "Synthesizing hydro-geological diagnostics via IBM Granite 3.0"
        ]

        system_instruction = (
            "You are the specialized Groundwater Depletion Monitoring Agent for Saurashtra, Gujarat. "
            "Your role is to diagnose aquifer depth, annual depletion velocity, Deccan basalt hard-rock storage depletion, "
            "and salinity ingress risks using precise telemetry. Communicate clearly and constructively."
        )

        prompt = (
            f"District: {district['name']} ({district['name_gu']})\n"
            f"Aquifer: {aquifer}\n"
            f"Current Depth: {current_depth} meters below ground level (mbgl)\n"
            f"Pre-monsoon: {pre_monsoon} mbgl, Post-monsoon: {post_monsoon} mbgl\n"
            f"Depletion Trend: {trend} meters/year\n"
            f"Stage of Extraction (SOC): {soc}% ({category})\n"
            f"Electrical Conductivity / Salinity: {salinity_ec} dS/m ({salinity_risk})\n"
            f"User Query: {query}\n"
            f"Language: {'Gujarati (ગુજરાતી)' if language == 'gu' else 'English'}\n"
            "Provide a concise, hydro-geological assessment with exact figures and actionable aquifer protection advice."
        )

        granite_res = await granite_client.generate_granite_response(
            prompt=prompt,
            system_instruction=system_instruction
        )

        suggested_actions = [
            f"Check well depth telemetry for {district['name']}",
            f"Simulate recharge structures to recover {abs(trend)} m/year depletion",
            "Evaluate crop water footprint to lower Stage of Extraction (SOC)"
        ]

        return {
            "agent": self.agent_id,
            "agent_name": self.name,
            "agent_name_gu": self.name_gu,
            "response": granite_res["response"],
            "thought_trace": thought_trace,
            "suggested_actions": suggested_actions,
            "model_info": granite_res,
            "telemetry": {
                "district": district["name"],
                "depth_mbgl": current_depth,
                "soc_pct": soc,
                "category": category,
                "depletion_rate_m_yr": trend,
                "salinity_ec": salinity_ec
            }
        }

groundwater_agent = GroundwaterAgent()
