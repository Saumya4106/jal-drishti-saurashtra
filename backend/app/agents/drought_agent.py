"""
Drought Early Warning Agent
Specialized in meteorological & hydrological drought tracking, SPI-3 analytics,
heat wave indicators, and 4-tier contingency alert triggering for Saurashtra.
"""

from typing import Dict, Any, List
from app.services.saurashtra_data import DISTRICTS_DATA
from app.services.hydrology_calc import calculate_spi
from app.services.watsonx_client import granite_client

class DroughtWarningAgent:
    name = "Drought Early Warning Agent"
    name_gu = "દુષ્કાળ પૂર્વ ચેતવણી એજન્ટ"
    agent_id = "drought"

    async def process_query(self, query: str, district_id: str = "rajkot", language: str = "en") -> Dict[str, Any]:
        district = DISTRICTS_DATA.get(district_id.lower(), DISTRICTS_DATA["rajkot"])
        spi_res = calculate_spi(
            observed_rainfall_mm=district["current_year_rainfall_mm"],
            normal_rainfall_mm=district["annual_rainfall_normal_mm"]
        )

        thought_trace = [
            f"Computing Standardized Precipitation Index (SPI-3) for {district['name']}",
            f"Observed: {district['current_year_rainfall_mm']} mm vs Normal: {district['annual_rainfall_normal_mm']} mm (Deficit: {district['rainfall_deficit_pct']}%)",
            f"Computed SPI-3: {spi_res['spi']} -> Category: {spi_res['category']} (Alert: {spi_res['alert_level']})",
            f"Regional Drought Vulnerability Index: {district['drought_vulnerability_index']:.2f}/1.0",
            "Synthesizing multi-tier contingency triggers via IBM Granite 3.0"
        ]

        system_instruction = (
            "You are the specialized Drought Early Warning Agent for Saurashtra, Gujarat. "
            "Evaluate rainfall deficits, Standardized Precipitation Index (SPI), groundwater stress, and "
            "issue actionable contingency protocols for Gram Panchayats and farmers to safeguard drinking water and crops."
        )

        prompt = (
            f"District: {district['name']} ({district['name_gu']})\n"
            f"Rainfall: {district['current_year_rainfall_mm']} mm (Normal: {district['annual_rainfall_normal_mm']} mm, Deficit: {district['rainfall_deficit_pct']}%)\n"
            f"SPI Index: {spi_res['spi']} ({spi_res['category']})\n"
            f"Alert Level: {spi_res['alert_level']}\n"
            f"Drought Vulnerability Score: {district['drought_vulnerability_index']}\n"
            f"User Query: {query}\n"
            f"Language: {'Gujarati (ગુજરાતી)' if language == 'gu' else 'English'}\n"
            "Provide immediate risk analysis and specific contingency actions for local communities and water administrators."
        )

        granite_res = await granite_client.generate_granite_response(
            prompt=prompt,
            system_instruction=system_instruction
        )

        suggested_actions = [
            f"Activate Gram Panchayat Drinking Water Contingency for {district['name']}",
            "Ration non-essential agricultural groundwater pumping",
            "Seed short-duration drought hardy fodder crops"
        ]

        return {
            "agent": self.agent_id,
            "agent_name": self.name,
            "agent_name_gu": self.name_gu,
            "response": granite_res["response"],
            "thought_trace": thought_trace,
            "suggested_actions": suggested_actions,
            "model_info": granite_res,
            "drought_indicators": {
                "district": district["name"],
                "spi_3": spi_res["spi"],
                "category": spi_res["category"],
                "category_gu": spi_res["category_gu"],
                "alert_level": spi_res["alert_level"],
                "rainfall_deficit_pct": district["rainfall_deficit_pct"],
                "vulnerability_score": district["drought_vulnerability_index"]
            }
        }

drought_agent = DroughtWarningAgent()
