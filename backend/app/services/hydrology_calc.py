"""
Hydrological and Agrometeorological Calculation Engine
Includes SPI, Crop Water Requirements, Stage of Extraction (SOC),
Recharge Yield, Salinity Encroachment, and Village Water Balance models.
"""

import math
from typing import Dict, Any, List
from app.services.saurashtra_data import DISTRICTS_DATA, CROPS_DATABASE, RECHARGE_STRUCTURES_GUIDE

def calculate_spi(observed_rainfall_mm: float, normal_rainfall_mm: float, period_months: int = 3) -> Dict[str, Any]:
    """
    Standardized Precipitation Index (SPI) approximation.
    SPI values:
      > +2.0: Extremely Wet
      +1.5 to +1.99: Very Wet
      +1.0 to +1.49: Moderately Wet
      -0.99 to +0.99: Near Normal
      -1.0 to -1.49: Moderately Dry (Watch)
      -1.5 to -1.99: Severely Dry (Alert)
      <= -2.0: Extremely Dry (Emergency)
    """
    if normal_rainfall_mm <= 0:
        normal_rainfall_mm = 600.0
    
    # Normalized deficit
    diff = observed_rainfall_mm - normal_rainfall_mm
    std_dev = normal_rainfall_mm * 0.28 # Empirical coefficient for Saurashtra semi-arid climate
    
    spi_value = round(diff / std_dev, 2)
    
    if spi_value >= 2.0:
        category = "Extremely Wet"
        alert_level = "Normal"
        category_gu = "અતિ ભારે વરસાદ"
    elif spi_value >= 1.5:
        category = "Very Wet"
        alert_level = "Normal"
        category_gu = "ખૂબ સારો વરસાદ"
    elif spi_value >= 1.0:
        category = "Moderately Wet"
        alert_level = "Normal"
        category_gu = "મધ્યમ સારો વરસાદ"
    elif spi_value >= -0.99:
        category = "Near Normal"
        alert_level = "Normal"
        category_gu = "સામાન્ય વરસાદ"
    elif spi_value >= -1.49:
        category = "Moderate Drought (Watch)"
        alert_level = "Watch"
        category_gu = "મધ્યમ દુષ્કાળ (સાવચેતી)"
    elif spi_value >= -1.99:
        category = "Severe Drought (Alert)"
        alert_level = "Alert"
        category_gu = "તીવ્ર દુષ્કાળ (ચેતવણી)"
    else:
        category = "Extreme Drought (Emergency)"
        alert_level = "Emergency"
        category_gu = "અત્યંત ગંભીર દુષ્કાળ (કટોકટી)"
        
    return {
        "spi": spi_value,
        "category": category,
        "category_gu": category_gu,
        "alert_level": alert_level,
        "observed_mm": observed_rainfall_mm,
        "normal_mm": normal_rainfall_mm,
        "deficit_pct": round(((observed_rainfall_mm - normal_rainfall_mm) / normal_rainfall_mm) * 100, 1)
    }

