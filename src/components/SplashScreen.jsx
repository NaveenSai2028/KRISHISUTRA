import React, { useEffect, useState, useMemo } from "react";
import { Sprout, Sparkles, Store } from "lucide-react";

const QUOTES = [
  "Connecting Farmers Directly to Fair Markets",
  "Every Harvest Deserves Its True Value",
  "From Soil to Market — Zero Middlemen",
];

// Deterministic radial wave sparkle particles (tiny twinkling lights)
function buildSparkles() {
  const count = 28;
  return Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * Math.PI * 2 + (i % 2 === 0 ? 0.08 : -0.06);
    const ring = i % 3; // 3 concentric wave tiers
    const dist = ring === 0 ? 150 : ring === 1 ? 240 : 340;
    const tx = Math.round(Math.cos(angle) * dist);
    const ty = Math.round(Math.sin(angle) * (dist * 0.72));
    const size = i % 4 === 0 ? 7 : i % 3 === 0 ? 5 : 3.5;
    const delay = (ring * 0.09 + (i % 5) * 0.025).toFixed(3);
    const color =
      i % 3 === 0 ? "#fef08a" : i % 3 === 1 ? "#6ee7b7" : "#ffffff";
    const isStar = i % 5 === 0;
    return { id: i, tx, ty, size, delay, color, isStar };
  });
}

