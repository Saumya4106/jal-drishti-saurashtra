import React, { useState, useEffect } from "react";
import Navbar from "./components/Navbar";
import MapAtlas from "./components/MapAtlas";
import MultiAgentChat from "./components/MultiAgentChat";
import WaterBudgetCalc from "./components/WaterBudgetCalc";
import RechargePlanner from "./components/RechargePlanner";
import DroughtAlerts from "./components/DroughtAlerts";
import VillageWaterBalance from "./components/VillageWaterBalance";
import WatsonxModal from "./components/WatsonxModal";
import ReportExportModal from "./components/ReportExportModal";
import { TRANSLATIONS } from "./data/translations";

export default function App() {
  const [language, setLanguage] = useState("gu"); // Default to Gujarati for local relevance
  const [activeTab, setActiveTab] = useState("map");
  const [districts, setDistricts] = useState([]);
  const [cropsList, setCropsList] = useState([]);
  const [selectedDistrict, setSelectedDistrict] = useState(null);
  const [isWatsonxOpen, setIsWatsonxOpen] = useState(false);
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [watsonxStatus, setWatsonxStatus] = useState({ is_configured: false });
  const [loading, setLoading] = useState(true);

  const t = TRANSLATIONS[language] || TRANSLATIONS.en;

  useEffect(() => {
    // Fetch initial datasets
    Promise.all([
      fetch("/api/districts").then(r => r.json()),
      fetch("/api/crops").then(r => r.json()),
      fetch("/api/watsonx/status").then(r => r.json())
    ])
      .then(([distData, cropData, wxStatus]) => {
        setDistricts(distData);
        if (distData.length > 0) {
          setSelectedDistrict(distData[0]); // Default to Rajkot
        }
        setCropsList(cropData);
        setWatsonxStatus(wxStatus);
        setLoading(false);
      })
      .catch(err => {
        console.error("Error loading initial data:", err);
        setLoading(false);
      });
  }, []);

  const handleConsultAgent = (promptText) => {
    setActiveTab("chat");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-white space-y-4">
        <div className="relative flex h-12 w-12">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-12 w-12 bg-cyan-500 items-center justify-center text-slate-950 font-bold">
            💧
          </span>
        </div>
        <p className="text-sm font-semibold text-cyan-300 tracking-wider">
          Initializing Jal-Drishti Saurashtra Multi-Agent Platform...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-cyan-500 selection:text-slate-950">
      {/* Navigation Header */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        language={language}
        setLanguage={setLanguage}
        districts={districts}
        selectedDistrict={selectedDistrict}
        setSelectedDistrict={setSelectedDistrict}
        onOpenWatsonx={() => setIsWatsonxOpen(true)}
        onOpenReport={() => setIsReportOpen(true)}
        watsonxStatus={watsonxStatus}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 py-4 sm:px-4 sm:py-6">
        {activeTab === "map" && (
          <MapAtlas
            districts={districts}
            selectedDistrict={selectedDistrict}
            setSelectedDistrict={setSelectedDistrict}
            language={language}
            onSelectAgentTab={(tab) => setActiveTab(tab)}
          />
        )}

        {activeTab === "chat" && (
          <MultiAgentChat
            selectedDistrict={selectedDistrict}
            language={language}
            onTriggerToolAction={(action) => console.log(action)}
          />
        )}

        {activeTab === "crop" && (
          <WaterBudgetCalc
            selectedDistrict={selectedDistrict}
            cropsList={cropsList}
            language={language}
            onConsultAgent={handleConsultAgent}
          />
        )}

        {activeTab === "recharge" && (
          <RechargePlanner
            selectedDistrict={selectedDistrict}
            language={language}
            onConsultAgent={handleConsultAgent}
          />
        )}

        {activeTab === "drought" && (
          <DroughtAlerts
            districts={districts}
            selectedDistrict={selectedDistrict}
            setSelectedDistrict={setSelectedDistrict}
            language={language}
            onConsultAgent={handleConsultAgent}
          />
        )}

        {activeTab === "balance" && (
          <VillageWaterBalance
            selectedDistrict={selectedDistrict}
            language={language}
            onConsultAgent={handleConsultAgent}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-slate-950 border-t border-slate-800/80 py-4 px-3 text-center text-xs text-slate-400 sm:px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <p>
            © 2026 <strong>Jal-Drishti Saurashtra</strong> — AI-Powered Groundwater & Drought Governance
          </p>
          <div className="flex items-center space-x-3 text-[11px] text-cyan-300">
            <span>IBM Bob + IBM Granite LLM + IBM Cloud</span>
            <span>•</span>
            <span>CGWB Gujarat & GGRC Aligned</span>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <WatsonxModal
        isOpen={isWatsonxOpen}
        onClose={() => setIsWatsonxOpen(false)}
        language={language}
        onStatusUpdate={(st) => setWatsonxStatus(st)}
      />

      <ReportExportModal
        isOpen={isReportOpen}
        onClose={() => setIsReportOpen(false)}
        selectedDistrict={selectedDistrict}
        language={language}
      />
    </div>
  );
}
