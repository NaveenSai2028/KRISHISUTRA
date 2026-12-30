import React, { useMemo } from "react";
import { TrendingUp, TrendingDown, Clock, Database } from "lucide-react";

const DAYS = ["Day -6", "Day -5", "Day -4", "Day -3", "Day -2", "Yesterday", "Today"];

// Deterministic 7-day illustrative trend curve anchored to the crop's live mandi rate
function buildHistory(cropId, currentRate) {
  let seed = 0;
  for (let i = 0; i < cropId.length; i++) seed += cropId.charCodeAt(i) * (i + 3);
  const factors = [-0.06, -0.04, -0.055, -0.02, -0.03, -0.01, 0];
  return DAYS.map((day, idx) => {
    const wobble = idx === 6 ? 0 : (((seed + idx * 17) % 9) - 4) * 0.008;
    const rate = Math.round(currentRate * (1 + factors[idx] + wobble));
    return { day, rate };
  });
}

export default function CropPriceChart({ crop, liveRate, lastUpdated }) {
  const history = useMemo(
    () => buildHistory(crop?.id || "tomato", Number(liveRate) || crop?.avgPrice || 2000),
    [crop?.id, crop?.avgPrice, liveRate]
  );

  const rates = history.map((h) => h.rate);
  const minVal = Math.min(...rates);
  const maxVal = Math.max(...rates);
  const avgVal = Math.round(rates.reduce((a, b) => a + b, 0) / rates.length);
  const span = Math.max(1, maxVal - minVal);
  const deltaPct = (((rates[6] - rates[0]) / Math.max(1, rates[0])) * 100).toFixed(1);
  const isUp = Number(deltaPct) >= 0;

  // SVG chart coordinates
  const W = 620;
  const H = 160;
  const padX = 36;
  const padY = 22;
  const pts = history.map((h, i) => {
    const x = padX + (i / (history.length - 1)) * (W - padX * 2);
    const y = padY + (1 - (h.rate - minVal) / span) * (H - padY * 2);
    return { ...h, x, y };
  });

  const linePath = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
  const areaPath = `${linePath} L ${pts[pts.length - 1].x.toFixed(1)} ${H - padY + 8} L ${pts[0].x.toFixed(1)} ${H - padY + 8} Z`;

  return (
    <div className="ks-card rounded-3xl p-4 sm:p-5 space-y-3 border border-emerald-200/80">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-lg">{crop?.emoji}</span>
            <h4 className="font-black text-slate-900 text-sm sm:text-base">
              {crop?.name} — 7-Day Historical Price Trend
            </h4>
            <span
              className={`inline-flex items-center gap-1 text-[10px] font-black px-2 py-0.5 rounded-full ${
                isUp ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"
              }`}
            >
              {isUp ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
              {isUp ? `+${deltaPct}%` : `${deltaPct}%`} (7d)
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 mt-1">
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3 h-3 text-emerald-600" />
              Updated: <strong className="text-slate-700">{lastUpdated}</strong>
            </span>
            <span className="inline-flex items-center gap-1">
              <Database className="w-3 h-3 text-amber-600" />
              Source: Sample Mandi Feed (Simulated Demo)
            </span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 text-center shrink-0">
          <div className="px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-[9px] font-bold uppercase text-slate-400">7d Low</div>
            <div className="text-xs font-black text-slate-800">₹{minVal.toLocaleString()}</div>
          </div>
          <div className="px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-[9px] font-bold uppercase text-slate-400">7d Avg</div>
            <div className="text-xs font-black text-slate-800">₹{avgVal.toLocaleString()}</div>
          </div>
          <div className="px-2.5 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200">
            <div className="text-[9px] font-bold uppercase text-emerald-700">7d High</div>
            <div className="text-xs font-black text-emerald-800">₹{maxVal.toLocaleString()}</div>
          </div>
        </div>
      </div>

      {/* Responsive SVG Area Chart */}
      <div className="w-full overflow-x-auto no-scrollbar">
        <svg viewBox={`0 0 ${W} ${H + 20}`} className="w-full min-w-[340px] h-44 block" aria-label={`${crop?.name} 7 day price chart`}>
          <defs>
            <linearGradient id="priceAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          {/* Horizontal grid lines */}
          {[0, 0.5, 1].map((g) => {
            const gy = padY + g * (H - padY * 2);
            return (
              <line key={g} x1={padX} y1={gy} x2={W - padX} y2={gy} stroke="#e2e8f0" strokeDasharray="4 4" />
            );
          })}
          {/* Area fill */}
          <path d={areaPath} fill="url(#priceAreaGrad)" />
          {/* Trend line */}
          <path d={linePath} fill="none" stroke="#059669" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          {/* Points & labels */}
          {pts.map((p, idx) => (
            <g key={p.day}>
              <circle
                cx={p.x}
                cy={p.y}
                r={idx === pts.length - 1 ? 5.5 : 3.5}
                fill={idx === pts.length - 1 ? "#f59e0b" : "#059669"}
                stroke="#ffffff"
                strokeWidth="2"
              />
              <text x={p.x} y={p.y - 10} textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#0f172a">
                ₹{p.rate}
              </text>
              <text x={p.x} y={H + 10} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#64748b">
                {p.day}
              </text>
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}
