import React from "react";
import { 
  Droplets, 
  MapPin, 
  Bot, 
  Sprout, 
  Hammer, 
  AlertTriangle, 
  Scale, 
  Cpu, 
  Languages, 
  FileText 
} from "lucide-react";
import { TRANSLATIONS } from "../data/translations";

export default function Navbar({
  activeTab,
  setActiveTab,
  language,
  setLanguage,
  districts,
  selectedDistrict,
  setSelectedDistrict,
  onOpenWatsonx,
  onOpenReport,
  watsonxStatus
}) {
  const t = TRANSLATIONS[language] || TRANSLATIONS.en;

  const navItems = [
    { id: "map", label: t.nav_overview, icon: MapPin },
    { id: "chat", label: t.nav_chat, icon: Bot },
    { id: "crop", label: t.nav_crop_advisor, icon: Sprout },
    { id: "recharge", label: t.nav_recharge, icon: Hammer },
    { id: "drought", label: t.nav_drought, icon: AlertTriangle },
    { id: "balance", label: t.nav_village_balance, icon: Scale },
  ];

  return (
    <header className="bg-gradient-to-r from-slate-900 via-blue-950 to-cyan-950 text-white shadow-xl sticky top-0 z-50 border-b border-cyan-800/40">
      {/* Top Banner & Drought Ticker */}
      <div className="bg-slate-950/80 px-3 py-1.5 text-xs flex flex-wrap items-center justify-between border-b border-cyan-900/30 gap-2 sm:px-4">
        <div className="flex min-w-0 items-center space-x-2 text-cyan-300 font-medium">
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
          </span>
          <span className="shrink-0 font-semibold uppercase tracking-wider text-[10px] sm:text-[11px]">Saurashtra Water Telemetry:</span>
          <span className="hidden text-slate-300 sm:inline">
            Surendranagar (42.5 mbgl, Over-Exploited) | Amreli (35.6 mbgl, Alert) | Dwarka (EC 6.8 dS/m Salinity Alert) | Junagadh (18.2 mbgl, Safe)
          </span>
        </div>

        <div className="flex w-full items-center justify-end space-x-2 sm:w-auto sm:space-x-3">
          {/* Watsonx Status Indicator */}
          <button
            onClick={onOpenWatsonx}
            className="flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full bg-cyan-950/80 border border-cyan-500/30 hover:border-cyan-400 transition-all text-[11px] text-cyan-200"
          >
            <Cpu className="w-3.5 h-3.5 text-cyan-400" />
            <span>{watsonxStatus?.is_configured ? "IBM Cloud watsonx (Live)" : "IBM Granite 3.0"}</span>
          </button>

          {/* Report Export Button */}
          <button
            onClick={onOpenReport}
            className="flex items-center space-x-1 px-2.5 py-0.5 rounded-full bg-emerald-950/70 border border-emerald-500/40 hover:border-emerald-400 text-[11px] text-emerald-200 font-medium transition-all"
          >
            <FileText className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden sm:inline">{t.export_report}</span>
          </button>

          {/* Language Switcher */}
          <button
            onClick={() => setLanguage(language === "en" ? "gu" : "en")}
            className="flex items-center space-x-1 px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-amber-300 border border-amber-500/30 transition-all"
          >
            <Languages className="w-3.5 h-3.5" />
            <span>{language === "en" ? "ગુજરાતી" : "English"}</span>
          </button>
        </div>
      </div>

      {/* Main Nav Header */}
      <div className="max-w-7xl mx-auto px-3 py-3 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between sm:px-4 sm:gap-4">
        {/* Brand / Logo */}
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl shadow-lg shadow-cyan-500/20 text-white">
            <Droplets className="w-7 h-7" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center space-x-2">
              <h1 className="text-lg font-black tracking-tight text-white font-sans sm:text-xl">
                {t.app_title}
              </h1>
              <span className="hidden text-[10px] uppercase font-bold tracking-widest bg-cyan-500/20 text-cyan-300 px-2 py-0.5 rounded-full border border-cyan-400/30 sm:inline">
                Granite 3.0 Multi-Agent
              </span>
            </div>
            <p className="text-xs text-cyan-200/80 font-medium">
              {t.app_subtitle}
            </p>
          </div>
        </div>

        {/* District Quick Switcher */}
        <div className="flex w-full items-center space-x-2 bg-slate-900/90 px-3 py-1.5 rounded-xl border border-cyan-700/40 sm:w-auto">
          <MapPin className="w-4 h-4 text-cyan-400" />
          <span className="text-xs text-slate-300 font-medium">{t.district}:</span>
          <select
            value={selectedDistrict?.id || "rajkot"}
            onChange={(e) => {
              const d = districts.find(item => item.id === e.target.value);
              if (d) setSelectedDistrict(d);
            }}
            aria-label={t.select_district}
            className="min-w-0 flex-1 bg-slate-800 text-white text-xs font-semibold rounded px-2 py-1 border border-slate-700 focus:outline-none focus:border-cyan-400 cursor-pointer sm:w-56 sm:flex-none"
          >
            {districts.map(d => (
              <option key={d.id} value={d.id}>
                {language === "gu" ? d.name_gu : d.name} ({d.category})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="max-w-7xl mx-auto px-3 flex space-x-1 overflow-x-auto pb-2 scrollbar-none sm:px-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                isActive
                  ? "bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-md shadow-cyan-600/30 border border-cyan-400/30"
                  : "text-slate-300 hover:text-white hover:bg-slate-800/60"
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${isActive ? "text-white" : "text-cyan-400"}`} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </header>
  );
}