def calculate_crop_water_budget(
    district_id: str,
    current_crop_name: str,
    land_area_vigha: float,
    current_irrigation_type: str = "Flood"
) -> Dict[str, Any]:
    """
    Computes baseline water consumption vs drip savings and suggests 3 climate-resilient alternatives.
    1 Hectare = 6.17 Saurashtra Vigha (approx 1.62 Vigha = 1 Acre)
    """
    area_hectares = land_area_vigha / 6.17
    
    district = DISTRICTS_DATA.get(district_id.lower(), DISTRICTS_DATA["rajkot"])
    current_crop = CROPS_DATABASE.get(current_crop_name, CROPS_DATABASE["BT Cotton"])
    
    # Baseline water requirement
    baseline_cwr_m3 = current_crop["water_req_m3_per_ha"] * area_hectares
    
    # Irrigation efficiency multiplier
    # Flood = 45% efficiency (needs 1/0.45 = 2.22x applied water)
    # Drip = 90% efficiency (needs 1/0.90 = 1.11x applied water)
    flood_water_applied_m3 = baseline_cwr_m3 / 0.45
    drip_water_applied_m3 = baseline_cwr_m3 / 0.90
    drip_water_saved_m3 = flood_water_applied_m3 - drip_water_applied_m3
    drip_savings_pct = round((drip_water_saved_m3 / flood_water_applied_m3) * 100, 1)
    
    # GGRC Subsidies: ~50-70% for small & marginal farmers in Saurashtra
    drip_capital_cost_inr = round(area_hectares * 72000, 0)
    ggrc_subsidy_inr = round(drip_capital_cost_inr * 0.70, 0)
    farmer_share_inr = drip_capital_cost_inr - ggrc_subsidy_inr
    
    # Baseline revenue
    baseline_revenue_inr = round(current_crop["avg_yield_qtl_ha"] * current_crop["market_price_inr_qtl"] * area_hectares, 0)
    
    # Generate alternatives
    alternatives = []
    for alt_name, alt_info in CROPS_DATABASE.items():
        if alt_name == current_crop_name:
            continue
        alt_cwr_m3 = alt_info["water_req_m3_per_ha"] * area_hectares
        alt_drip_applied_m3 = alt_cwr_m3 / 0.90
        water_saved_vs_baseline_m3 = flood_water_applied_m3 - alt_drip_applied_m3
        water_saved_pct = round((water_saved_vs_baseline_m3 / flood_water_applied_m3) * 100, 1)
        alt_revenue_inr = round(alt_info["avg_yield_qtl_ha"] * alt_info["market_price_inr_qtl"] * area_hectares, 0)
        revenue_diff_inr = alt_revenue_inr - baseline_revenue_inr
        
        alternatives.append({
            "name": alt_name,
            "name_gu": alt_info["name_gu"],
            "water_req_m3": round(alt_drip_applied_m3, 0),
            "water_saved_m3": round(water_saved_vs_baseline_m3, 0),
            "water_saved_pct": water_saved_pct,
            "duration_days": alt_info["duration_days"],
            "expected_revenue_inr": alt_revenue_inr,
            "revenue_difference_inr": revenue_diff_inr,
            "drought_tolerance": alt_info["drought_tolerance"],
            "economic_productivity_inr_m3": alt_info["economic_water_productivity_inr_m3"]
        })
        
    # Sort alternatives by economic water productivity
    alternatives.sort(key=lambda x: x["economic_productivity_inr_m3"], reverse=True)
    
    return {
        "district": district["name"],
        "district_gu": district["name_gu"],
        "area_vigha": land_area_vigha,
        "area_hectares": round(area_hectares, 2),
        "current_crop": {
            "name": current_crop["name"],
            "name_gu": current_crop["name_gu"],
            "cwr_net_m3": round(baseline_cwr_m3, 0),
            "water_applied_flood_m3": round(flood_water_applied_m3, 0),
            "water_applied_drip_m3": round(drip_water_applied_m3, 0),
            "water_saved_with_drip_m3": round(drip_water_saved_m3, 0),
            "drip_savings_pct": drip_savings_pct,
            "expected_revenue_inr": baseline_revenue_inr
        },
        "drip_economics": {
            "total_system_cost_inr": drip_capital_cost_inr,
            "ggrc_subsidy_70pct_inr": ggrc_subsidy_inr,
            "farmer_payable_inr": farmer_share_inr,
            "payback_period_seasons": 1.2
        },
        "recommended_alternatives": alternatives[:4]
    }

def simulate_recharge_impact(
    district_id: str,
    check_dams_added: int = 0,
    farm_ponds_added: int = 0,
    recharge_wells_added: int = 0,
    subsurface_dykes_added: int = 0,
    years_horizon: int = 5
) -> Dict[str, Any]:
    """
    Projects cumulative water table replenishment ($m$) and annual recharge volume ($m^3$)
    over a 5-year simulation horizon based on Saurashtra basalt / limestone infiltration coefficients.
    """
    district = DISTRICTS_DATA.get(district_id.lower(), DISTRICTS_DATA["rajkot"])
    
    cd_info = RECHARGE_STRUCTURES_GUIDE["check_dam"]
    fp_info = RECHARGE_STRUCTURES_GUIDE["khet_talavadi"]
    rw_info = RECHARGE_STRUCTURES_GUIDE["recharge_borewell"]
    sd_info = RECHARGE_STRUCTURES_GUIDE["subsurface_dyke"]
    
    annual_added_recharge_m3 = (
        (check_dams_added * cd_info["annual_recharge_m3"]) +
        (farm_ponds_added * fp_info["annual_recharge_m3"]) +
        (recharge_wells_added * rw_info["annual_recharge_m3"]) +
        (subsurface_dykes_added * sd_info["annual_recharge_m3"])
    )
    
    total_cost_inr = (
        (check_dams_added * cd_info["avg_cost_inr"]) +
        (farm_ponds_added * fp_info["avg_cost_inr"]) +
        (recharge_wells_added * rw_info["avg_cost_inr"]) +
        (subsurface_dykes_added * sd_info["avg_cost_inr"])
    )
    
    # Government subsidies available (Sujalam Sufalam, PMKSY, MGNREGA)
    subsidy_amount_inr = (
        (check_dams_added * cd_info["avg_cost_inr"] * 0.75) +
        (farm_ponds_added * 35000) +
        (recharge_wells_added * 20000) +
        (subsurface_dykes_added * sd_info["avg_cost_inr"] * 0.85)
    )
    community_cost_inr = total_cost_inr - subsidy_amount_inr
    
    # Calculate 5-year trajectory
    initial_depth = district["water_table_depth_mbgl_current"]
    natural_depletion_rate = abs(district["ten_year_trend_rate_m_per_year"])
    
    # Recharging 35,000 m3 raises water table in 1 sq km hard rock aquifer by ~0.8m
    # (Specific yield Sy for Saurashtra Deccan Basalt ~ 0.035)
    annual_rise_m = round(annual_added_recharge_m3 / (1000000 * 0.035), 2) if annual_added_recharge_m3 > 0 else 0
    
    yearly_projection = []
    curr_without = initial_depth
    curr_with = initial_depth
    
    for yr in range(1, years_horizon + 1):
        curr_without += natural_depletion_rate
        # With interventions: natural depletion is countered by artificial recharge
        net_change = natural_depletion_rate - annual_rise_m
        curr_with = max(5.0, curr_with + net_change)
        
        yearly_projection.append({
            "year": f"Year {yr}",
            "year_number": yr,
            "depth_without_intervention_mbgl": round(curr_without, 2),
            "depth_with_intervention_mbgl": round(curr_with, 2),
            "water_table_gain_m": round(curr_without - curr_with, 2),
            "cumulative_recharged_m3": round(annual_added_recharge_m3 * yr, 0)
        })
        
    return {
        "district": district["name"],
        "district_gu": district["name_gu"],
        "structures_summary": {
            "check_dams": check_dams_added,
            "farm_ponds": farm_ponds_added,
            "recharge_wells": recharge_wells_added,
            "subsurface_dykes": subsurface_dykes_added
        },
        "annual_added_recharge_m3": annual_added_recharge_m3,
        "financials": {
            "total_capex_inr": total_cost_inr,
            "govt_subsidy_inr": round(subsidy_amount_inr, 0),
            "community_share_inr": round(community_cost_inr, 0)
        },
        "five_year_trajectory": yearly_projection,
        "salinity_mitigation_score": 85 if (subsurface_dykes_added > 0 and district["salinity_ec_ds_m"] > 3.0) else 65
    }

