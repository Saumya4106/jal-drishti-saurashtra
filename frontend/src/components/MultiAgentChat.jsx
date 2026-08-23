import React, { useState, useRef, useEffect } from "react";
import { 
  Bot, 
  Send, 
  Sparkles, 
  Volume2, 
  VolumeX, 
  ChevronDown, 
  ChevronUp, 
  Cpu, 
  ArrowRight, 
  CheckCircle2, 
  Droplet, 
  Sprout, 
  Hammer, 
  AlertTriangle, 
  Layers 
} from "lucide-react";
import { TRANSLATIONS } from "../data/translations";

export default function MultiAgentChat({
  selectedDistrict,
  language,
  onTriggerToolAction
}) {
  const t = TRANSLATIONS[language] || TRANSLATIONS.en;
  
  const [selectedAgent, setSelectedAgent] = useState("orchestrator");
  const [inputMessage, setInputMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [openTraceIndex, setOpenTraceIndex] = useState(null);

  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: "assistant",
      agent: "orchestrator",
      agentName: t.agent_orchestrator,
      text: language === "gu"
        ? `નમસ્તે! હું જલ-દ્રષ્ટિ સૌરાષ્ટ્ર મલ્ટી-એજન્ટ એઆઈ સંયોજક છું. હું ${selectedDistrict?.name_gu || "રાજકોટ"} માટે ભૂગર્ભજળ સ્થિતિ, પાક આયોજન, ચેકડેમ/કૂવા રિચાર્જ અને દુષ્કાળ પૂર્વ ચેતવણીમાં આપને સહાય કરી શકું છું.`
        : `Welcome! I am the Jal-Drishti Saurashtra Lead Multi-Agent Orchestrator powered by IBM Granite 3.0. I can synthesize aquifer telemetry, crop water budgets, recharge blueprints, and drought warnings for ${selectedDistrict?.name || "Rajkot"}. How can I assist you today?`,
      thoughtTrace: [
        "Jal-Drishti multi-agent consortium initialized with IBM Granite 3.0",
        `Loaded hydro-geological context for ${selectedDistrict?.name || "Rajkot"} (${selectedDistrict?.aquifer_type || "Basalt"})`,
        "Standing by for farmer or village panchayat water query"
      ],
      suggestedActions: [
        language === "gu" ? "તલાલા ગીરમાં કૂવા રિચાર્જ કેવી રીતે કરવું?" : "How to recharge dry borewells in Saurashtra?",
        language === "gu" ? "કપાસની જગ્યાએ ઓછા પાણીવાળો કયો પાક લેવો?" : "Best alternative crops to save 50% water vs Cotton?",
        language === "gu" ? "સુરેન્દ્રનગરમાં દુષ્કાળની સ્થિતિ અને આકસ્મિક આયોજન" : "Drought contingency plan for Surendranagar"
      ]
    }
  ]);

  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const agentsList = [
    { id: "orchestrator", name: t.agent_orchestrator, icon: Layers, color: "from-cyan-500 to-blue-600" },
    { id: "groundwater", name: t.agent_groundwater, icon: Droplet, color: "from-blue-500 to-indigo-600" },
    { id: "crop", name: t.agent_crop, icon: Sprout, color: "from-emerald-500 to-teal-600" },
    { id: "recharge", name: t.agent_recharge, icon: Hammer, color: "from-amber-500 to-orange-600" },
    { id: "drought", name: t.agent_drought, icon: AlertTriangle, color: "from-red-500 to-rose-600" },
  ];

  const quickPrompts = language === "gu" ? [
    "તલાલા ગીરમાં કૂવા રિચાર્જ કેવી રીતે કરવું?",
    "બીટી કપાસમાં ટપક પદ્ધતિથી કેટલું પાણી બચે?",
    "અમરેલી જિલ્લામાં દુષ્કાળની સ્થિતિ અને ચેતવણી",
    "ખારાશવાળા દરિયાકાંઠે કયા પાક લઈ શકાય?",
    "સુજલામ સુફલામ યોજના હેઠળ ચેકડેમની સબસિડી"
  ] : [
    "How to install 3-stage silt filter for well recharge in basalt rock?",
    "Compare BT Cotton vs Bajra water budget with Drip Irrigation",
    "What are the emergency drought contingency triggers for Amreli?",
    "How to arrest coastal seawater salinity ingress in Dwarka?",
    "Government subsidies available under Sujalam Sufalam Jal Abhiyan"
  ];

  const handleSendMessage = async (customText = null) => {
    const textToSend = customText || inputMessage;
    if (!textToSend.trim()) return;

    const userMsg = {
      id: Date.now(),
      sender: "user",
      text: textToSend
    };

    setMessages(prev => [...prev, userMsg]);
    if (!customText) setInputMessage("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: textToSend,
          target_agent: selectedAgent,
          district_id: selectedDistrict?.id || "rajkot",
          language: language
        })
      });

      if (!res.ok) throw new Error("Failed to get agent response");
      const data = await res.json();

      const aiMsg = {
        id: Date.now() + 1,
        sender: "assistant",
        agent: data.agent,
        agentName: language === "gu" ? data.agent_name_gu : data.agent_name,
        text: data.response,
        thoughtTrace: data.thought_trace,
        suggestedActions: data.suggested_actions,
        modelInfo: data.model_info
      };

      setMessages(prev => [...prev, aiMsg]);
      setOpenTraceIndex(messages.length + 1);
    } catch (err) {
      console.error(err);
      setMessages(prev => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: "assistant",
          agent: selectedAgent,
          agentName: "Jal-Drishti Agent",
          text: language === "gu"
            ? "ક્ષમા કરશો, સર્વર સાથે જોડાણ થઈ શક્યું નથી. કૃપા કરીને પુનઃ પ્રયાસ કરો."
            : "Sorry, could not connect to agent backend service. Please try again."
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSpeak = (text) => {
    if (!("speechSynthesis" in window)) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const cleanText = text.replace(/[*#_`]/g, "");
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = language === "gu" ? "gu-IN" : "en-US";
    utterance.rate = 0.95;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="bg-slate-900/90 rounded-2xl border border-cyan-800/40 shadow-2xl overflow-hidden flex flex-col h-[750px]">
      {/* Agent Selector Bar */}
      <div className="bg-slate-950 p-3 border-b border-slate-800">
        <div className="flex items-center justify-between flex-wrap gap-2 mb-2">
          <div className="flex items-center space-x-2">
            <Bot className="w-5 h-5 text-cyan-400" />
            <span className="text-xs font-bold text-white uppercase tracking-wider">
              {language === "gu" ? "સક્રિય એઆઈ એજન્ટ પસંદ કરો:" : "Active AI Agent Channel:"}
            </span>
          </div>
          <span className="text-[11px] text-cyan-300 bg-cyan-950 px-2.5 py-0.5 rounded-full border border-cyan-800/50">
            Targeting: <strong>{language === "gu" ? selectedDistrict?.name_gu : selectedDistrict?.name}</strong> ({selectedDistrict?.category})
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
          {agentsList.map(ag => {
            const Icon = ag.icon;
            const isSelected = selectedAgent === ag.id;
            return (
              <button
                key={ag.id}
                onClick={() => setSelectedAgent(ag.id)}
                className={`flex items-center space-x-2 p-2 rounded-xl text-left text-xs font-semibold transition-all border ${
                  isSelected
                    ? "bg-slate-800 border-cyan-400 text-white shadow-lg shadow-cyan-950"
                    : "bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-800/40"
                }`}
              >
                <div className={`p-1.5 rounded-lg bg-gradient-to-br ${ag.color} text-white shrink-0`}>
                  <Icon className="w-3.5 h-3.5" />
                </div>
                <span className="truncate text-[11px]">{ag.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Chat Messages Log */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, index) => (
          <div
            key={msg.id}
            className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl p-4 shadow-lg ${
                msg.sender === "user"
                  ? "bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-br-none"
                  : "bg-slate-950/90 border border-slate-800 text-slate-200 rounded-bl-none"
              }`}
            >
              {msg.sender === "assistant" && (
                <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-2">
                  <div className="flex items-center space-x-2">
                    <span className="p-1 rounded bg-cyan-500/20 text-cyan-400">
                      <Cpu className="w-3.5 h-3.5" />
                    </span>
                    <span className="text-xs font-bold text-cyan-300">{msg.agentName}</span>
                  </div>
                  <button
                    onClick={() => handleSpeak(msg.text)}
                    className="text-slate-400 hover:text-cyan-300 transition-colors p-1"
                    title={speaking ? t.stop_voice : t.listen_voice}
                  >
                    {speaking ? <VolumeX className="w-4 h-4 text-amber-400" /> : <Volume2 className="w-4 h-4" />}
                  </button>
                </div>
              )}

              {/* Message Content */}
              <div className="text-xs leading-relaxed whitespace-pre-line">
                {msg.text}
              </div>

              {/* Thought Trace Accordion */}
              {msg.thoughtTrace && msg.thoughtTrace.length > 0 && (
                <div className="mt-3 pt-2 border-t border-slate-800/80">
                  <button
                    onClick={() => setOpenTraceIndex(openTraceIndex === index ? null : index)}
                    className="flex items-center space-x-1.5 text-[11px] font-semibold text-cyan-400 hover:text-cyan-300"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{t.thought_process}</span>
                    {openTraceIndex === index ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                  </button>

                  {openTraceIndex === index && (
                    <div className="mt-2 p-2.5 rounded-lg bg-slate-900 border border-cyan-900/40 space-y-1.5">
                      {msg.thoughtTrace.map((step, sIdx) => (
                        <div key={sIdx} className="flex items-start space-x-2 text-[11px] text-slate-300">
                          <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                          <span>{step}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Suggested Actions Pill Buttons */}
              {msg.suggestedActions && msg.suggestedActions.length > 0 && (
                <div className="mt-3 pt-2 border-t border-slate-800">
                  <p className="text-[10px] text-slate-400 uppercase font-bold mb-1.5">
                    {t.suggested_actions}:
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {msg.suggestedActions.map((action, aIdx) => (
                      <button
                        key={aIdx}
                        onClick={() => handleSendMessage(action)}
                        className="text-[11px] flex items-center space-x-1 bg-cyan-950/80 hover:bg-cyan-900 text-cyan-200 border border-cyan-700/40 rounded-lg px-2.5 py-1 transition-all text-left"
                      >
                        <span>{action}</span>
                        <ArrowRight className="w-3 h-3 text-cyan-400 shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="bg-slate-950/90 border border-slate-800 rounded-2xl rounded-bl-none p-4 text-xs text-cyan-300 flex items-center space-x-3 shadow-lg">
              <div className="flex space-x-1">
                <div className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce"></div>
                <div className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce [animation-delay:0.2s]"></div>
                <div className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce [animation-delay:0.4s]"></div>
              </div>
              <span>{language === "gu" ? "આઈબીએમ ગ્રેનાઈટ એજન્ટ વિશ્લેષણ કરી રહ્યો છે..." : "IBM Granite 3.0 Agent is reasoning..."}</span>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Quick Prompts Bar */}
      <div className="px-4 py-2 bg-slate-950/60 border-t border-slate-800/80 flex items-center space-x-2 overflow-x-auto scrollbar-none">
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 shrink-0">
          {t.quick_prompts}:
        </span>
        {quickPrompts.map((q, idx) => (
          <button
            key={idx}
            onClick={() => handleSendMessage(q)}
            className="text-[11px] bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white px-3 py-1 rounded-full whitespace-nowrap border border-slate-700 transition-all shrink-0"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Chat Input Bar */}
      <div className="p-3 bg-slate-950 border-t border-slate-800">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="flex items-center space-x-2"
        >
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            placeholder={t.ask_placeholder}
            className="flex-1 bg-slate-900 border border-slate-700 focus:border-cyan-400 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none transition-all shadow-inner"
          />
          <button
            type="submit"
            disabled={loading || !inputMessage.trim()}
            className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 disabled:opacity-50 text-white px-4 py-2.5 rounded-xl text-xs font-bold flex items-center space-x-1.5 shadow-md shadow-cyan-600/30 transition-all cursor-pointer"
          >
            <span>{t.send}</span>
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>
    </div>
  );
}
