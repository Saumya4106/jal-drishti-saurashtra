"""
Recharge Structure Planning Agent
Specialized in hydro-geological site suitability, check dams, farm ponds (Khet Talavadi),
borewell recharge shafts, and salinity control sub-surface dykes across Saurashtra.
"""

from typing import Dict, Any, List
from app.services.saurashtra_data import DISTRICTS_DATA, RECHARGE_STRUCTURES_GUIDE
from app.services.hydrology_calc import simulate_recharge_impact
from app.services.watsonx_client import granite_client

class RechargePlanningAgent:
    name = "Recharge Structure Planning Agent"
    name_gu = "જળ રિચાર્જ માળખા આયોજન એજન્ટ"
    agent_id = "recharge"

    async def process_query(
        self,
        query: str,
        district_id: str = "rajkot",
        check_dams: int = 1,
        farm_ponds: int = 2,
        recharge_wells: int = 2,
        subsurface_dykes: int = 0,
        language: str = "en"
    ) -> Dict[str, Any]:
        district = DISTRICTS_DATA.get(district_id.lower(), DISTRICTS_DATA["rajkot"])
        sim_res = simulate_recharge_impact(
            district_id=district_id,
            check_dams_added=check_dams,
            farm_ponds_added=farm_ponds,
            recharge_wells_added=recharge_wells,
            subsurface_dykes_added=subsurface_dykes,
            years_horizon=5
        )

        thought_trace = [
            f"Assessing lithological suitability for recharge interventions in {district['name']}",
            f"Aquifer Matrix: {district['aquifer_type']} | Recharge Score: {district['recharge_potential_score']}/100",
            f"Annual Water Harvested: {sim_res['annual_added_recharge_m3']:,} m³ across specified structures",
            f"Financial Analysis: Total Capex ₹{sim_res['financials']['total_capex_inr']:,} | Govt Subsidy (Sujalam Sufalam/PMKSY): ₹{sim_res['financials']['govt_subsidy_inr']:,}",
            f"5-Year Groundwater Recovery: +{sim_res['five_year_trajectory'][-1]['water_table_gain_m']} meters relative to baseline",
            "Synthesizing civil and hydrogeological roadmap via IBM Granite 3.0"
        ]

        system_instruction = (
            "You are the specialized Recharge Structure Planning Agent for Saurashtra, Gujarat. "
            "Guide village panchayats and farmers on selecting, sizing, and building Check Dams, Khet Talavadi (Farm Ponds), "
            "Recharge Borewells with 3-stage filtration, and Sub-surface Dykes. Highlight Sujalam Sufalam Jal Abhiyan schemes."
        )

        prompt = (
            f"District: {district['name']} ({district['name_gu']})\n"
            f"Lithology: {district['aquifer_type']}\n"
            f"Recharge Structures Planned: Check Dams: {check_dams}, Farm Ponds: {farm_ponds}, Recharge Wells: {recharge_wells}, Subsurface Dykes: {subsurface_dykes}\n"
            f"Annual Volume Added: {sim_res['annual_added_recharge_m3']:,} m³\n"
            f"Projected 5-Year Water Table Gain: {sim_res['five_year_trajectory'][-1]['water_table_gain_m']} meters\n"
            f"Capex: ₹{sim_res['financials']['total_capex_inr']:,} (Govt Subsidy: ₹{sim_res['financials']['govt_subsidy_inr']:,})\n"
            f"User Query: {query}\n"
            f"Language: {'Gujarati (ગુજરાતી)' if language == 'gu' else 'English'}\n"
            "Provide technical civil engineering recommendations, maintenance tips (de-silting), and state scheme linkage."
        )

        granite_res = await granite_client.generate_granite_response(
            prompt=prompt,
            system_instruction=system_instruction
        )

        suggested_actions = [
            f"Initiate check dam site survey on fractured basalt streams in {district['name']}",
            "Install 3-stage gravel-sand silt filter on farm borewells",
            "Submit village application under Sujalam Sufalam Jal Abhiyan"
        ]

        return {
            "agent": self.agent_id,
            "agent_name": self.name,
            "agent_name_gu": self.name_gu,
            "response": granite_res["response"],
            "thought_trace": thought_trace,
            "suggested_actions": suggested_actions,
            "model_info": granite_res,
            "simulation": sim_res
        }

recharge_agent = RechargePlanningAgent()