def calculate_village_water_balance(
    district_id: str,
    population: int = 3500,
    cultivated_land_ha: float = 450.0,
    livestock_count: int = 1200
) -> Dict[str, Any]:
    """
    Computes village-level Jal Budget (Water Balance Sheet in cubic meters/annum):
    Inflow (Rainfall Runoff + Recharge) vs Outflow (Crop Evapotranspiration + Domestic + Livestock).
    """
    district = DISTRICTS_DATA.get(district_id.lower(), DISTRICTS_DATA["rajkot"])
    
    annual_rainfall_m = district["current_year_rainfall_mm"] / 1000.0
    village_area_ha = cultivated_land_ha * 1.3 # Total village geographic area
    village_area_m2 = village_area_ha * 10000
    
    # Inflow: Total rainfall precipitation on village geographical area
    total_precipitation_m3 = village_area_m2 * annual_rainfall_m
    
    # Basalt hard rock natural infiltration is only ~8-12%
    natural_infiltration_m3 = total_precipitation_m3 * 0.10
    surface_runoff_harvested_m3 = (district["total_check_dams"] / 20) * 15000 # Village proportional structures
    total_available_groundwater_recharge_m3 = natural_infiltration_m3 + surface_runoff_harvested_m3
    
    # Outflow:
    # 1. Domestic demand: 80 LPCD * 365
    domestic_demand_m3 = (population * 80 * 365) / 1000.0
    # 2. Livestock demand: 45 liters/day/animal * 365
    livestock_demand_m3 = (livestock_count * 45 * 365) / 1000.0
    # 3. Agriculture irrigation extraction (avg 5500 m3/ha)
    agri_demand_m3 = cultivated_land_ha * 5500.0
    
    total_water_demand_m3 = domestic_demand_m3 + livestock_demand_m3 + agri_demand_m3
    net_deficit_m3 = total_water_demand_m3 - total_available_groundwater_recharge_m3
    stage_of_extraction_pct = round((total_water_demand_m3 / total_available_groundwater_recharge_m3) * 100, 1)
    
    # Recommended corrective actions
    deficit_status = "Severe Deficit" if net_deficit_m3 > 0 else "Surplus / Balanced"
    
    return {
        "district": district["name"],
        "village_parameters": {
            "population": population,
            "cultivated_ha": cultivated_land_ha,
            "livestock": livestock_count
        },
        "inflow": {
            "total_precipitation_m3": round(total_precipitation_m3, 0),
            "natural_aquifer_recharge_m3": round(natural_infiltration_m3, 0),
            "check_dam_harvested_m3": round(surface_runoff_harvested_m3, 0),
            "total_effective_recharge_m3": round(total_available_groundwater_recharge_m3, 0)
        },
        "outflow": {
            "domestic_m3": round(domestic_demand_m3, 0),
            "livestock_m3": round(livestock_demand_m3, 0),
            "agriculture_irrigation_m3": round(agri_demand_m3, 0),
            "total_draft_m3": round(total_water_demand_m3, 0)
        },
        "net_balance_sheet": {
            "net_deficit_m3": round(net_deficit_m3, 0),
            "stage_of_groundwater_extraction_soc_pct": stage_of_extraction_pct,
            "status": deficit_status
        },
        "mitigation_target": {
            "drip_conversion_ha_required": round((net_deficit_m3 * 0.40) / 2500, 1),
            "check_dams_needed": max(1, math.ceil(net_deficit_m3 * 0.35 / 25000)),
            "farm_ponds_needed": max(2, math.ceil(net_deficit_m3 * 0.25 / 4500))
        }
    }
