import React, { useState, useEffect, useRef } from "react";
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  X,
  Sparkles,
  ArrowRight,
  Send,
  Link2,
  MessageSquareQuote,
} from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import { useAppData } from "../context/AppDataContext";
import { generateCitedAnswer, getQuickPrompts } from "../utils/citedAiEngine";

const LANG_PILLS = [
  { code: "en", label: "EN", stt: "en-IN" },
  { code: "te", label: "తెలుగు", stt: "te-IN" },
  { code: "ta", label: "தமிழ்", stt: "ta-IN" },
  { code: "kn", label: "ಕನ್ನಡ", stt: "kn-IN" },
  { code: "hi", label: "हिंदी", stt: "hi-IN" },
];

function renderBoldText(text) {
  const parts = String(text || "").split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) =>
    part.startsWith("**") && part.endsWith("**") ? (
      <strong key={idx} className="font-black text-emerald-950">
        {part.slice(2, -2)}
      </strong>
    ) : (
      <span key={idx}>{part}</span>
    )
  );
}

export default function VoiceAssistantModal({ isOpen, onClose, onActionTrigger }) {
  const { lang, setLang, speakText, isSpeaking, stopSpeaking, voiceFallbackNotice, activeVoiceName } = useLanguage();
  const appData = useAppData();

  const [isListening, setIsListening] = useState(false);
  const [inputText, setInputText] = useState("");
  const [history, setHistory] = useState([]);
  const recognitionRef = useRef(null);
  const scrollEndRef = useRef(null);

  const quickPrompts = getQuickPrompts(lang);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      const meta = LANG_PILLS.find((l) => l.code === lang) || LANG_PILLS[0];
      recognition.lang = meta.stt;

      recognition.onresult = (event) => {
        const text = event.results[0][0].transcript;
        setIsListening(false);
        handleAsk(text);
      };
      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);
      recognitionRef.current = recognition;
    }
  }, [lang, appData]);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [history]);

  const handleAsk = (questionText) => {
    const cleaned = (questionText || "").trim();
    if (!cleaned) return;

    const result = generateCitedAnswer(cleaned, lang, appData);
    const plainReply = result.answer.replace(/\*\*/g, "");

    setHistory((prev) => [
      ...prev,
      {
        id: `msg-${Date.now()}`,
        query: cleaned,
        answer: result.answer,
        plainReply,
        englishSpeech: result.englishSpeech || plainReply,
        citations: result.citations || [],
        targetTab: result.targetTab,
        lang,
      },
    ]);
    setInputText("");
    speakText(plainReply, lang, result.englishSpeech || plainReply);
  };

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }
    try {
      recognitionRef.current?.start();
      setIsListening(true);
    } catch {
      setIsListening(false);
    }
  };

  const handleCitationClick = (tab) => {
    stopSpeaking();
    if (tab && onActionTrigger) onActionTrigger(tab);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/65 backdrop-blur-sm">
      <div className="relative w-full sm:max-w-2xl max-h-[92vh] bg-white rounded-t-[28px] sm:rounded-3xl shadow-2xl overflow-hidden border border-emerald-200 flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#062118] via-[#0b3a2b] to-teal-800 p-4 sm:p-5 text-white shrink-0 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 bg-emerald-400/20 border border-emerald-300/30 rounded-2xl flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-emerald-300" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-black tracking-tight flex items-center gap-2">
                  <span>KrishiSutra Cited-Answer AI</span>
                  <span className="text-[9px] uppercase font-black bg-emerald-400 text-slate-950 px-1.5 py-0.5 rounded-md">
                    Live Data
                  </span>
                </h3>
                <p className="text-[11px] text-emerald-100/80">
                  Answers strictly from live site quotes, mandis & fleet with source citations
                </p>
              </div>
            </div>

            <button
              onClick={() => {
                stopSpeaking();
                onClose();
              }}
              className="p-2 text-white/80 hover:text-white rounded-full hover:bg-white/10 transition"
              aria-label="Close AI Assistant"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* 5-Language Switcher Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {LANG_PILLS.map((l) => (
              <button
                key={l.code}
                type="button"
                onClick={() => setLang(l.code)}
                className={`px-3 py-1 rounded-xl text-xs font-black transition shrink-0 ${
                  lang === l.code
                    ? "bg-emerald-400 text-slate-950 shadow"
                    : "bg-white/10 text-emerald-100 hover:bg-white/20"
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>

        {/* Scrollable Answer Body */}
        <div className="flex-1 overflow-y-auto ks-scroll p-4 sm:p-5 space-y-4 bg-slate-50/60">
          {history.length === 0 ? (
            <div className="text-center py-4 space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                <MessageSquareQuote className="w-6 h-6" />
              </div>
              <p className="text-sm font-black text-slate-900">
                Ask anything about prices, buyers, or vehicles
              </p>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Speak or type in Telugu, Tamil, Kannada, Hindi, or English. Every answer includes clickable citations pointing straight to live KrishiSutra records.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {history.map((item) => (
                <div key={item.id} className="space-y-2">
                  {/* User Bubble */}
                  <div className="flex justify-end">
                    <div className="max-w-[85%] rounded-2xl rounded-br-md bg-slate-900 text-white px-3.5 py-2.5 text-xs sm:text-sm font-semibold shadow-sm">
                      {item.query}
                    </div>
                  </div>

                  {/* AI Cited Answer Card */}
                  <div className="rounded-2xl rounded-tl-md bg-white border border-emerald-200 p-4 shadow-sm space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider bg-emerald-600 text-white px-2 py-0.5 rounded-md">
                          <Sparkles className="w-3 h-3" />
                          Cited AI • {item.lang.toUpperCase()}
                        </span>
                        {activeVoiceName && (
                          <span className="text-[10px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                            🔊 {activeVoiceName}
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          isSpeaking
                            ? stopSpeaking()
                            : speakText(item.plainReply, item.lang, item.englishSpeech)
                        }
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 hover:text-emerald-900"
                      >
                        {isSpeaking ? (
                          <>
                            <VolumeX className="w-3.5 h-3.5" /> Stop
                          </>
                        ) : (
                          <>
                            <Volume2 className="w-3.5 h-3.5" /> Listen
                          </>
                        )}
                      </button>
                    </div>

                    <p className="text-xs sm:text-sm text-slate-800 leading-relaxed">
                      {renderBoldText(item.answer)}
                    </p>

                    {voiceFallbackNotice && item.lang !== "en" && (
                      <div className="text-[10px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-1.5 rounded-lg">
                        🔊 {voiceFallbackNotice}
                      </div>
                    )}

                    {/* Clickable Source Citations */}
                    {item.citations.length > 0 && (
                      <div className="pt-2.5 border-t border-slate-100 space-y-1.5">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                          <Link2 className="w-3 h-3 text-emerald-600" />
                          Sources Cited (Click to Open)
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {item.citations.map((cit, i) => (
                            <button
                              key={i}
                              type="button"
                              onClick={() => handleCitationClick(cit.targetTab)}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-[11px] font-bold text-emerald-900 transition"
                            >
                              <span>{cit.label}</span>
                              <span className="font-mono text-[9px] bg-white px-1.5 py-0.5 rounded border border-emerald-200 text-emerald-700">
                                {cit.refId}
                              </span>
                              <ArrowRight className="w-3 h-3 text-emerald-600" />
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              <div ref={scrollEndRef} />
            </div>
          )}

          {/* Quick Demo Questions */}
          <div className="pt-2">
            <div className="text-[10px] font-black uppercase tracking-wider text-slate-500 mb-2">
              Quick Demo Questions ({LANG_PILLS.find((l) => l.code === lang)?.label})
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {quickPrompts.map((p, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleAsk(p.query)}
                  className="text-left p-2.5 rounded-xl bg-white hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 text-xs font-bold text-slate-800 transition flex items-center gap-2"
                >
                  <span className="text-base shrink-0">{p.icon}</span>
                  <span className="line-clamp-2">{p.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Input Bar: Mic + Text + Send */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAsk(inputText);
          }}
          className="p-3 sm:p-4 bg-white border-t border-slate-200 flex items-center gap-2 shrink-0"
        >
          <button
            type="button"
            onClick={toggleListening}
            className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 transition shadow-sm ${
              isListening
                ? "bg-rose-600 text-white animate-pulse ring-4 ring-rose-200"
                : "bg-emerald-600 hover:bg-emerald-700 text-white"
            }`}
            title="Speak in selected language"
          >
            {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>

          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={
              isListening
                ? "Listening... speak now"
                : "Type or speak a question (crop, buyer, vehicle...)"
            }
            className="flex-1 min-w-0 px-4 py-3 rounded-2xl bg-slate-100 border border-slate-200 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
          />

          <button
            type="submit"
            className="w-11 h-11 rounded-2xl bg-slate-900 hover:bg-emerald-600 text-white flex items-center justify-center shrink-0 transition"
            title="Send question"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
