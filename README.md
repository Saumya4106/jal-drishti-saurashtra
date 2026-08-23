# Jal-Drishti Saurashtra (જલ દ્રષ્ટિ સૌરાષ્ટ્ર)
### Challenge 10: Intelligent Drought & Groundwater Depletion Advisor for Saurashtra
**Domain:** Drought & Water Management  
**Tech Stack:** IBM Bob + IBM Granite LLM + IBM Cloud + Python FastAPI + React & Tailwind CSS + Leaflet GIS

---

## 🌊 Overview
Saurashtra region experiences recurring drought conditions, basaltic hard-rock aquifer stress, and severe groundwater depletion due to over-extraction for cash crops like BT Cotton and Groundnut. Along the coastal belts (Dwarka, Porbandar, Junagadh, Bhavnagar), salinity ingress compounds the water crisis.

**Jal-Drishti Saurashtra** is an Agentic AI solution that assesses groundwater depletion trends, calculates water-efficient cropping economics, simulates community-level recharge interventions, issues early drought alerts, and generates village-level Jal Budgets (Water Balance Sheets).

---

## 🤖 The 5 Collaborative AI Agents

1. **Groundwater Depletion Monitoring Agent (`GroundwaterAgent`)**
   - Tracks seasonal water table depth (Pre-monsoon vs Post-monsoon in mbgl) across 11 Saurashtra districts.
   - Calculates 10-year annual depletion velocity ($m$/year) and Stage of Groundwater Extraction (SOC %).
   - Evaluates coastal salinity ingress ($EC/TDS$) and basalt storage vulnerability.

2. **Water-Efficient Crop Advisory Agent (`CropAdvisoryAgent`)**
   - Computes baseline Crop Water Requirement (CWR in $m^3$/ha).
   - Simulates **Drip Irrigation conversion** (saving 40–60% water) with 70% GGRC DBT subsidy calculations.
   - Recommends climate-resilient alternative crops (*Pearl Millet/Bajra, Sesame/Til, Cumin/Jeera, Dragon Fruit, Castor, Pigeon Pea*) with economic water productivity (INR/$m^3$).

3. **Recharge Structure Planning Agent (`RechargePlanningAgent`)**
   - Tailors recharge structures (*Check Dams, Khet Talavadi Farm Ponds, 3-Stage Inverted Well Filters, Subsurface Dykes*) to Saurashtra's fractured basalt topography.
   - Projects 5-year groundwater recovery trajectories and links to *Sujalam Sufalam Jal Abhiyan* & *PMKSY* subsidies.

4. **Drought Early Warning Agent (`DroughtWarningAgent`)**
   - Computes Standardized Precipitation Index (SPI-3) and multi-factor vulnerability scores.
   - Triggers 4-tier risk classifications (*Normal, Watch, Alert, Emergency*) with Gram Panchayat contingency action protocols.

5. **Community Water Dashboard & Orchestrator Agent (`OrchestratorAgent`)**
   - Synthesizes insights across all agents into a unified village-level **Jal Budget** (Inflow vs Draft = Net Balance).
   - Provides bilingual conversational assistance in **English & Gujarati (ગુજરાતી)** with step-by-step reasoning traces and voice speech synthesis.
   - Generates downloadable certified **"Saurashtra Jal-Arogya Patrika"** reports.

---

## 🚀 Quick Start Guide

### Prerequisites
- Python 3.10+
- Node.js 18+ and npm

### 1. Start the FastAPI Backend
```bash
# In the project root:
python run_backend.py
```
*Backend runs on `http://127.0.0.1:8000` (Swagger docs at `/docs`)*

### 2. Start the Vite React Frontend
```bash
cd frontend
npm run dev
```
*Frontend runs on `http://localhost:5173`*

### 3. Run Backend Verification Tests
```bash
python backend/tests/test_backend.py
```

---

## 🏛️ IBM watsonx & IBM Granite LLM Integration
Jal-Drishti supports both live IBM watsonx.ai Granite models (`ibm/granite-3-8b-instruct`, `ibm/granite-13b-chat-v2`, `ibm/granite-20b-code-instruct`) and an integrated deterministic local hydrogeological reasoning engine for zero-friction offline execution.

To connect live IBM Cloud credentials:
1. Click the **"IBM Granite 3.0"** button in the dashboard navigation bar.
2. Enter your `IBM Cloud API Key` and `watsonx Project ID`.
3. Click **"Save & Verify"** to authenticate IAM tokens.