function FarmerBuyerHandshake({ isMerging }) {
  return (
    <div className="ks-splash-emblem relative w-full max-w-[340px] sm:max-w-[400px] mx-auto mb-5 px-2">
      {/* Subtle glowing aura behind handshake */}
      <div
        className={`pointer-events-none absolute inset-x-10 top-1/2 -translate-y-1/2 h-20 rounded-full bg-gradient-to-r from-emerald-400/25 via-amber-300/35 to-emerald-400/25 blur-2xl transition-all duration-700 ${
          isMerging ? "scale-150 opacity-100" : "opacity-90"
        }`}
      />

      <div className="relative flex items-center justify-between gap-2 sm:gap-3">
        {/* FARMER NODE — glides right into the center on merge */}
        <div
          className={`flex flex-col items-center gap-1.5 z-10 transition-all duration-700 ease-in-out ${
            isMerging ? "translate-x-[110px] scale-50 opacity-0" : "ks-hs-left"
          }`}
        >
          <div className="w-16 h-16 sm:w-[74px] sm:h-[74px] rounded-[22px] bg-gradient-to-br from-emerald-400/25 to-emerald-700/40 border border-emerald-300/45 backdrop-blur-md flex items-center justify-center shadow-[0_10px_28px_-6px_rgba(16,185,129,0.5)]">
            <svg viewBox="0 0 64 64" className="w-11 h-11 sm:w-12 sm:h-12" aria-hidden="true">
              <ellipse cx="32" cy="21" rx="20" ry="4.5" fill="#f59e0b" />
              <path d="M20 20 C20 11, 44 11, 44 20 Z" fill="#fbbf24" />
              <rect x="20" y="18" width="24" height="2.6" rx="1.2" fill="#065f46" />
              <circle cx="32" cy="29" r="8.5" fill="#fde68a" />
              <circle cx="29" cy="28.5" r="1" fill="#062118" />
              <circle cx="35" cy="28.5" r="1" fill="#062118" />
              <path d="M29 32.5 Q32 35 35 32.5" stroke="#065f46" strokeWidth="1.6" fill="none" strokeLinecap="round" />
              <path d="M14 54 C14 42, 22 39, 32 39 C42 39, 50 42, 50 54 Z" fill="#10b981" />
              <path d="M22 40 Q32 46 42 40" stroke="#fef3c7" strokeWidth="2.8" fill="none" strokeLinecap="round" />
              <circle cx="39" cy="48" r="3" fill="#065f46" />
              <path d="M39 48 Q42 45 43 48" stroke="#6ee7b7" strokeWidth="1.4" fill="none" />
            </svg>
          </div>
          <span className="text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider text-emerald-200">
            Farmer
          </span>
        </div>

        {/* LEFT CONNECTION LINE */}
        <div
          className={`relative flex-1 h-[2px] -mt-5 transition-opacity duration-300 ${
            isMerging ? "opacity-0" : "opacity-100"
          }`}
        >
          <div className="w-full h-full border-t-2 border-dashed border-emerald-300/45" />
          <div className="ks-hs-dot-left absolute -top-[4px] w-2.5 h-2.5 rounded-full bg-emerald-300 shadow-[0_0_10px_#6ee7b7]" />
        </div>

        {/* CENTRAL HANDSHAKE EMBLEM */}
        <div
          className={`relative -mt-5 z-10 flex flex-col items-center transition-all duration-700 ease-out ${
            isMerging ? "scale-125" : "scale-100"
          }`}
        >
          <div className="absolute -inset-2.5 rounded-full border border-amber-300/40 ks-splash-ring" />
          <div className="ks-hs-clasp w-16 h-16 sm:w-[76px] sm:h-[76px] rounded-full bg-gradient-to-br from-amber-300 via-yellow-200 to-emerald-300 text-[#051e16] flex items-center justify-center shadow-[0_14px_38px_-6px_rgba(251,191,36,0.65)] border-2 border-white/60">
            <svg viewBox="0 0 64 64" className="w-10 h-10 sm:w-12 sm:h-12" aria-hidden="true">
              <path d="M4 22 L15 22 L20 34 L8 38 Z" fill="#065f46" />
              <path d="M60 22 L49 22 L44 34 L56 38 Z" fill="#0f241b" />
              <path
                d="M15 24 L26 21 C29 20 33 21 36 24 L42 30 C44 32 42 35 39 34 L34 30 L28 33 L18 33 Z"
                fill="#f59e0b"
                stroke="#051e16"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              <path
                d="M49 24 L37 21 C34 20 30 22 27 25 L21 32 C19 34 21 37 24 36 L26 38 C25 40 27 42 29 41 L31 42 C31 44 33 45 35 43 L44 35 L49 33 Z"
                fill="#fde68a"
                stroke="#051e16"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              <path d="M27 36 L34 30 M30 40 L37 33 M33 43 L40 36" stroke="#b45309" strokeWidth="1.5" strokeLinecap="round" />
              <path d="M32 7 L33.4 11.2 L37.6 12.6 L33.4 14 L32 18.2 L30.6 14 L26.4 12.6 L30.6 11.2 Z" fill="#059669" />
            </svg>
          </div>
          <span
            className={`mt-1.5 text-[9px] font-black uppercase tracking-[0.14em] text-amber-200 whitespace-nowrap transition-opacity duration-300 ${
              isMerging ? "opacity-0" : "opacity-100"
            }`}
          >
            Direct Deal
          </span>
        </div>

        {/* RIGHT CONNECTION LINE */}
        <div
          className={`relative flex-1 h-[2px] -mt-5 transition-opacity duration-300 ${
            isMerging ? "opacity-0" : "opacity-100"
          }`}
        >
          <div className="w-full h-full border-t-2 border-dashed border-amber-300/45" />
          <div className="ks-hs-dot-right absolute -top-[4px] w-2.5 h-2.5 rounded-full bg-amber-300 shadow-[0_0_10px_#fcd34d]" />
        </div>

        {/* BUYER NODE — glides left into the center on merge */}
        <div
          className={`flex flex-col items-center gap-1.5 z-10 transition-all duration-700 ease-in-out ${
            isMerging ? "-translate-x-[110px] scale-50 opacity-0" : "ks-hs-right"
          }`}
        >
          <div className="w-16 h-16 sm:w-[74px] sm:h-[74px] rounded-[22px] bg-gradient-to-br from-amber-300/25 to-emerald-700/35 border border-amber-300/45 backdrop-blur-md flex items-center justify-center shadow-[0_10px_28px_-6px_rgba(251,191,36,0.45)]">
            <svg viewBox="0 0 64 64" className="w-11 h-11 sm:w-12 sm:h-12" aria-hidden="true">
              <path d="M22 25 C21 14, 43 14, 42 25 Z" fill="#1e293b" />
              <circle cx="32" cy="27" r="8.5" fill="#fed7aa" />
              <circle cx="29" cy="26.5" r="1" fill="#0f172a" />
              <circle cx="35" cy="26.5" r="1" fill="#0f172a" />
              <path d="M29 30.5 Q32 33 35 30.5" stroke="#0f172a" strokeWidth="1.6" fill="none" strokeLinecap="round" />
              <path d="M14 54 C14 42, 22 38, 32 38 C42 38, 50 42, 50 54 Z" fill="#0f241b" />
              <path d="M27 38 L32 48 L37 38 Z" fill="#f8fafc" />
              <path d="M31 40 L33 40 L34 50 L32 52 L30 50 Z" fill="#f59e0b" />
              <circle cx="43" cy="48" r="5" fill="#10b981" stroke="#051e16" strokeWidth="1.2" />
              <path d="M40.8 48 L42.4 49.6 L45.5 46.5" stroke="#fff" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <span className="text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider text-amber-200 flex items-center gap-0.5">
            <Store className="w-2.5 h-2.5" />
            Buyer
          </span>
        </div>
      </div>
    </div>
  );
}

