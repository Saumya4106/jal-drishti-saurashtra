import React, { useState, useEffect } from "react";
import { 
  Scale, 
  Droplet, 
  TrendingDown, 
  Users, 
  Tractor, 
  HeartHandshake, 
  CheckCircle, 
  AlertCircle,
  Sparkles,
  ArrowRight
} from "lucide-react";
import { 
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid 
} from "recharts";
import { TRANSLATIONS } from "../data/translations";

export default function VillageWaterBalance({
  selectedDistrict,
  language,
  onConsultAgent
}) {
  const t = TRANSLATIONS[language] || TRANSLATIONS.en;

  const [population, setPopulation] = useState(3500);
  const [cultivatedHa, setCultivatedHa] = useState(450);
  const [livestock, setLivestock] = useState(1200);
  const [balanceData, setBalanceData] = useState(null);
  const [loading, setLoading] = useState(false);

  const calculateBalance = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/village-water-balance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          district_id: selectedDistrict?.id || "rajkot",
          population: parseInt(population) || 3500,
          cultivated_land_ha: parseFloat(cultivatedHa) || 450,
          livestock_count: parseInt(livestock) || 1200
        })
      });
      if (res.ok) {
        const data = await res.json();
        setBalanceData(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    calculateBalance();
  }, [selectedDistrict, population, cultivatedHa, livestock]);

  const inflowOutflowBarData = balanceData ? [
    {
      name: language === "gu" ? "કુલ રિચાર્જ (Inflow)" : "Total Inflow (Recharge)",
      volume: balanceData.inflow.total_effective_recharge_m3,
      fill: "#0ea5e9"
    },
    {
      name: language === "gu" ? "કુલ ઉપાડ (Outflow)" : "Total Outflow (Draft)",
      volume: balanceData.outflow.total_draft_m3,
      fill: "#ef4444"
    }
  ] : [];

  const demandPieData = balanceData ? [
    { name: language === "gu" ? "ખેતી પિયત (Agri)" : "Agriculture Irrigation", value: balanceData.outflow.agriculture_irrigation_m3, color: "#f59e0b" },
    { name: language === "gu" ? "ઘરેલું વપરાશ (Domestic)" : "Domestic Demand", value: balanceData.outflow.domestic_m3, color: "#06b6d4" },
    { name: language === "gu" ? "પશુપાલન (Livestock)" : "Livestock Demand", value: balanceData.outflow.livestock_m3, color: "#10b981" },
  ] : [];

  return (
    <div className="space-y-6">
      {/* Header & Village Config */}
      <div className="bg-slate-900/90 rounded-2xl border border-cyan-800/40 p-6 shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="p-2 rounded-xl bg-blue-500/20 text-blue-400">
                <Scale className="w-6 h-6" />
              </span>
              <h2 className="text-xl font-extrabold text-white">
                {language === "gu" ? "ગ્રામ પંચાયત જળ બજેટ (વોટર બેલેન્સ શીટ)" : "Village Jal Budget (Water Balance Sheet)"}
              </h2>
            </div>
            <p className="text-xs text-slate-300 mt-1">
              {language === "gu"
                ? "ગામના વરસાદી રિચાર્જ વિરુદ્ધ ખેતી, ઘરેલું અને પશુપાલન પાણી વપરાશની બેલેન્સ શીટ."
                : "Village-level annual hydrological accounting: Total Infiltration & Harvested Recharge vs Agriculture, Domestic & Livestock Draft."}
            </p>
          </div>

          <span className="px-3 py-1 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-800 text-xs font-semibold">
            District: <strong>{selectedDistrict?.name}</strong>
          </span>
        </div>

        {/* Input Parameters */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6 pt-4 border-t border-slate-800">
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5 flex items-center space-x-1.5">
              <Users className="w-3.5 h-3.5 text-cyan-400" />
              <span>{language === "gu" ? "ગામની વસ્તી (જનસંખ્યા):" : "Village Population:"}</span>
            </label>
            <input
              type="number"
              min="100"
              max="50000"
              value={population}
              onChange={(e) => setPopulation(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 text-white rounded-xl px-3 py-2 text-xs font-semibold focus:border-cyan-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5 flex items-center space-x-1.5">
              <Tractor className="w-3.5 h-3.5 text-emerald-400" />
              <span>{language === "gu" ? "ખેતી લાયક જમીન (હેક્ટર):" : "Cultivated Area (Ha):"}</span>
            </label>
            <input
              type="number"
              min="10"
              max="10000"
              value={cultivatedHa}
              onChange={(e) => setCultivatedHa(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 text-white rounded-xl px-3 py-2 text-xs font-semibold focus:border-cyan-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5 flex items-center space-x-1.5">
              <HeartHandshake className="w-3.5 h-3.5 text-amber-400" />
              <span>{language === "gu" ? "પશુધનની સંખ્યા (ગાય/ભેંસ):" : "Livestock Count:"}</span>
            </label>
            <input
              type="number"
              min="10"
              max="20000"
              value={livestock}
              onChange={(e) => setLivestock(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 text-white rounded-xl px-3 py-2 text-xs font-semibold focus:border-cyan-400 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {balanceData && (
        <>
          {/* Net Balance Sheet Summary */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-slate-900/90 border border-cyan-500/40 p-5 rounded-2xl shadow-xl">
              <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider">
                {language === "gu" ? "વાર્ષિક કુલ ઇનફ્લો (રિચાર્જ)" : "Total Annual Inflow (Recharge)"}
              </span>
              <h3 className="text-2xl font-black text-cyan-300 mt-2">
                {balanceData.inflow.total_effective_recharge_m3.toLocaleString()} m³
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Natural Basalt Infiltration + {balanceData.inflow.check_dam_harvested_m3.toLocaleString()} m³ Check Dam Storage
              </p>
            </div>

            <div className="bg-slate-900/90 border border-red-500/40 p-5 rounded-2xl shadow-xl">
              <span className="text-xs font-bold text-red-400 uppercase tracking-wider">
                {language === "gu" ? "વાર્ષિક કુલ ઉપાડ (ડ્રાફ્ટ)" : "Total Annual Draft (Outflow)"}
              </span>
              <h3 className="text-2xl font-black text-red-400 mt-2">
                {balanceData.outflow.total_draft_m3.toLocaleString()} m³
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Agri: {balanceData.outflow.agriculture_irrigation_m3.toLocaleString()} m³ | Domestic: {balanceData.outflow.domestic_m3.toLocaleString()} m³
              </p>
            </div>

            <div className="bg-gradient-to-br from-amber-950/80 to-slate-900 border border-amber-500/40 p-5 rounded-2xl shadow-xl">
              <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                {language === "gu" ? "ચોખ્ખી જળ ખાધ (નેટ ડેફિસિટ)" : "Net Water Balance Deficit"}
              </span>
              <h3 className="text-2xl font-black text-amber-300 mt-2">
                {balanceData.net_balance_sheet.net_deficit_m3 > 0 ? `-${balanceData.net_balance_sheet.net_deficit_m3.toLocaleString()} m³` : "+Surplus"}
              </h3>
              <p className="text-xs text-slate-300 mt-1">
                Stage of Groundwater Extraction: <strong>{balanceData.net_balance_sheet.stage_of_groundwater_extraction_soc_pct}%</strong>
              </p>
            </div>
          </div>

          {/* Visual Charts Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Bar Inflow vs Outflow */}
            <div className="bg-slate-900/90 rounded-2xl border border-cyan-800/40 p-6 shadow-2xl">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
                {language === "gu" ? "જળ ઇનફ્લો વિરુદ્ધ આઉટફ્લો સરખામણી" : "Recharge Inflow vs Water Draft (m³)"}
              </h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={inflowOutflowBarData} margin={{ top: 10, right: 30, left: 0, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis dataKey="name" stroke="#94a3b8" tick={{ fontSize: 11 }} />
                    <YAxis stroke="#94a3b8" tick={{ fontSize: 11 }} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: "#0f172a", borderColor: "#0284c7", borderRadius: "8px", color: "#fff", fontSize: "12px" }} 
                    />
                    <Bar dataKey="volume" name="m³ Volume" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Demand Breakdown Pie */}
            <div className="bg-slate-900/90 rounded-2xl border border-cyan-800/40 p-6 shadow-2xl">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
                {language === "gu" ? "ગામના પાણી વપરાશની ટકાવારી" : "Village Water Demand Sector Breakdown"}
              </h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={demandPieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={80}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {demandPieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ backgroundColor: "#0f172a", borderColor: "#0284c7", borderRadius: "8px", color: "#fff", fontSize: "12px" }} 
                    />
                    <Legend verticalAlign="bottom" wrapperStyle={{ fontSize: "11px", paddingTop: "10px" }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Mitigation Roadmap for Panchayat */}
          <div className="bg-slate-900/90 rounded-2xl border border-emerald-500/40 p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center space-x-2">
                <Sparkles className="w-4 h-4 text-emerald-400" />
                <span>{language === "gu" ? "વોટર બેલેન્સ હાંસલ કરવા માટે પંચાયત રોડમેપ" : "Village Panchayat Water Balance Roadmap"}</span>
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                <p className="text-xs text-slate-400 font-semibold uppercase">1. Micro-Irrigation Target</p>
                <p className="text-lg font-black text-emerald-300 mt-1">
                  {balanceData.mitigation_target.drip_conversion_ha_required} Hectares
                </p>
                <p className="text-xs text-slate-300 mt-1">Convert flood irrigation land to Drip under GGRC</p>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                <p className="text-xs text-slate-400 font-semibold uppercase">2. Check Dams Required</p>
                <p className="text-lg font-black text-cyan-300 mt-1">
                  +{balanceData.mitigation_target.check_dams_needed} New Structures
                </p>
                <p className="text-xs text-slate-300 mt-1">Construct cascading check dams on local rivulets</p>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                <p className="text-xs text-slate-400 font-semibold uppercase">3. Farm Ponds (Khet Talavadi)</p>
                <p className="text-lg font-black text-amber-300 mt-1">
                  +{balanceData.mitigation_target.farm_ponds_needed} Farm Ponds
                </p>
                <p className="text-xs text-slate-300 mt-1">Mobilize farmers via PMKSY DBT ₹35,000 grant</p>
              </div>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                onClick={() => onConsultAgent(`How can our Gram Panchayat in ${selectedDistrict?.name} implement the water balance roadmap to bridge the ${balanceData.net_balance_sheet.net_deficit_m3.toLocaleString()} m³ deficit?`)}
                className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold py-2 px-4 rounded-xl flex items-center space-x-1.5 transition-all shadow-md shadow-emerald-600/30"
              >
                <span>{language === "gu" ? "પંચાયત અમલીકરણ પ્લાન પૂછો" : "Generate Full Implementation Plan"}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
