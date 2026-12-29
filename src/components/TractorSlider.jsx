import React, { useRef, useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

/**
 * Custom detailed green & yellow tractor SVG inspired by the user's reference image.
 */
function TractorIcon({ className = "", direction = "forward", moving = false }) {
  return (
    <svg
      viewBox="0 0 88 54"
      className={`${className} transition-transform duration-150 ${moving ? "tractor-bob" : ""}`}
      style={{
        transform: direction === "backward" ? "scaleX(-1)" : "scaleX(1)",
        overflow: "visible",
      }}
      aria-hidden="true"
    >
      {/* Green speed streak lines trailing behind the tractor */}
      <g className={`transition-opacity duration-200 ${moving ? "opacity-100" : "opacity-85"}`}>
        <polygon points="-28,11 -2,13 -2,10" fill="url(#speedGrad)" />
        <polygon points="-40,21 2,23 2,19" fill="url(#speedGrad)" />
        <polygon points="-32,31 0,33 0,30" fill="url(#speedGrad)" />
        <polygon points="-22,40 4,41 4,39" fill="url(#speedGrad)" />
      </g>

      <defs>
        <linearGradient id="speedGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#16a34a" stopOpacity="0" />
          <stop offset="55%" stopColor="#22c55e" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#15803d" stopOpacity="0.95" />
        </linearGradient>
        <linearGradient id="bodyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#22c55e" />
          <stop offset="55%" stopColor="#15803d" />
          <stop offset="100%" stopColor="#14532d" />
        </linearGradient>
        <linearGradient id="glassGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#e0f2fe" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#64748b" stopOpacity="0.8" />
        </linearGradient>
      </defs>

      {/* Exhaust stack */}
      <rect x="61" y="9" width="3.5" height="16" rx="1.2" fill="#1e293b" />
      <rect x="60" y="7" width="5" height="3" rx="1" fill="#0f172a" />

      {/* Cab roof & pillars */}
      <rect x="11" y="3" width="31" height="4.5" rx="2.2" fill="#16a34a" stroke="#14532d" strokeWidth="1" />
      <path d="M13 7.5 L15 24 L39 24 L38 7.5 Z" fill="url(#glassGrad)" stroke="#14532d" strokeWidth="2.2" strokeLinejoin="round" />
      <line x1="27" y1="7.5" x2="27" y2="24" stroke="#14532d" strokeWidth="2" />
      {/* Driver seat hint */}
      <rect x="18" y="15" width="7" height="9" rx="1.5" fill="#334155" />

      {/* Engine hood & yellow stripe */}
      <path d="M38 18 L73 21 Q78 21.5 79 26 L79 34 L38 35 Z" fill="url(#bodyGrad)" stroke="#14532d" strokeWidth="1" />
      <rect x="39" y="25" width="39" height="3" rx="1" fill="#facc15" />
      {/* Headlight & grill */}
      <rect x="75" y="24" width="4" height="8" rx="1" fill="#1e293b" />
      <circle cx="78.5" cy="23.5" r="2.2" fill="#fef08a" stroke="#ca8a04" strokeWidth="0.8" />
      {/* Engine vents */}
      <line x1="56" y1="21.5" x2="66" y2="22" stroke="#052e16" strokeWidth="1.2" />
      <line x1="56" y1="29.5" x2="66" y2="29.5" stroke="#052e16" strokeWidth="1.2" />

      {/* Chassis underbody */}
      <rect x="14" y="31" width="58" height="7" rx="2" fill="#1e293b" />

      {/* Rear fender */}
      <path d="M4 29 Q14 14 34 22 L36 30 L8 31 Z" fill="url(#bodyGrad)" stroke="#14532d" strokeWidth="1" />

      {/* Big rear wheel */}
      <g>
        <circle cx="22" cy="36" r="14" fill="#111827" stroke="#030712" strokeWidth="1.5" />
        <circle cx="22" cy="36" r="11.2" fill="none" stroke="#374151" strokeWidth="2.2" strokeDasharray="3.4 2.6" />
        <circle cx="22" cy="36" r="8.2" fill="#facc15" stroke="#a16207" strokeWidth="1.2" />
        <circle cx="22" cy="36" r="3" fill="#ca8a04" />
        <circle cx="22" cy="36" r="1.4" fill="#713f12" />
      </g>

      {/* Front wheel */}
      <g>
        <circle cx="70" cy="40" r="10" fill="#111827" stroke="#030712" strokeWidth="1.5" />
        <circle cx="70" cy="40" r="7.8" fill="none" stroke="#374151" strokeWidth="1.8" strokeDasharray="2.6 2.2" />
        <circle cx="70" cy="40" r="5.2" fill="#facc15" stroke="#a16207" strokeWidth="1" />
        <circle cx="70" cy="40" r="1.8" fill="#713f12" />
      </g>
    </svg>
  );
}

/**
 * Interactive glossy white + green gradient Tractor Range Slider
 * with forward/backward direction flipping and step arrows.
 */
export default function TractorSlider({
  value,
  min = 0,
  max = 100,
  step = 1,
  onChange,
  size = "md",
  showArrows = true,
  ariaLabel = "Adjust value",
  className = "",
}) {
  const prevValRef = useRef(value);
  const [direction, setDirection] = useState("forward");
  const [isMoving, setIsMoving] = useState(false);
  const timerRef = useRef(null);

  const numericMin = Number(min);
  const numericMax = Number(max);
  const numericStep = Number(step);
  const numericVal = Number(value);
  const span = Math.max(1, numericMax - numericMin);
  const pct = Math.max(0, Math.min(100, ((numericVal - numericMin) / span) * 100));

  useEffect(() => {
    if (numericVal !== prevValRef.current) {
      setDirection(numericVal >= prevValRef.current ? "forward" : "backward");
      prevValRef.current = numericVal;
      setIsMoving(true);
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setIsMoving(false), 320);
    }
    return () => clearTimeout(timerRef.current);
  }, [numericVal]);

  const handleStep = (delta) => {
    const next = Math.max(numericMin, Math.min(numericMax, Number((numericVal + delta).toFixed(4))));
    if (next !== numericVal) {
      setDirection(delta >= 0 ? "forward" : "backward");
      onChange(next);
    }
  };

  const trackHeight = size === "sm" ? "h-5" : "h-7";
  const tractorSize = size === "sm" ? "w-11 h-7 -top-2.5" : "w-14 h-9 -top-3.5";
  const arrowSize = size === "sm" ? "w-5 h-5" : "w-6 h-6";

  return (
    <div className={`relative w-full select-none pt-3 pb-2 ${className}`}>
      {/* Soft misty glow/cloud shadow base matching reference */}
      <div
        className="pointer-events-none absolute left-1 right-1 bottom-0 h-3 rounded-full blur-md opacity-70"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(255,255,255,0.95) 0%, rgba(226,232,240,0.65) 55%, transparent 100%)",
        }}
      />

      <div className="relative flex items-center gap-1.5">
        {showArrows && (
          <button
            type="button"
            onClick={() => handleStep(-numericStep)}
            aria-label="Decrease"
            disabled={numericVal <= numericMin}
            className={`${arrowSize} rounded-full bg-slate-900/80 hover:bg-emerald-600 disabled:opacity-35 text-white flex items-center justify-center shadow-md border border-white/30 transition shrink-0 active:scale-90 z-20`}
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
        )}

        {/* Glossy white rounded pill track */}
        <div
          className={`relative flex-1 ${trackHeight} rounded-full bg-gradient-to-b from-slate-100 via-white to-slate-200 border border-white/90 shadow-[inset_0_2px_4px_rgba(15,23,42,0.16),0_4px_12px_rgba(15,23,42,0.14)] overflow-visible`}
        >
          {/* Green-to-white dynamic speed gradient fill */}
          <div className="absolute inset-[2px] rounded-full overflow-hidden pointer-events-none">
            <div
              className="h-full rounded-full transition-all duration-150 ease-out"
              style={{
                width: `${Math.max(4, pct)}%`,
                background:
                  "linear-gradient(90deg, #15803d 0%, #16a34a 45%, #4ade80 78%, rgba(255,255,255,0.92) 100%)",
                boxShadow: "0 0 10px rgba(34, 197, 94, 0.45)",
              }}
            />
          </div>

          {/* Gloss highlight strip */}
          <div className="pointer-events-none absolute top-[2px] left-2 right-2 h-[35%] rounded-full bg-gradient-to-b from-white/80 to-transparent" />

          {/* Animated Green & Yellow Tractor Thumb */}
          <div
            className={`pointer-events-none absolute ${tractorSize} z-10 transition-all duration-150 ease-out drop-shadow-[0_4px_6px_rgba(0,0,0,0.28)]`}
            style={{
              left: `calc(${pct}% - ${size === "sm" ? 22 : 28}px)`,
            }}
          >
            <TractorIcon className="w-full h-full" direction={direction} moving={isMoving} />
          </div>

          {/* Accessible range input overlaid for smooth touch & drag */}
          <input
            type="range"
            min={numericMin}
            max={numericMax}
            step={numericStep}
            value={numericVal}
            aria-label={ariaLabel}
            onChange={(e) => {
              const next = Number(e.target.value);
              setDirection(next >= numericVal ? "forward" : "backward");
              onChange(next);
            }}
            className="absolute inset-0 w-full h-full opacity-0 cursor-grab active:cursor-grabbing z-20 m-0"
          />
        </div>

        {showArrows && (
          <button
            type="button"
            onClick={() => handleStep(numericStep)}
            aria-label="Increase"
            disabled={numericVal >= numericMax}
            className={`${arrowSize} rounded-full bg-slate-900/80 hover:bg-emerald-600 disabled:opacity-35 text-white flex items-center justify-center shadow-md border border-white/30 transition shrink-0 active:scale-90 z-20`}
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}

/**
 * Compact Tractor progress indicator for buyer fulfillment bars, etc.
 */
export function TractorProgressBar({ pct = 0, className = "" }) {
  const safePct = Math.max(0, Math.min(100, Number(pct) || 0));
  return (
    <div className={`relative w-full pt-2 pb-0.5 ${className}`}>
      <div className="relative h-3 rounded-full bg-gradient-to-b from-slate-100 via-white to-slate-200 border border-slate-200 shadow-inner overflow-visible">
        <div className="absolute inset-[1px] rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500 ease-out"
            style={{
              width: `${Math.max(4, safePct)}%`,
              background:
                "linear-gradient(90deg, #15803d 0%, #22c55e 60%, #86efac 90%, rgba(255,255,255,0.9) 100%)",
            }}
          />
        </div>
        <div
          className="pointer-events-none absolute -top-2.5 w-8 h-5 transition-all duration-500 ease-out drop-shadow"
          style={{ left: `calc(${safePct}% - 16px)` }}
        >
          <TractorIcon className="w-full h-full" direction="forward" moving={false} />
        </div>
      </div>
    </div>
  );
}

/**
 * Slim global Tractor Scroll Tracker mounted under the sticky header bar.
 * Glides forward as you scroll down and flips backward when scrolling up!
 */
export function TractorScrollTracker() {
  const [pct, setPct] = useState(0);
  const [direction, setDirection] = useState("forward");
  const [moving, setMoving] = useState(false);
  const lastYRef = useRef(0);
  const timerRef = useRef(null);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY || document.documentElement.scrollTop || 0;
      const docHeight =
        document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const nextPct = docHeight > 0 ? Math.min(100, Math.max(0, (y / docHeight) * 100)) : 0;

      if (y !== lastYRef.current) {
        setDirection(y > lastYRef.current ? "forward" : "backward");
        lastYRef.current = y;
        setMoving(true);
        clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => setMoving(false), 260);
      }
      setPct(nextPct);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      clearTimeout(timerRef.current);
    };
  }, []);

  return (
    <div className="relative w-full h-2.5 bg-gradient-to-b from-slate-200/80 to-white/95 border-t border-slate-200/60 overflow-visible">
      <div className="absolute inset-0 overflow-hidden">
        <div
          className="h-full transition-all duration-100 ease-out"
          style={{
            width: `${Math.max(2, pct)}%`,
            background:
              "linear-gradient(90deg, #15803d 0%, #22c55e 55%, #86efac 86%, rgba(255,255,255,0.95) 100%)",
          }}
        />
      </div>
      <div
        className="pointer-events-none absolute -top-3.5 w-10 h-6 transition-all duration-100 ease-out drop-shadow-[0_2px_4px_rgba(0,0,0,0.28)]"
        style={{
          left: `clamp(0px, calc(${pct}% - 20px), calc(100% - 40px))`,
        }}
      >
        <TractorIcon className="w-full h-full" direction={direction} moving={moving} />
      </div>
    </div>
  );
}
