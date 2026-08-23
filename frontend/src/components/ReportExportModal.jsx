import React, { useRef } from "react";
import { 
  X, 
  Printer, 
  Download, 
  Droplets, 
  ShieldCheck, 
  Award, 
  Sprout, 
  Hammer, 
  AlertTriangle,
  FileCheck
} from "lucide-react";
import { TRANSLATIONS } from "../data/translations";

export default function ReportExportModal({
  isOpen,
  onClose,
  selectedDistrict,
  language
}) {
  const t = TRANSLATIONS[language] || TRANSLATIONS.en;
  const printRef = useRef(null);

  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  const currentDate = new Date().toLocaleDateString("en-IN", {
    year: "numeric",
    month: "long",
    day: "numeric"
  });

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-cyan-500/40 rounded-2xl w-full max-w-3xl shadow-2xl overflow-hidden my-8 flex flex-col">
        {/* Top Header */}
        <div className="bg-slate-950 p-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400">
              <FileCheck className="w-5 h-5" />
            </span>
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                {language === "gu" ? "સૌરાષ્ટ્ર જળ આરોગ્ય પત્રિકા" : "Saurashtra Jal-Arogya Patrika (Water Health Card)"}
              </h3>
              <p className="text-[11px] text-cyan-300">Certified Multi-Agent Hydrogeological Advisory</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={handlePrint}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold transition-all"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Save PDF</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-all"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Report Body */}
        <div ref={printRef} className="p-6 bg-white text-slate-900 space-y-6 text-xs print:p-0">
          {/* Letterhead */}
          <div className="border-b-2 border-cyan-800 pb-4 flex justify-between items-start">
            <div className="flex items-center space-x-3">
              <div className="p-2.5 bg-blue-900 text-white rounded-xl">
                <Droplets className="w-8 h-8" />
              </div>
              <div>
                <h1 className="text-xl font-black text-blue-950 tracking-tight">
                  JAL-DRISHTI SAURASHTRA (જલ દ્રષ્ટિ સૌરાષ્ટ્ર)
                </h1>
                <p className="text-xs font-bold text-cyan-800 uppercase tracking-wider">
                  Intelligent Drought & Groundwater Depletion Advisory System
                </p>
                <p className="text-[11px] text-slate-600">
                  Powered by IBM watsonx & IBM Granite 3.0 Multi-Agent Framework
                </p>
              </div>
            </div>
            <div className="text-right">
              <span className="text-[11px] font-bold text-slate-500">Date Issued:</span>
              <p className="font-bold text-slate-900">{currentDate}</p>
              <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-900 border border-blue-300">
                Official Advisory
              </span>
            </div>
          </div>

          {/* District Profile Banner */}
          <div className="bg-slate-100 p-4 rounded-xl border border-slate-300 grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-500">District Name:</span>
              <p className="text-sm font-extrabold text-blue-950">
                {selectedDistrict?.name} ({selectedDistrict?.name_gu})
              </p>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-500">Aquifer Type:</span>
              <p className="text-xs font-bold text-slate-800">{selectedDistrict?.aquifer_type}</p>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-500">Current Water Depth:</span>
              <p className="text-sm font-extrabold text-blue-600">{selectedDistrict?.water_table_depth_mbgl_current} mbgl</p>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-500">Extraction Stage (SOC):</span>
              <p className="text-sm font-extrabold text-red-600">{selectedDistrict?.groundwater_stage_soc_pct}% ({selectedDistrict?.category})</p>
            </div>
          </div>

          {/* Section 1: Aquifer Telemetry & Salinity */}
          <div>
            <h3 className="font-black text-sm uppercase text-blue-950 border-b border-slate-300 pb-1 mb-2 flex items-center space-x-1.5">
              <ShieldCheck className="w-4 h-4 text-blue-800" />
              <span>1. Hydrogeological & Salinity Stress Diagnostic</span>
            </h3>
            <div className="grid grid-cols-3 gap-3">
              <div className="p-2.5 bg-slate-50 border rounded-lg">
                <span className="text-[10px] text-slate-500 uppercase font-bold">10-Year Depletion Rate:</span>
                <p className="font-bold text-slate-900">{selectedDistrict?.ten_year_trend_rate_m_per_year} meters / year</p>
              </div>
              <div className="p-2.5 bg-slate-50 border rounded-lg">
                <span className="text-[10px] text-slate-500 uppercase font-bold">Rainfall Deficit:</span>
                <p className="font-bold text-red-600">{selectedDistrict?.rainfall_deficit_pct}% (SPI: {selectedDistrict?.current_spi_3})</p>
              </div>
              <div className="p-2.5 bg-slate-50 border rounded-lg">
                <span className="text-[10px] text-slate-500 uppercase font-bold">Salinity EC Level:</span>
                <p className="font-bold text-purple-700">{selectedDistrict?.salinity_ec_ds_m} dS/m ({selectedDistrict?.salinity_risk})</p>
              </div>
            </div>
          </div>

          {/* Section 2: Water Efficient Cropping Plan */}
          <div>
            <h3 className="font-black text-sm uppercase text-emerald-900 border-b border-slate-300 pb-1 mb-2 flex items-center space-x-1.5">
              <Sprout className="w-4 h-4 text-emerald-700" />
              <span>2. Climate-Resilient Cropping & Micro-Irrigation Guidance</span>
            </h3>
            <p className="text-[11px] text-slate-700 mb-2 leading-relaxed">
              To halt further depletion of basalt aquifers in {selectedDistrict?.name}, farmers are advised to transition from conventional flood-irrigated BT Cotton and Summer Groundnut to high water-productivity crops supported by 70% GGRC subsidies.
            </p>
            <div className="grid grid-cols-2 gap-2">
              <div className="p-2 bg-emerald-50 border border-emerald-200 rounded-lg">
                <span className="font-bold text-emerald-900">Recommended Alternative Crops:</span>
                <p className="text-[11px] text-emerald-800 mt-0.5 font-semibold">
                  {selectedDistrict?.recommended_resilient_crops.join(", ")}
                </p>
              </div>
              <div className="p-2 bg-blue-50 border border-blue-200 rounded-lg">
                <span className="font-bold text-blue-900">Drip Irrigation Incentive:</span>
                <p className="text-[11px] text-blue-800 mt-0.5 font-semibold">
                  70% DBT Subsidy via Gujarat Green Revolution Company (GGRC)
                </p>
              </div>
            </div>
          </div>

          {/* Section 3: Community Recharge Interventions */}
          <div>
            <h3 className="font-black text-sm uppercase text-amber-900 border-b border-slate-300 pb-1 mb-2 flex items-center space-x-1.5">
              <Hammer className="w-4 h-4 text-amber-700" />
              <span>3. Priority Recharge Structures & Subsidy Links</span>
            </h3>
            <div className="space-y-1.5 text-[11px] text-slate-800">
              <p>• <strong>Check Dams on Basalt Streams:</strong> Construct cascading low-height check dams under Sujalam Sufalam Jal Abhiyan (60-80% state aid).</p>
              <p>• <strong>Inverted 3-Stage Borewell Filters:</strong> Connect rooftop and farm runoff via graded sand-gravel-charcoal silt filtration.</p>
              <p>• <strong>Khet Talavadi (Farm Ponds):</strong> Excavate 4,500 m³ farm ponds with ₹35,000 direct PMKSY grant for lifesaving protective irrigation.</p>
            </div>
          </div>

          {/* Multi-Agent Sign-off Stamp */}
          <div className="pt-4 border-t-2 border-slate-300 flex justify-between items-end">
            <div className="space-y-0.5 text-[10px] text-slate-500">
              <p>Generated by: <strong>IBM Granite 3.0 Agentic AI Consortium</strong></p>
              <p>Validation: CGWB Gujarat Region & GGRC Hydrological Standards</p>
            </div>
            <div className="text-center">
              <div className="w-32 border-b border-slate-900 mb-1"></div>
              <p className="text-[11px] font-bold text-blue-950">Jal-Drishti AI Advisory Board</p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-slate-950 p-4 border-t border-slate-800 flex items-center justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 transition-all"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
