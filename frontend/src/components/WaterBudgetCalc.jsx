import React, { useState, useEffect } from "react";
import { 
  Sprout, 
  Droplet, 
  TrendingUp, 
  IndianRupee, 
  Sparkles, 
  Layers, 
  ArrowRight, 
  CheckCircle, 
  Percent, 
  Award,
  Zap
} from "lucide-react";
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend 
} from "recharts";
import { TRANSLATIONS } from "../data/translations";

export default function WaterBudgetCalc({
  selectedDistrict,
  cropsList,
  language,
  onConsultAgent
}) {
  const t = TRANSLATIONS[language] || TRANSLATIONS.en;

  const [selectedCrop, setSelectedCrop] = useState("BT Cotton");
  const [landAreaVigha, setLandAreaVigha] = useState(10);
  const [irrigationType, setIrrigationType] = useState("Flood");
  const [budgetData, setBudgetData] = useState(null);
  const [loading, setLoading] = useState(false);

  const calculateBudget = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/crop-advisory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          district_id: selectedDistrict?.id || "rajkot",
          crop_name: selectedCrop,
          land_area_vigha: parseFloat(landAreaVigha) || 10,
          current_irrigation_type: irrigationType
        })
      });
      if (res.ok) {
        const data = await res.json();
        setBudgetData(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    calculateBudget();
  }, [selectedDistrict, selectedCrop, landAreaVigha, irrigationType]);

  const comparisonChartData = budgetData ? [
    {
      name: budgetData.current_crop.name,
      water: budgetData.current_crop.water_applied_flood_m3,
      dripWater: budgetData.current_crop.water_applied_drip_m3,
      revenue: budgetData.current_crop.expected_revenue_inr / 1000
    },
    ...budgetData.recommended_alternatives.map(alt => ({
      name: language === "gu" ? alt.name_gu : alt.name,
      water: alt.water_req_m3,
      dripWater: alt.water_req_m3,
      revenue: alt.expected_revenue_inr / 1000
    }))
  ] : [];

  return (
    <div className="space-y-6">
      {/* Header Info */}
      <div className="bg-slate-900/90 rounded-2xl border border-cyan-800/40 p-6 shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400">
                <Sprout className="w-6 h-6" />
              </span>
              <h2 className="text-xl font-extrabold text-white">
                {language === "gu" ? "પાક જળ બજેટ અને સૂક્ષ્મ સિંચાઈ સલાહકાર" : "Crop Water Budget & Micro-Irrigation Advisor"}
              </h2>
            </div>
            <p className="text-xs text-slate-300 mt-1">
              {language === "gu" 
                ? "પરંપરાગત પિયત સામે ટપક પદ્ધતિની પાણી બચત અને ઓછા પાણીવાળા નફાકારક પાકોનું તુલનાત્મક વિશ્લેષણ." 
                : "Analyze baseline crop water demand, simulate 70% GGRC Drip savings, and explore climate-resilient alternative crop portfolios."}
            </p>
          </div>

          <span className="px-3 py-1 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-800 text-xs font-semibold">
            {language === "gu" ? "જિલ્લો: " : "District: "}
            <strong>{language === "gu" ? selectedDistrict?.name_gu : selectedDistrict?.name}</strong>
          </span>
        </div>

        {/* Input Controls Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6 pt-4 border-t border-slate-800">
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
              {language === "gu" ? "હાલનો પાક:" : "Current Crop:"}
            </label>
            <select
              value={selectedCrop}
              onChange={(e) => setSelectedCrop(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 text-white rounded-xl px-3 py-2 text-xs font-semibold focus:border-cyan-400 focus:outline-none cursor-pointer"
            >
              <option value="BT Cotton">BT Cotton (બીટી કપાસ)</option>
              <option value="Summer Groundnut">Summer Groundnut (ઉનાળુ મગફળી)</option>
              <option value="Sugarcane">Sugarcane (શેરડી)</option>
              <option value="Pearl Millet (Bajra)">Pearl Millet (બાજરી)</option>
              <option value="Sesame (Til)">Sesame (તલ)</option>
              <option value="Cumin (Jeera)">Cumin (જીરું)</option>
              <option value="Castor">Castor (દિવેલા)</option>
              <option value="Dragon Fruit (Kamalam)">Dragon Fruit (કમલમ)</option>
              <option value="Pigeon Pea (Tur/Tuver)">Pigeon Pea (તુવેર)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
              {language === "gu" ? "જમીન ક્ષેત્રફળ (વીઘા):" : "Land Area (Vigha):"}
            </label>
            <div className="flex items-center space-x-2">
              <input
                type="number"
                min="1"
                max="500"
                value={landAreaVigha}
                onChange={(e) => setLandAreaVigha(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 text-white rounded-xl px-3 py-2 text-xs font-semibold focus:border-cyan-400 focus:outline-none"
              />
              <span className="text-xs text-slate-400 whitespace-nowrap">
                ≈ {(landAreaVigha / 6.17).toFixed(2)} Ha ({(landAreaVigha / 1.62).toFixed(1)} Acres)
              </span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
              {language === "gu" ? "હાલની પિયત પદ્ધતિ:" : "Current Irrigation:"}
            </label>
            <select
              value={irrigationType}
              onChange={(e) => setIrrigationType(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 text-white rounded-xl px-3 py-2 text-xs font-semibold focus:border-cyan-400 focus:outline-none cursor-pointer"
            >
              <option value="Flood">Conventional Flood (ધોરિયા પિયત)</option>
              <option value="Sprinkler">Sprinkler (ફુવારા પદ્ધતિ)</option>
            </select>
          </div>
        </div>
      </div>

      {budgetData && (
        <>
          {/* Key Findings Metrics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Water Footprint Card */}
            <div className="bg-slate-900/90 border border-cyan-800/40 p-5 rounded-2xl shadow-xl flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-cyan-400">
                  <span className="text-xs font-bold uppercase tracking-wider">
                    {language === "gu" ? "હાલનો પાણી વપરાશ" : "Current Water Demand"}
                  </span>
                  <Droplet className="w-5 h-5" />
                </div>
                <h3 className="text-2xl font-black text-white mt-2">
                  {budgetData.current_crop.water_applied_flood_m3.toLocaleString()} m³
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Net CWR: {budgetData.current_crop.cwr_net_m3.toLocaleString()} m³ ({budgetData.area_hectares} Ha)
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-800 text-xs text-slate-300">
                <span className="text-cyan-400 font-bold">Flood Efficiency: 45%</span> (High evaporation losses)
              </div>
            </div>

            {/* Drip Conversion Savings Card */}
            <div className="bg-gradient-to-br from-emerald-950/80 to-slate-900 border border-emerald-500/40 p-5 rounded-2xl shadow-xl flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-emerald-400">
                  <span className="text-xs font-bold uppercase tracking-wider">
                    {language === "gu" ? "ટપક પદ્ધતિથી પાણી બચત" : "Drip Irrigation Savings"}
                  </span>
                  <Percent className="w-5 h-5" />
                </div>
                <h3 className="text-2xl font-black text-emerald-300 mt-2">
                  {budgetData.current_crop.water_saved_with_drip_m3.toLocaleString()} m³
                </h3>
                <p className="text-xs text-emerald-200 mt-1">
                  <strong>{budgetData.current_crop.drip_savings_pct}% water saved</strong> with 90% application efficiency
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-emerald-900/60 text-xs text-emerald-300 font-semibold flex items-center space-x-1">
                <CheckCircle className="w-3.5 h-3.5" />
                <span>Saves ~{Math.round(budgetData.current_crop.water_saved_with_drip_m3 / 1000)} tankers of water/season!</span>
              </div>
            </div>

            {/* GGRC Financial Subsidy Card */}
            <div className="bg-gradient-to-br from-amber-950/80 to-slate-900 border border-amber-500/40 p-5 rounded-2xl shadow-xl flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between text-amber-400">
                  <span className="text-xs font-bold uppercase tracking-wider">
                    {language === "gu" ? "GGRC ૭૦% સરકારી સબસિડી" : "GGRC 70% Govt Subsidy"}
                  </span>
                  <Award className="w-5 h-5" />
                </div>
                <h3 className="text-2xl font-black text-amber-300 mt-2">
                  ₹{budgetData.drip_economics.ggrc_subsidy_70pct_inr.toLocaleString()}
                </h3>
                <p className="text-xs text-slate-300 mt-1">
                  Farmer's Share: ₹{budgetData.drip_economics.farmer_payable_inr.toLocaleString()} (Total Capex: ₹{budgetData.drip_economics.total_system_cost_inr.toLocaleString()})
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-amber-900/60 text-xs text-amber-300 font-semibold flex items-center space-x-1">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>Payback in {budgetData.drip_economics.payback_period_seasons} seasons via power & fertilizer savings</span>
              </div>
            </div>
          </div>

          {/* Recommended Resilient Crop Portfolio */}
          <div className="bg-slate-900/90 rounded-2xl border border-cyan-800/40 p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center space-x-2">
                <Sparkles className="w-4 h-4 text-emerald-400" />
                <span>
                  {language === "gu" ? "ઓછા પાણીવાળા પાકોનું તુલનાત્મક વિશ્લેષણ" : "Climate-Resilient Alternative Crop Matrix"}
                </span>
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {budgetData.recommended_alternatives.map((alt, idx) => (
                <div 
                  key={idx}
                  className="bg-slate-950 p-4 rounded-xl border border-slate-800 hover:border-cyan-500/50 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <h4 className="font-extrabold text-white text-sm">
                        {language === "gu" ? alt.name_gu : alt.name}
                      </h4>
                      <span className="text-[10px] bg-emerald-950 text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-500/30">
                        {alt.duration_days} Days
                      </span>
                    </div>

                    <div className="mt-3 space-y-1.5 text-xs">
                      <div className="flex justify-between text-slate-400">
                        <span>Water Demand:</span>
                        <span className="font-bold text-cyan-300">{alt.water_req_m3.toLocaleString()} m³</span>
                      </div>
                      <div className="flex justify-between text-slate-400">
                        <span>Water Saved:</span>
                        <span className="font-bold text-emerald-400">{alt.water_saved_pct}%</span>
                      </div>
                      <div className="flex justify-between text-slate-400">
                        <span>Expected Revenue:</span>
                        <span className="font-bold text-amber-300">₹{alt.expected_revenue_inr.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between text-slate-400">
                        <span>Water Productivity:</span>
                        <span className="font-bold text-purple-300">₹{alt.economic_productivity_inr_m3}/m³</span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => onConsultAgent(`How can I cultivate ${alt.name} in ${selectedDistrict?.name} with drip irrigation?`)}
                    className="mt-4 w-full bg-slate-900 hover:bg-cyan-950 text-cyan-300 border border-cyan-800/40 hover:border-cyan-400 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-center space-x-1 transition-all"
                  >
                    <span>{language === "gu" ? "આ પાકની સલાહ લો" : "Ask Crop Advisor"}</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Comparison Bar Chart */}
          <div className="bg-slate-900/90 rounded-2xl border border-cyan-800/40 p-6 shadow-2xl">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4 flex items-center space-x-2">
              <TrendingUp className="w-4 h-4 text-cyan-400" />
              <span>
                {language === "gu" ? "પાક પ્રમાણે પાણી વપરાશ (m³) વિરુદ્ધ આવક (હજાર ₹)" : "Crop Water Usage (m³) vs Gross Revenue (Thousand ₹)"}
              </span>
            </h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={comparisonChartData} margin={{ top: 10, right: 30, left: 0, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="name" stroke="#94a3b8" tick={{ fontSize: 11 }} />
                  <YAxis yAxisId="left" orientation="left" stroke="#0ea5e9" tick={{ fontSize: 11 }} />
                  <YAxis yAxisId="right" orientation="right" stroke="#10b981" tick={{ fontSize: 11 }} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: "#0f172a", borderColor: "#0284c7", borderRadius: "8px", color: "#fff", fontSize: "12px" }} 
                  />
                  <Legend verticalAlign="top" wrapperStyle={{ fontSize: "12px", paddingBottom: "10px" }} />
                  <Bar yAxisId="left" dataKey="water" name={language === "gu" ? "પાણી જરૂરિયાત (m³)" : "Water Need (m³)"} fill="#0ea5e9" radius={[4, 4, 0, 0]} />
                  <Bar yAxisId="right" dataKey="revenue" name={language === "gu" ? "અપેક્ષિત આવક (હજાર ₹)" : "Gross Revenue (k ₹)"} fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
