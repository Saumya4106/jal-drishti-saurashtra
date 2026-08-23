import React, { useState, useEffect } from "react";
import { 
  AlertTriangle, 
  ShieldAlert, 
  Bell, 
  CloudRain, 
  Send, 
  CheckCircle2, 
  Radio, 
  Zap,
  Info,
  MapPin,
  Clock
} from "lucide-react";
import { TRANSLATIONS } from "../data/translations";

export default function DroughtAlerts({
  districts,
  selectedDistrict,
  setSelectedDistrict,
  language,
  onConsultAgent
}) {
  const t = TRANSLATIONS[language] || TRANSLATIONS.en;

  const [droughtData, setDroughtData] = useState([]);
  const [broadcastSent, setBroadcastSent] = useState(false);

  useEffect(() => {
    fetch("/api/drought-summary")
      .then(res => res.json())
      .then(data => setDroughtData(data))
      .catch(err => console.error(err));
  }, []);

  const getAlertBadge = (level) => {
    if (level === "Emergency") {
      return {
        bg: "bg-red-500/20 text-red-400 border-red-500/40",
        label: language === "gu" ? "કટોકટી (Emergency)" : "Emergency Crisis"
      };
    } else if (level === "Alert") {
      return {
        bg: "bg-orange-500/20 text-orange-400 border-orange-500/40",
        label: language === "gu" ? "તીવ્ર ચેતવણી (Alert)" : "Severe Alert"
      };
    } else if (level === "Watch") {
      return {
        bg: "bg-yellow-500/20 text-yellow-400 border-yellow-500/40",
        label: language === "gu" ? "સાવચેતી (Watch)" : "Advisory Watch"
      };
    }
    return {
      bg: "bg-emerald-500/20 text-emerald-400 border-emerald-500/40",
      label: language === "gu" ? "સામાન્ય (Normal)" : "Normal / Low Risk"
    };
  };

  const handleSimulateBroadcast = () => {
    setBroadcastSent(true);
    setTimeout(() => setBroadcastSent(false), 4000);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-slate-900/90 rounded-2xl border border-red-500/30 p-6 shadow-2xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="p-2 rounded-xl bg-red-500/20 text-red-400 animate-pulse">
                <AlertTriangle className="w-6 h-6" />
              </span>
              <h2 className="text-xl font-extrabold text-white">
                {language === "gu" ? "સૌરાષ્ટ્ર દુષ્કાળ પૂર્વ ચેતવણી અને આકસ્મિક આયોજન" : "Saurashtra Drought Early Warning Bulletin"}
              </h2>
            </div>
            <p className="text-xs text-slate-300 mt-1">
              {language === "gu"
                ? "સ્ટાન્ડર્ડાઇઝ્ડ પ્રેસિપિટેશન ઇન્ડેક્સ (SPI-3) અને ભૂગર્ભજળ ખેંચાણ દર પર આધારિત ૧૧ જિલ્લાઓની રીઅલ-ટાઇમ ચેતવણી."
                : "Real-time 4-tier drought severity classification based on SPI-3 rainfall indices and hard-rock aquifer stress."}
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleSimulateBroadcast}
              className="flex items-center space-x-2 bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-500 hover:to-orange-500 text-white text-xs font-bold py-2.5 px-4 rounded-xl shadow-lg shadow-red-600/30 transition-all cursor-pointer"
            >
              <Radio className="w-4 h-4 animate-pulse" />
              <span>{language === "gu" ? "પંચાયત SMS એલર્ટ મોકલો" : "Broadcast Panchayat Alert"}</span>
            </button>
          </div>
        </div>

        {broadcastSent && (
          <div className="mt-4 p-3 bg-emerald-950/90 border border-emerald-500/40 rounded-xl text-xs text-emerald-300 flex items-center space-x-2 animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
            <span>
              {language === "gu" 
                ? `સફળતાપૂર્વક ${selectedDistrict?.name_gu || "સૌરાષ્ટ્ર"} ની ૧૪૫ ગ્રામ પંચાયતો અને સરપંચોને જળ રેશનિંગ એલર્ટ મોકલાયો!` 
                : `Successfully broadcasted drought advisory & water rationing alert to 145 Gram Panchayats in ${selectedDistrict?.name || "Saurashtra"}!`}
            </span>
          </div>
        )}
      </div>

      {/* 11 Districts Risk Matrix Table */}
      <div className="bg-slate-900/90 rounded-2xl border border-cyan-800/40 p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center space-x-2">
            <ShieldAlert className="w-4 h-4 text-cyan-400" />
            <span>{language === "gu" ? "૧૧ જિલ્લા દુષ્કાળ રિસ્ક મેટ્રિક્સ (SPI-3)" : "11 Saurashtra Districts Risk Matrix (SPI-3)"}</span>
          </h3>
          <span className="text-xs text-slate-400 flex items-center space-x-1">
            <Clock className="w-3.5 h-3.5 text-cyan-400" />
            <span>Live Telemetry Update</span>
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950 text-slate-400 uppercase font-bold text-[10px] tracking-wider border-b border-slate-800">
              <tr>
                <th className="p-3">{t.district}</th>
                <th className="p-3">{t.spi_index}</th>
                <th className="p-3">{t.rainfall_deficit}</th>
                <th className="p-3">{t.water_table_depth}</th>
                <th className="p-3">{t.stage_soc}</th>
                <th className="p-3">Drought Alert Status</th>
                <th className="p-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {droughtData.map((d) => {
                const badge = getAlertBadge(d.alert_level);
                const isSelected = selectedDistrict?.id === d.id;
                return (
                  <tr 
                    key={d.id} 
                    className={`hover:bg-slate-800/40 transition-colors ${isSelected ? "bg-cyan-950/40" : ""}`}
                  >
                    <td className="p-3 font-bold text-white flex items-center space-x-1.5">
                      <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                      <span>{language === "gu" ? d.name_gu : d.name}</span>
                    </td>
                    <td className="p-3 font-semibold text-cyan-300">{d.spi_3}</td>
                    <td className="p-3 text-red-400 font-semibold">{d.rainfall_deficit_pct}%</td>
                    <td className="p-3">{d.water_table_depth_mbgl} mbgl</td>
                    <td className="p-3 font-semibold text-amber-400">{d.stage_of_extraction_soc}%</td>
                    <td className="p-3">
                      <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${badge.bg}`}>
                        {badge.label}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <button
                        onClick={() => {
                          const distObj = districts.find(item => item.id === d.id);
                          if (distObj) setSelectedDistrict(distObj);
                          onConsultAgent(`What is the contingency action plan for ${d.name} given its ${d.alert_level} status?`);
                        }}
                        className="text-[11px] bg-slate-800 hover:bg-cyan-900 text-cyan-300 hover:text-white px-2.5 py-1 rounded-lg border border-slate-700 transition-all"
                      >
                        {language === "gu" ? "આકસ્મિક પ્લાન" : "View Protocol"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Gram Panchayat Contingency Protocol Checklist */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-slate-900/90 rounded-2xl border border-cyan-800/40 p-5 shadow-xl">
          <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-3 flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{language === "gu" ? "ગ્રામ પંચાયત આકસ્મિક પગલાં (Panchayat Protocol)" : "Gram Panchayat Contingency Checklist"}</span>
          </h4>
          <div className="space-y-2 text-xs text-slate-300">
            <div className="flex items-start space-x-2">
              <span className="p-1 rounded bg-red-500/20 text-red-400 font-bold text-[10px]">1</span>
              <p><strong>Drinking Water Priority:</strong> Reserve community check dam storage exclusively for domestic and cattle consumption.</p>
            </div>
            <div className="flex items-start space-x-2">
              <span className="p-1 rounded bg-amber-500/20 text-amber-400 font-bold text-[10px]">2</span>
              <p><strong>Agricultural Pumping Rationing:</strong> Regulate non-drip groundwater extraction during peak daytime evaporation hours.</p>
            </div>
            <div className="flex items-start space-x-2">
              <span className="p-1 rounded bg-cyan-500/20 text-cyan-400 font-bold text-[10px]">3</span>
              <p><strong>Tanker Route Optimization:</strong> Map GIS GPS telemetry for emergency tanker deliveries to tail-end village hamlets.</p>
            </div>
          </div>
        </div>

        <div className="bg-slate-900/90 rounded-2xl border border-cyan-800/40 p-5 shadow-xl">
          <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-3 flex items-center space-x-2">
            <Zap className="w-4 h-4 text-amber-400" />
            <span>{language === "gu" ? "ખેડૂતો માટે કટોકટી સલાહ (Farmer Action)" : "Emergency Farmer Water Conservation"}</span>
          </h4>
          <div className="space-y-2 text-xs text-slate-300">
            <div className="flex items-start space-x-2">
              <span className="p-1 rounded bg-emerald-500/20 text-emerald-400 font-bold text-[10px]">A</span>
              <p><strong>Protective Irrigation:</strong> Utilize farm pond storage for critical flowering/pod development stages rather than routine watering.</p>
            </div>
            <div className="flex items-start space-x-2">
              <span className="p-1 rounded bg-cyan-500/20 text-cyan-400 font-bold text-[10px]">B</span>
              <p><strong>Mulching Deployment:</strong> Cover ground with 25-micron silver-black plastic mulch or shredded crop stubble to reduce evaporation by 40%.</p>
            </div>
            <div className="flex items-start space-x-2">
              <span className="p-1 rounded bg-purple-500/20 text-purple-400 font-bold text-[10px]">C</span>
              <p><strong>Contingency Crop Reseeding:</strong> Shift to short-duration pulses (Moong, Urad) or hybrid fodder Sorghum if initial monsoon fails.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