export default function SplashScreen({ onFinish }) {
  // phase: "enter" (0-1.65s) -> "merge" (1.65-2.65s) -> done
  const [phase, setPhase] = useState("enter");
  const [quoteIdx] = useState(() => Math.floor(Math.random() * QUOTES.length));
  const sparkles = useMemo(() => buildSparkles(), []);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

    if (prefersReduced) {
      const quick = setTimeout(() => onFinish?.(), 500);
      return () => clearTimeout(quick);
    }

    const mergeTimer = setTimeout(() => setPhase("merge"), 1650);
    const doneTimer = setTimeout(() => onFinish?.(), 2720);

    return () => {
      clearTimeout(mergeTimer);
      clearTimeout(doneTimer);
    };
  }, [onFinish]);

  const handleSkip = () => {
    if (phase !== "merge") {
      setPhase("merge");
      setTimeout(() => onFinish?.(), 1050);
    }
  };

  const isMerging = phase === "merge";

  return (
    <div
      onClick={handleSkip}
      role="status"
      aria-label="KrishiSutra - Connecting Farmers"
      className={`fixed inset-0 z-[100] flex items-center justify-center overflow-hidden cursor-pointer select-none ${
        isMerging ? "pointer-events-none" : ""
      }`}
    >
      {/* FULL-SCREEN BACKDROP — softly dissolves out with the sparkle wave */}
      <div
        className={`absolute inset-0 flex items-center justify-center ks-splash-bg ${
          isMerging ? "ks-splash-merge-fade" : ""
        }`}
      >
        {/* Ambient emerald & amber background glows */}
        <div className="pointer-events-none absolute -top-24 -left-24 w-80 h-80 rounded-full bg-emerald-400/20 blur-3xl" />
        <div className="pointer-events-none absolute top-16 -right-16 w-80 h-80 rounded-full bg-amber-400/18 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 w-96 h-96 rounded-full bg-teal-400/15 blur-3xl" />

        {/* Subtle idle twinkling star dust */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {sparkles.slice(0, 12).map((s) => (
            <span
              key={`ambient-${s.id}`}
              className="absolute rounded-full ks-ambient-twinkle"
              style={{
                left: `calc(50% + ${Math.round(s.tx * 1.15)}px)`,
                top: `calc(50% + ${Math.round(s.ty * 1.25)}px)`,
                width: `${s.size}px`,
                height: `${s.size}px`,
                backgroundColor: s.color,
                boxShadow: `0 0 8px ${s.color}`,
                animationDelay: `${s.delay}s`,
              }}
            />
          ))}
        </div>

        {/* CENTER BRAND LOCKUP */}
        <div className="relative z-10 w-full flex flex-col items-center text-center px-5 max-w-xl">
          {/* Top Tag Pill */}
          <div
            className={`ks-splash-fade-1 inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/10 backdrop-blur-md border border-emerald-300/25 text-[10px] sm:text-[11px] font-extrabold uppercase tracking-[0.18em] text-emerald-200 mb-6 shadow-lg transition-all duration-500 ${
              isMerging ? "opacity-0 -translate-y-2 blur-[2px]" : "opacity-100"
            }`}
          >
            <Sparkles className="w-3 h-3 text-amber-300" />
            <span>Farm • Direct Market • Zero Middlemen</span>
          </div>

          {/* Farmer ↔ Buyer Handshake Visual (glides inward & merges!) */}
          <FarmerBuyerHandshake isMerging={isMerging} />

          {/* Brand Wordmark + Text — softly dissolves as wave expands */}
          <div
            className={`flex flex-col items-center transition-all duration-600 ease-out ${
              isMerging ? "opacity-0 scale-105 blur-[3px]" : "opacity-100 scale-100"
            }`}
          >
            <div className="ks-splash-fade-2 flex items-center justify-center gap-3">
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-white overflow-hidden shadow-[0_10px_28px_rgba(16,185,129,0.45)] ring-2 ring-amber-300/70 shrink-0 flex items-center justify-center">
                <img
                  src="/krishisutra-logo.webp"
                  alt="KrishiSutra Logo"
                  className="w-full h-full object-cover scale-[1.78]"
                />
              </div>
              <h1 className="text-4xl sm:text-5xl font-black tracking-[-0.03em] leading-none text-white drop-shadow-[0_6px_24px_rgba(0,0,0,0.45)]">
                Krishi
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 via-amber-200 to-emerald-300 ks-splash-shimmer">
                  Sutra
                </span>
              </h1>
            </div>

            <div className="ks-splash-fade-3 mt-2.5 flex items-center gap-3 text-sm sm:text-lg font-extrabold tracking-wide text-emerald-200">
              <span className="h-[1px] w-7 sm:w-10 bg-gradient-to-r from-transparent to-amber-300/80" />
              <span>Connecting Farmers</span>
              <span className="h-[1px] w-7 sm:w-10 bg-gradient-to-l from-transparent to-amber-300/80" />
            </div>

            <p className="ks-splash-fade-4 mt-2.5 text-xs sm:text-sm text-emerald-50/80 italic font-medium max-w-md leading-relaxed">
              “{QUOTES[quoteIdx]}”
            </p>

            <div className="ks-splash-fade-4 mt-6 w-48 sm:w-56 h-1 rounded-full bg-white/15 overflow-hidden">
              <div className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-amber-300 to-teal-300 ks-splash-progress" />
            </div>
          </div>
        </div>

        {/* Subtle Bottom Skip Hint */}
        <div
          className={`absolute bottom-6 left-1/2 -translate-x-1/2 z-10 text-[10px] font-semibold tracking-widest uppercase text-emerald-200/55 transition-opacity duration-300 ${
            isMerging ? "opacity-0" : "opacity-100"
          }`}
        >
          Tap anywhere to enter
        </div>
      </div>

      {/* SPARKLE WAVE MERGE BURST (concentric wave rings + tiny twinkling lights!) */}
      {isMerging && (
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center overflow-hidden">
          {/* Radiant soft flash bloom at the merge point */}
          <div className="absolute w-44 h-44 rounded-full ks-merge-flash" />

          {/* 3 Concentric shimmering wave rings */}
          <div className="absolute w-28 h-28 rounded-full border-2 border-amber-200/80 ks-wave-ring-1" />
          <div className="absolute w-28 h-28 rounded-full border-2 border-emerald-300/75 ks-wave-ring-2" />
          <div className="absolute w-28 h-28 rounded-full border border-white/70 ks-wave-ring-3" />

          {/* Tiny twinkling sparkle lights radiating outward in wave arcs */}
          {sparkles.map((s) => (
            <span
              key={s.id}
              className="absolute ks-sparkle-particle"
              style={{
                width: `${s.size}px`,
                height: `${s.size}px`,
                backgroundColor: s.color,
                borderRadius: s.isStar ? "2px" : "9999px",
                boxShadow: `0 0 ${s.size * 2.6}px ${s.color}, 0 0 ${s.size * 4}px rgba(254,240,138,0.55)`,
                "--tx": `${s.tx}px`,
                "--ty": `${s.ty}px`,
                animationDelay: `${s.delay}s`,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
