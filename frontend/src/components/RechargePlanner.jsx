import React, { useState, useEffect } from "react";
import { 
  Hammer, 
  Droplet, 
  TrendingUp, 
  ShieldCheck, 
  Award, 
  Info, 
  CheckCircle2, 
  Plus, 
  Minus,
  Sparkles,
  ArrowRight
} from "lucide-react";
import { 
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend 
} from "recharts";
import { TRANSLATIONS } from "../data/translations";

export default function RechargePlanner({
  selectedDistrict,
  language,
  onConsultAgent
}) {
  const t = TRANSLATIONS[language] || TRANSLATIONS.en;

  const [checkDams, setCheckDams] = useState(2);
  const [farmPonds, setFarmPonds] = useState(5);
  const [rechargeWells, setRechargeWells] = useState(6);
  const [subsurfaceDykes, setSubsurfaceDykes] = useState(selectedDistrict?.salinity_ec_ds_m > 3.0 ? 1 : 0);
  const [simResult, setSimResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const runSimulation = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/recharge-simulation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          district_id: selectedDistrict?.id || "rajkot",
          check_dams: parseInt(checkDams) || 0,
          farm_ponds: parseInt(farmPonds) || 0,
          recharge_wells: parseInt(rechargeWells) || 0,
          subsurface_dykes: parseInt(subsurfaceDykes) || 0,
          years_horizon: 5
        })
      });
      if (res.ok) {
        const data = await res.json();
        setSimResult(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runSimulation();
  }, [selectedDistrict, checkDams, farmPonds, rechargeWells, subsurfaceDykes]);

  const trajectoryChartData = simResult ? simResult.five_year_trajectory.map(item => ({
    name: item.year,
    without: item.depth_without_intervention_mbgl,
    withIntervention: item.depth_with_intervention_mbgl,
    gain: item.water_table_gain_m
  })) : [];

  return (
    <div className="space-y-6">
      {/* Header & Controls Panel */}
      <div className="bg-slate-900/90 rounded-2xl border border-cyan-800/40 p-6 shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="p-2 rounded-xl bg-amber-500/20 text-amber-400">
                <Hammer className="w-6 h-6" />
              </span>
              <h2 className="text-xl font-extrabold text-white">
                {language === "gu" ? "સમુદાય જળ રિચાર્જ માળખા સિમ્યુલેટર" : "Community Groundwater Recharge Simulator"}
              </h2>
            </div>
            <p className="text-xs text-slate-300 mt-1">
              {language === "gu"
                ? "ચેકડેમ, ખેત તલાવડી અને કૂવા રિચાર્જ ફિલ્ટર દ્વારા ૫ વર્ષીય ભૂગર્ભજળ સુધારણા અને સરકારી સબસિડીનું વિશ્લેષણ."
                : "Simulate community recharge civil structures, calculate 5-year water table recovery curves, and link to Sujalam Sufalam subsidies."}
            </p>
          </div>

          <span className="px-3 py-1 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-800 text-xs font-semibold">
            Lithology: <strong>{selectedDistrict?.aquifer_type || "Deccan Basalt"}</strong>
          </span>
        </div>

        {/* Structure Count Adjusters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6 pt-4 border-t border-slate-800">
          {/* Check Dams */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs font-bold text-white uppercase">{t.check_dams}</span>
              <span className="text-xs text-cyan-400 font-bold">25,000 m³/yr</span>
            </div>
            <div className="flex items-center justify-between bg-slate-900 rounded-lg p-1 border border-slate-700">
              <button
                onClick={() => setCheckDams(Math.max(0, checkDams - 1))}
                className="p-1.5 rounded bg-slate-800 text-slate-300 hover:text-white"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="text-sm font-extrabold text-white">{checkDams}</span>
              <button
                onClick={() => setCheckDams(checkDams + 1)}
                className="p-1.5 rounded bg-slate-800 text-slate-300 hover:text-white"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Farm Ponds */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs font-bold text-white uppercase">{t.farm_ponds}</span>
              <span className="text-xs text-emerald-400 font-bold">4,500 m³/yr</span>
            </div>
            <div className="flex items-center justify-between bg-slate-900 rounded-lg p-1 border border-slate-700">
              <button
                onClick={() => setFarmPonds(Math.max(0, farmPonds - 1))}
                className="p-1.5 rounded bg-slate-800 text-slate-300 hover:text-white"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="text-sm font-extrabold text-white">{farmPonds}</span>
              <button
                onClick={() => setFarmPonds(farmPonds + 1)}
                className="p-1.5 rounded bg-slate-800 text-slate-300 hover:text-white"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Recharge Wells */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs font-bold text-white uppercase">{t.recharge_wells}</span>
              <span className="text-xs text-amber-400 font-bold">3,200 m³/yr</span>
            </div>
            <div className="flex items-center justify-between bg-slate-900 rounded-lg p-1 border border-slate-700">
              <button
                onClick={() => setRechargeWells(Math.max(0, rechargeWells - 1))}
                className="p-1.5 rounded bg-slate-800 text-slate-300 hover:text-white"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="text-sm font-extrabold text-white">{rechargeWells}</span>
              <button
                onClick={() => setRechargeWells(rechargeWells + 1)}
                className="p-1.5 rounded bg-slate-800 text-slate-300 hover:text-white"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Subsurface Dykes */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs font-bold text-white uppercase">{t.subsurface_dykes}</span>
              <span className="text-xs text-purple-400 font-bold">40,000 m³/yr</span>
            </div>
            <div className="flex items-center justify-between bg-slate-900 rounded-lg p-1 border border-slate-700">
              <button
                onClick={() => setSubsurfaceDykes(Math.max(0, subsurfaceDykes - 1))}
                className="p-1.5 rounded bg-slate-800 text-slate-300 hover:text-white"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="text-sm font-extrabold text-white">{subsurfaceDykes}</span>
              <button
                onClick={() => setSubsurfaceDykes(subsurfaceDykes + 1)}
                className="p-1.5 rounded bg-slate-800 text-slate-300 hover:text-white"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {simResult && (
        <>
          {/* Key Simulation Outputs */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-slate-900/90 border border-cyan-800/40 p-5 rounded-2xl shadow-xl flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider">
                  {language === "gu" ? "વાર્ષિક નવું જળ સંગ્રહ" : "Annual Recharge Volume"}
                </span>
                <h3 className="text-2xl font-black text-white mt-2">
                  {simResult.annual_added_recharge_m3.toLocaleString()} m³/year
                </h3>
                <p className="text-xs text-slate-300 mt-1">
                  Injected into {selectedDistrict?.name} aquifer system
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-800 text-xs text-cyan-300 font-semibold">
                Equivalent to ~{Math.round(simResult.annual_added_recharge_m3 / 10)} household water tankers!
              </div>
            </div>

            <div className="bg-slate-900/90 border border-emerald-500/40 p-5 rounded-2xl shadow-xl flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                  {language === "gu" ? "૫ વર્ષમાં તળ સુધારણા (રીકવરી)" : "5-Year Water Table Gain"}
                </span>
                <h3 className="text-2xl font-black text-emerald-300 mt-2">
                  +{simResult.five_year_trajectory[4]?.water_table_gain_m} Meters
                </h3>
                <p className="text-xs text-slate-300 mt-1">
                  Counteracting natural depletion of {Math.abs(selectedDistrict?.ten_year_trend_rate_m_per_year)} m/year
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-800 text-xs text-emerald-300 font-semibold flex items-center space-x-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Prevents borewells from drying in summer</span>
              </div>
            </div>

            <div className="bg-slate-900/90 border border-amber-500/40 p-5 rounded-2xl shadow-xl flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                  {language === "gu" ? "સરકારી સહાય અને બજેટ" : "Govt Subsidies & Capex"}
                </span>
                <h3 className="text-2xl font-black text-amber-300 mt-2">
                  ₹{simResult.financials.govt_subsidy_inr.toLocaleString()}
                </h3>
                <p className="text-xs text-slate-300 mt-1">
                  Community Share: ₹{simResult.financials.community_share_inr.toLocaleString()} (Total: ₹{simResult.financials.total_capex_inr.toLocaleString()})
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-800 text-xs text-amber-300 font-semibold">
                Sujalam Sufalam & PMKSY DBT Linked
              </div>
            </div>
          </div>

          {/* 5-Year Trajectory Chart */}
          <div className="bg-slate-900/90 rounded-2xl border border-cyan-800/40 p-6 shadow-2xl">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4 flex items-center space-x-2">
              <TrendingUp className="w-4 h-4 text-cyan-400" />
              <span>
                {language === "gu" ? "૫ વર્ષીય ભૂગર્ભજળ સપાટી પ્રોજેક્શન (હસ્તક્ષેપ સાથે વિરુદ્ધ વગર - mbgl)" : "5-Year Water Table Depth Trajectory (With vs Without Recharge Interventions - mbgl)"}
              </span>
            </h3>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trajectoryChartData} margin={{ top: 10, right: 30, left: 0, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="name" stroke="#94a3b8" tick={{ fontSize: 11 }} />
                  <YAxis stroke="#94a3b8" tick={{ fontSize: 11 }} domain={['dataMin - 2', 'dataMax + 2']} reversed={true} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: "#0f172a", borderColor: "#0284c7", borderRadius: "8px", color: "#fff", fontSize: "12px" }} 
                  />
                  <Legend verticalAlign="top" wrapperStyle={{ fontSize: "12px", paddingBottom: "10px" }} />
                  <Line type="monotone" dataKey="without" name={language === "gu" ? "રિચાર્જ વગર (Depletion)" : "Without Interventions (Depletion)"} stroke="#ef4444" strokeWidth={3} strokeDasharray="5 5" />
                  <Line type="monotone" dataKey="withIntervention" name={language === "gu" ? "રિચાર્જ સાથે (Replenished)" : "With Interventions (Replenished)"} stroke="#10b981" strokeWidth={3} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <p className="text-[11px] text-slate-400 mt-2 text-center">
              * Note: Y-axis is inverted (lower mbgl value indicates shallower, healthier water table closer to surface).
            </p>
          </div>

          {/* Technical Implementation Blueprints */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-slate-900/90 rounded-2xl border border-cyan-800/40 p-5 shadow-xl">
              <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-3 flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-cyan-400" />
                <span>{language === "gu" ? "૩-સ્તરીય કૂવા રિચાર્જ ફિલ્ટર બ્લૂપ્રિન્ટ" : "3-Stage Inverted Well Filter Blueprint"}</span>
              </h4>
              <div className="space-y-2 text-xs text-slate-300">
                <p>• <strong>Layer 1 (Bottom):</strong> 40mm coarse gravel and pebbles (0.5m depth) for primary physical filtration.</p>
                <p>• <strong>Layer 2 (Middle):</strong> 20mm washed aggregate & clean activated charcoal for organic/turbidity trapping.</p>
                <p>• <strong>Layer 3 (Top):</strong> Coarse silica sand (0.3m depth) covered with geotextile mesh for easy annual de-silting.</p>
              </div>
            </div>

            <div className="bg-slate-900/90 rounded-2xl border border-cyan-800/40 p-5 shadow-xl">
              <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-3 flex items-center space-x-2">
                <ShieldCheck className="w-4 h-4 text-purple-400" />
                <span>{language === "gu" ? "દરિયાકાંઠા ક્ષાર નિવારણ (Subsurface Dyke)" : "Coastal Salinity Ingress Barrier"}</span>
              </h4>
              <div className="space-y-2 text-xs text-slate-300">
                <p>• <strong>Impermeable Cutoff:</strong> Construct an underground clay/HDPE membrane wall across coastal alluvium.</p>
                <p>• <strong>Freshwater Cushion:</strong> Forces fresh monsoon runoff to accumulate upstream, maintaining positive hydraulic head against seawater intrusion.</p>
                <p>• <strong>Target Districts:</strong> Crucial for Devbhumi Dwarka, Porbandar, Bhavnagar, and Gir Somnath.</p>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
