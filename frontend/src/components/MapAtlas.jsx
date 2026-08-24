import React, { useState } from "react";
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from "react-leaflet";
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend 
} from "recharts";
import { 
  Layers, 
  Droplet, 
  AlertCircle, 
  Activity, 
  MapPin, 
  ShieldCheck, 
  Compass, 
  Info 
} from "lucide-react";
import { TRANSLATIONS } from "../data/translations";

function ChangeMapView({ center, zoom }) {
  const map = useMap();
  map.setView(center, zoom);
  return null;
}

export default function MapAtlas({
  districts,
  selectedDistrict,
  setSelectedDistrict,
  language,
  onSelectAgentTab
}) {
  const t = TRANSLATIONS[language] || TRANSLATIONS.en;
  const [activeLayer, setActiveLayer] = useState("depth"); // "depth", "drought", "salinity", "recharge"

  // Layer color helpers
  const getMarkerColor = (d) => {
    if (activeLayer === "depth") {
      if (d.water_table_depth_mbgl_current > 35) return "#ef4444"; // Red
      if (d.water_table_depth_mbgl_current > 25) return "#f97316"; // Orange
      if (d.water_table_depth_mbgl_current > 18) return "#eab308"; // Yellow
      return "#10b981"; // Green
    } else if (activeLayer === "drought") {
      if (d.current_spi_3 <= -1.8) return "#dc2626"; // Extreme
      if (d.current_spi_3 <= -1.4) return "#ea580c"; // Severe
      if (d.current_spi_3 <= -1.0) return "#eab308"; // Moderate
      return "#10b981"; // Mild/Normal
    } else if (activeLayer === "salinity") {
      if (d.salinity_ec_ds_m >= 5.0) return "#dc2626"; // Critical Ingress
      if (d.salinity_ec_ds_m >= 3.0) return "#f97316"; // High
      if (d.salinity_ec_ds_m >= 2.0) return "#eab308"; // Moderate
      return "#10b981"; // Low Inland
    } else {
      // recharge
      if (d.recharge_potential_score >= 85) return "#06b6d4"; // Excellent
      if (d.recharge_potential_score >= 75) return "#3b82f6"; // High
      return "#8b5cf6"; // Moderate
    }
  };

  const getMarkerRadius = (d) => {
    if (activeLayer === "depth") return Math.min(26, Math.max(12, d.water_table_depth_mbgl_current * 0.6));
    if (activeLayer === "drought") return Math.min(26, Math.max(14, Math.abs(d.current_spi_3) * 12));
    if (activeLayer === "salinity") return Math.min(26, Math.max(12, d.salinity_ec_ds_m * 3.5));
    return Math.min(26, Math.max(14, d.recharge_potential_score * 0.25));
  };

  // Chart data
  const chartData = districts.map(d => ({
    name: language === "gu" ? d.name_gu : d.name,
    depth: d.water_table_depth_mbgl_current,
    soc: d.groundwater_stage_soc_pct,
    spi: d.current_spi_3
  }));

  return (
    <div className="space-y-6">
      {/* Top Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-900/90 border border-red-500/30 p-4 rounded-xl shadow-lg relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-red-400 font-semibold uppercase tracking-wider">
                {language === "gu" ? "સૌથી ઊંડું ભૂગર્ભજળ" : "Deepest Water Table"}
              </p>
              <h3 className="text-2xl font-extrabold text-white mt-1">42.5 mbgl</h3>
              <p className="text-xs text-slate-300 mt-1">Surendranagar (ઝાલવાડ)</p>
            </div>
            <div className="p-3 bg-red-500/20 rounded-xl text-red-400">
              <AlertCircle className="w-6 h-6" />
            </div>
          </div>
          <div className="w-full bg-slate-800 h-1.5 rounded-full mt-3 overflow-hidden">
            <div className="bg-red-500 h-full w-[85%]"></div>
          </div>
        </div>

        <div className="bg-slate-900/90 border border-amber-500/30 p-4 rounded-xl shadow-lg relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-amber-400 font-semibold uppercase tracking-wider">
                {language === "gu" ? "અતિ-શોષિત જિલ્લાઓ" : "Over-Exploited Districts"}
              </p>
              <h3 className="text-2xl font-extrabold text-white mt-1">7 / 11</h3>
              <p className="text-xs text-slate-300 mt-1">Extraction SOC &gt; 100%</p>
            </div>
            <div className="p-3 bg-amber-500/20 rounded-xl text-amber-400">
              <Activity className="w-6 h-6" />
            </div>
          </div>
          <div className="w-full bg-slate-800 h-1.5 rounded-full mt-3 overflow-hidden">
            <div className="bg-amber-500 h-full w-[64%]"></div>
          </div>
        </div>

        <div className="bg-slate-900/90 border border-purple-500/30 p-4 rounded-xl shadow-lg relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-purple-400 font-semibold uppercase tracking-wider">
                {language === "gu" ? "દરિયાઈ ક્ષાર પ્રવેશ" : "Severe Salinity Ingress"}
              </p>
              <h3 className="text-2xl font-extrabold text-white mt-1">EC 6.8 dS/m</h3>
              <p className="text-xs text-slate-300 mt-1">Devbhumi Dwarka (દ્વારકા)</p>
            </div>
            <div className="p-3 bg-purple-500/20 rounded-xl text-purple-400">
              <Droplet className="w-6 h-6" />
            </div>
          </div>
          <div className="w-full bg-slate-800 h-1.5 rounded-full mt-3 overflow-hidden">
            <div className="bg-purple-500 h-full w-[78%]"></div>
          </div>
        </div>

        <div className="bg-slate-900/90 border border-cyan-500/30 p-4 rounded-xl shadow-lg relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-cyan-400 font-semibold uppercase tracking-wider">
                {language === "gu" ? "કુલ ચેકડેમ નેટવર્ક" : "Total Check Dams"}
              </p>
              <h3 className="text-2xl font-extrabold text-white mt-1">13,290</h3>
              <p className="text-xs text-slate-300 mt-1">Sujalam Sufalam Jal Abhiyan</p>
            </div>
            <div className="p-3 bg-cyan-500/20 rounded-xl text-cyan-400">
              <ShieldCheck className="w-6 h-6" />
            </div>
          </div>
          <div className="w-full bg-slate-800 h-1.5 rounded-full mt-3 overflow-hidden">
            <div className="bg-cyan-500 h-full w-[90%]"></div>
          </div>
        </div>
      </div>

      {/* Main Map & Detail Panel Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Interactive Map */}
        <div className="lg:col-span-2 bg-slate-900/90 rounded-2xl border border-cyan-800/40 p-4 shadow-2xl flex flex-col">
          {/* Layer Bar */}
          <div className="flex flex-col items-stretch gap-3 pb-3 border-b border-slate-800 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center space-x-2">
              <Compass className="w-5 h-5 text-cyan-400" />
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                {language === "gu" ? "સૌરાષ્ટ્ર જળ એટલાસ" : "Saurashtra Hydro Map"}
              </h3>
            </div>

            {/* Layer Tabs */}
            <div className="flex max-w-full items-center space-x-1.5 overflow-x-auto bg-slate-950 p-1 rounded-xl border border-slate-800 scrollbar-none">
              {[
                { id: "depth", label: language === "gu" ? "ભૂગર્ભજળ ઊંડાઈ" : "Water Depth" },
                { id: "drought", label: language === "gu" ? "દુષ્કાળ SPI" : "Drought Risk" },
                { id: "salinity", label: language === "gu" ? "ખારાશ (EC)" : "Salinity Ingress" },
                { id: "recharge", label: language === "gu" ? "રિચાર્જ ક્ષમતા" : "Recharge Potential" },
              ].map(layer => (
                <button
                  key={layer.id}
                  onClick={() => setActiveLayer(layer.id)}
                  className={`shrink-0 px-2.5 py-1 text-xs font-semibold rounded-lg transition-all ${
                    activeLayer === layer.id
                      ? "bg-cyan-600 text-white shadow-md shadow-cyan-600/30"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {layer.label}
                </button>
              ))}
            </div>
          </div>

          {/* Leaflet Map Canvas */}
          <div className="h-[340px] w-full rounded-xl overflow-hidden mt-3 relative border border-slate-800 sm:h-[460px]">
            <MapContainer
              center={[21.9, 70.8]}
              zoom={8}
              style={{ height: "100%", width: "100%" }}
              scrollWheelZoom={true}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
              />
              <ChangeMapView 
                center={selectedDistrict ? [selectedDistrict.lat, selectedDistrict.lng] : [21.9, 70.8]} 
                zoom={selectedDistrict ? 9 : 8} 
              />

              {districts.map((d) => (
                <CircleMarker
                  key={d.id}
                  center={[d.lat, d.lng]}
                  radius={getMarkerRadius(d)}
                  pathOptions={{
                    fillColor: getMarkerColor(d),
                    fillOpacity: selectedDistrict?.id === d.id ? 0.9 : 0.65,
                    color: selectedDistrict?.id === d.id ? "#ffffff" : getMarkerColor(d),
                    weight: selectedDistrict?.id === d.id ? 3 : 1.5,
                  }}
                  eventHandlers={{
                    click: () => setSelectedDistrict(d),
                  }}
                >
                  <Popup className="custom-popup">
                    <div className="text-slate-900 p-1">
                      <h4 className="font-bold text-sm text-blue-900 border-b pb-1">
                        {language === "gu" ? d.name_gu : d.name} ({d.category})
                      </h4>
                      <div className="mt-2 space-y-1 text-xs">
                        <p><strong>{t.water_table_depth}:</strong> {d.water_table_depth_mbgl_current} {t.mbgl}</p>
                        <p><strong>{t.stage_soc}:</strong> {d.groundwater_stage_soc_pct}%</p>
                        <p><strong>{t.spi_index}:</strong> {d.current_spi_3}</p>
                        <p><strong>{t.salinity_risk}:</strong> {d.salinity_ec_ds_m} dS/m ({d.salinity_risk})</p>
                        <p><strong>{t.check_dams}:</strong> {d.total_check_dams} structures</p>
                      </div>
                      <button
                        onClick={() => setSelectedDistrict(d)}
                        className="mt-2 w-full bg-cyan-600 hover:bg-cyan-700 text-white text-[11px] font-bold py-1 px-2 rounded"
                      >
                        {language === "gu" ? "આ જિલ્લો પસંદ કરો" : "Set Active District"}
                      </button>
                    </div>
                  </Popup>
                </CircleMarker>
              ))}
            </MapContainer>

            {/* Legend Overlay */}
            <div className="absolute bottom-3 left-3 bg-slate-950/90 border border-slate-700/60 p-2.5 rounded-xl shadow-lg z-[1000] text-[11px] text-slate-300">
              <p className="font-bold text-white mb-1.5 flex items-center space-x-1">
                <Info className="w-3.5 h-3.5 text-cyan-400" />
                <span>
                  {activeLayer === "depth" && (language === "gu" ? "જળ સપાટી (mbgl)" : "Water Depth (mbgl)")}
                  {activeLayer === "drought" && (language === "gu" ? "દુષ્કાળ સ્તર (SPI-3)" : "Drought Risk (SPI-3)")}
                  {activeLayer === "salinity" && (language === "gu" ? "ક્ષારતા EC (dS/m)" : "Salinity EC (dS/m)")}
                  {activeLayer === "recharge" && (language === "gu" ? "રિચાર્જ સ્કોર (100)" : "Recharge Potential (100)")}
                </span>
              </p>
              <div className="flex items-center space-x-3">
                <span className="flex items-center space-x-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-500 inline-block"></span>
                  <span>{activeLayer === "recharge" ? "Moderate" : "Critical"}</span>
                </span>
                <span className="flex items-center space-x-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block"></span>
                  <span>Warning</span>
                </span>
                <span className="flex items-center space-x-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block"></span>
                  <span>Safe/Good</span>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right 1 Col: Selected District Deep Dive */}
        {selectedDistrict && (
          <div className="bg-slate-900/90 rounded-2xl border border-cyan-700/40 p-4 shadow-2xl flex flex-col justify-between sm:p-5">
            <div>
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-widest text-cyan-400">
                    {selectedDistrict.region_type}
                  </span>
                  <h2 className="text-xl font-extrabold text-white">
                    {language === "gu" ? selectedDistrict.name_gu : selectedDistrict.name}
                  </h2>
                </div>
                <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                  selectedDistrict.category === "Over-Exploited"
                    ? "bg-red-500/20 text-red-400 border border-red-500/30"
                    : selectedDistrict.category === "Critical"
                    ? "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                    : "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                }`}>
                  {selectedDistrict.category}
                </span>
              </div>

              {/* District Description */}
              <p className="text-xs text-slate-300 mt-3 leading-relaxed bg-slate-950/60 p-2.5 rounded-lg border border-slate-800">
                {language === "gu" ? selectedDistrict.description_gu : `Aquifer consists of ${selectedDistrict.aquifer_type}. Soil type is ${selectedDistrict.soil_type}.`}
              </p>

              {/* Hydro Metrics List */}
              <div className="grid grid-cols-2 gap-2.5 mt-4">
                <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                  <p className="text-[10px] text-slate-400 uppercase font-semibold">{t.water_table_depth}</p>
                  <p className="text-base font-bold text-white mt-0.5">{selectedDistrict.water_table_depth_mbgl_current} {t.mbgl}</p>
                  <p className="text-[10px] text-red-400">Trend: {selectedDistrict.ten_year_trend_rate_m_per_year} m/yr</p>
                </div>

                <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                  <p className="text-[10px] text-slate-400 uppercase font-semibold">{t.stage_soc}</p>
                  <p className="text-base font-bold text-amber-400 mt-0.5">{selectedDistrict.groundwater_stage_soc_pct}%</p>
                  <p className="text-[10px] text-slate-400">Rain Deficit: {selectedDistrict.rainfall_deficit_pct}%</p>
                </div>

                <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                  <p className="text-[10px] text-slate-400 uppercase font-semibold">{t.salinity_risk}</p>
                  <p className="text-base font-bold text-purple-300 mt-0.5">{selectedDistrict.salinity_ec_ds_m} dS/m</p>
                  <p className="text-[10px] text-slate-400">{selectedDistrict.salinity_risk}</p>
                </div>

                <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                  <p className="text-[10px] text-slate-400 uppercase font-semibold">Recharge Potential</p>
                  <p className="text-base font-bold text-cyan-300 mt-0.5">{selectedDistrict.recharge_potential_score}/100</p>
                  <p className="text-[10px] text-slate-400">{selectedDistrict.total_check_dams} Check Dams</p>
                </div>
              </div>

              {/* Recommended Resilient Crops */}
              <div className="mt-4">
                <p className="text-xs font-bold text-emerald-400 uppercase tracking-wide mb-1.5">
                  {language === "gu" ? "ભલામણ કરેલ ઓછાં પાણીના પાકો:" : "Recommended Water-Efficient Crops:"}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {selectedDistrict.recommended_resilient_crops.map((c, i) => (
                    <span key={i} className="text-[11px] px-2 py-0.5 rounded-md bg-emerald-950/80 text-emerald-300 border border-emerald-500/30">
                      {c}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-slate-800">
              <button
                onClick={() => onSelectAgentTab("chat")}
                className="bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold py-2 px-3 rounded-xl transition-all shadow-md shadow-cyan-600/30 text-center"
              >
                {language === "gu" ? "એઆઈ સલાહ લો" : "Ask AI Agent"}
              </button>
              <button
                onClick={() => onSelectAgentTab("crop")}
                className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold py-2 px-3 rounded-xl transition-all shadow-md shadow-emerald-600/30 text-center"
              >
                {language === "gu" ? "પાક બજેટ ગણો" : "Crop Budget"}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Chart: Comparative 11-District Bar Chart */}
      <div className="bg-slate-900/90 rounded-2xl border border-cyan-800/40 p-5 shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center space-x-2">
            <Activity className="w-4 h-4 text-cyan-400" />
            <span>{language === "gu" ? "૧૧ જિલ્લાઓ: ભૂગર્ભજળ ઊંડાઈ (mbgl) અને ખેંચાણ દર (SOC %)" : "11 Saurashtra Districts: Depth (mbgl) vs Extraction Rate (SOC %)"}</span>
          </h3>
        </div>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 25 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="name" stroke="#94a3b8" tick={{ fontSize: 11 }} angle={-25} textAnchor="end" />
              <YAxis stroke="#94a3b8" tick={{ fontSize: 11 }} />
              <Tooltip 
                contentStyle={{ backgroundColor: "#0f172a", borderColor: "#0284c7", borderRadius: "8px", color: "#fff", fontSize: "12px" }} 
              />
              <Legend verticalAlign="top" wrapperStyle={{ fontSize: "12px", paddingBottom: "10px" }} />
              <Bar dataKey="depth" name={language === "gu" ? "જળ ઊંડાઈ (mbgl)" : "Water Depth (mbgl)"} fill="#0ea5e9" radius={[4, 4, 0, 0]} />
              <Bar dataKey="soc" name={language === "gu" ? "ખેંચાણ દર SOC (%)" : "Extraction SOC (%)"} fill="#f59e0b" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
