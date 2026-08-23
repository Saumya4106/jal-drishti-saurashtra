"""
Water-Efficient Crop Advisory Agent
Specialized in Crop Water Budgeting, Micro-irrigation economics, GGRC subsidy linkages,
and climate-resilient crop transitions for Saurashtra farmers.
"""

from typing import Dict, Any, List
from app.services.saurashtra_data import DISTRICTS_DATA, CROPS_DATABASE
from app.services.hydrology_calc import calculate_crop_water_budget
from app.services.watsonx_client import granite_client

class CropAdvisoryAgent:
    name = "Water-Efficient Crop Advisory Agent"
    name_gu = "પાક જળ કાર્યક્ષમતા અને કૃષિ સલાહકાર એજન્ટ"
    agent_id = "crop"

    async def process_query(
        self,
        query: str,
        district_id: str = "rajkot",
        crop_name: str = "BT Cotton",
        land_area_vigha: float = 10.0,
        language: str = "en"
    ) -> Dict[str, Any]:
        district = DISTRICTS_DATA.get(district_id.lower(), DISTRICTS_DATA["rajkot"])
        budget_calc = calculate_crop_water_budget(
            district_id=district_id,
            current_crop_name=crop_name,
            land_area_vigha=land_area_vigha
        )

        thought_trace = [
            f"Analyzing crop water footprint for {crop_name} across {land_area_vigha} Vigha in {district['name']}",
            f"Baseline Net CWR: {budget_calc['current_crop']['cwr_net_m3']:,} m³ | Flood Irrigation Demand: {budget_calc['current_crop']['water_applied_flood_m3']:,} m³",
            f"Drip System Conversion Savings: {budget_calc['current_crop']['water_saved_with_drip_m3']:,} m³ ({budget_calc['current_crop']['drip_savings_pct']}%)",
            f"GGRC Micro-irrigation Subsidy evaluated: ₹{budget_calc['drip_economics']['ggrc_subsidy_70pct_inr']:,} (70% DBT)",
            "Formulating optimal crop substitution matrix via IBM Granite 3.0"
        ]

        system_instruction = (
            "You are the specialized Water-Efficient Crop Advisory Agent for Saurashtra, Gujarat. "
            "Help farmers optimize water usage by comparing cash crops (Cotton, Groundnut, Sugarcane) with "
            "water-saving millets, pulses, dragon fruit, sesame, and cumin. Emphasize Drip irrigation savings and GGRC subsidies."
        )

        prompt = (
            f"District: {district['name']} ({district['name_gu']})\n"
            f"Farm Area: {land_area_vigha} Vigha ({budget_calc['area_hectares']} Hectares)\n"
            f"Current Crop: {crop_name}\n"
            f"Current Water Usage (Flood): {budget_calc['current_crop']['water_applied_flood_m3']:,} m³\n"
            f"Water Saved with Drip: {budget_calc['current_crop']['water_saved_with_drip_m3']:,} m³\n"
            f"Top Resilient Crops: {', '.join([c['name'] for c in budget_calc['recommended_alternatives']])}\n"
            f"User Query: {query}\n"
            f"Language: {'Gujarati (ગુજરાતી)' if language == 'gu' else 'English'}\n"
            "Provide clear, actionable crop and irrigation advice with exact water savings and profit expectations."
        )

        granite_res = await granite_client.generate_granite_response(
            prompt=prompt,
            system_instruction=system_instruction
        )

        suggested_actions = [
            f"Switch to Drip irrigation for {budget_calc['current_crop']['drip_savings_pct']}% water savings",
            "Apply for 70% Gujarat Green Revolution Company (GGRC) subsidy",
            f"Explore diversification with {budget_calc['recommended_alternatives'][0]['name']}"
        ]

        return {
            "agent": self.agent_id,
            "agent_name": self.name,
            "agent_name_gu": self.name_gu,
            "response": granite_res["response"],
            "thought_trace": thought_trace,
            "suggested_actions": suggested_actions,
            "model_info": granite_res,
            "crop_budget": budget_calc
        }

crop_agent = CropAdvisoryAgent()
