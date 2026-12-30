import React, { useEffect, useState, useMemo } from "react";
import {
  MapPin,
  Navigation,
  PhoneCall,
  Play,
  Pause,
  Share2,
  CheckCircle2,
  Clock,
  Gauge,
  ShieldCheck,
  X,
  Truck,
} from "lucide-react";
import TractorSlider from "./TractorSlider";

const STAGES = [
  { key: "Requested", label: "Requested", minPct: 0 },
  { key: "Driver Assigned", label: "Accepted", minPct: 8 },
  { key: "Heading to Pickup", label: "To Pickup", minPct: 22 },
  { key: "Goods Loaded", label: "In Transit", minPct: 45 },
  { key: "Near Destination", label: "Near Hub", minPct: 80 },
  { key: "Received", label: "Delivered", minPct: 100 },
];

function statusFromProgress(pct) {
  if (pct >= 100) return "Received";
  if (pct >= 80) return "Near Destination";
  if (pct >= 45) return "Goods Loaded";
  if (pct >= 22) return "Heading to Pickup";
  if (pct >= 5) return "Driver Assigned";
  return "Requested";
}

function vehicleEmoji(type = "") {
  const t = type.toLowerCase();
  if (t.includes("eicher")) return "🚚";
  if (t.includes("tractor")) return "🚜";
  if (t.includes("bolero")) return "🛻";
  return "🚐";
}

// Quadratic bezier interpolation along the map highway curve
function getPointOnRoute(t) {
  const p0 = { x: 112, y: 205 }; // Pickup Farm Gate
  const p1 = { x: 345, y: 68 };  // Highway curve control point
  const p2 = { x: 590, y: 150 }; // Buyer / Mandi Destination
  const u = 1 - t;
  return {
    x: u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x,
    y: u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y,
  };
}

export default function LiveVehicleTracker({
  booking,
  onUpdateTracking,
  onMarkDelivered,
  onCancel,
  onClose,
}) {
  const initialPct =
    booking.status === "Received"
      ? 100
      : booking.status === "Requested"
      ? 0
      : Number(booking.trackingProgress) || 18;

  const [progress, setProgress] = useState(initialPct);
  const [simulating, setSimulating] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const synced =
      booking.status === "Received"
        ? 100
        : booking.status === "Requested"
        ? 0
        : Number(booking.trackingProgress) || 18;
    setProgress(synced);
    if (booking.status === "Received" || booking.status === "Cancelled") {
      setSimulating(false);
    }
  }, [booking.id, booking.status, booking.trackingProgress]);

  // Smooth auto-simulation like Rapido live tracking
  useEffect(() => {
    if (!simulating || booking.status === "Received" || booking.status === "Cancelled") {
      return;
    }
    const timer = setInterval(() => {
      setProgress((prev) => {
        const next = Math.min(100, prev + 4);
        const nextStatus = statusFromProgress(next);
        if (next >= 100) {
          setSimulating(false);
          onMarkDelivered?.(booking.id);
        } else {
          onUpdateTracking?.(booking.id, {
            status: nextStatus,
            trackingProgress: next,
          });
        }
        return next;
      });
    }, 900);
    return () => clearInterval(timer);
  }, [simulating, booking.id, booking.status, onMarkDelivered, onUpdateTracking]);

  const isDone = booking.status === "Received" || progress >= 100;
  const isCancelled = booking.status === "Cancelled";
  const isRequested = booking.status === "Requested" && progress < 5;

  const t = Math.max(0, Math.min(1, progress / 100));
  const pos = useMemo(() => getPointOnRoute(t), [t]);
  const totalDist = Math.max(4, Number(booking.distanceKm) || 28);
  const distLeft = Math.max(0, Number(((1 - t) * totalDist).toFixed(1)));
  const speedKmh = isDone || isCancelled || isRequested ? 0 : Math.round(36 + (Math.sin(t * Math.PI) * 14));
  const etaMins = isDone ? 0 : Math.max(1, Math.round((distLeft / Math.max(25, speedKmh || 38)) * 60));

  const currentStageIdx = useMemo(() => {
    if (isDone) return 5;
    if (isRequested) return 0;
    let idx = 1;
    STAGES.forEach((s, i) => {
      if (progress >= s.minPct) idx = i;
    });
    return idx;
  }, [isDone, isRequested, progress]);

  const handleManualScrub = (val) => {
    setSimulating(false);
    setProgress(val);
    if (val >= 100) {
      onMarkDelivered?.(booking.id);
    } else {
      onUpdateTracking?.(booking.id, {
        status: statusFromProgress(val),
        trackingProgress: val,
      });
    }
  };

  const handleAcceptRequest = () => {
    setProgress(15);
    onUpdateTracking?.(booking.id, {
      status: "Driver Assigned",
      trackingProgress: 15,
    });
  };

  const handleShare = () => {
    const msg = `KrishiSutra Live Track (${booking.bookingCode})\n${booking.vehicleType} • ${booking.driverName} (${booking.plate})\n${booking.pickupLocation || "Farm Gate"} → ${booking.destination}\nStatus: ${STAGES[currentStageIdx].label} (${Math.round(progress)}%)\nETA: ${isDone ? "Delivered" : `${etaMins} min (${distLeft} km left)`} | OTP: ${booking.otp}`;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(msg).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Approximate path dashoffset for green trail
  const totalPathLen = 540;
  const dashOffset = Math.max(0, totalPathLen * (1 - t));

  return (
    <div className="rounded-3xl overflow-hidden bg-white border-2 border-emerald-500/50 shadow-2xl animate-fade-up">
      {/* TOP RAPIDO-STYLE LIVE HEADER */}
      <div className="bg-gradient-to-r from-[#062118] via-[#0b3a2b] to-[#0f513c] text-white px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider bg-emerald-400/20 text-emerald-200 border border-emerald-300/30 px-2.5 py-0.5 rounded-full">
              <span className={`w-2 h-2 rounded-full ${isDone ? "bg-emerald-300" : isCancelled ? "bg-rose-400" : "bg-emerald-400 ks-live-dot"}`} />
              {isDone ? "Delivered" : isCancelled ? "Cancelled" : simulating ? "Live Tracking" : "Rapido-Style Live Track"}
            </span>
            <span className="text-[11px] font-mono text-amber-300 font-bold">
              {booking.bookingCode} • OTP: {booking.otp}
            </span>
          </div>
          <h3 className="text-base sm:text-xl font-black truncate">
            {booking.pickupLocation || "Farm Gate"} → {booking.destination}
          </h3>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold transition"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>{copied ? "Copied!" : "Share"}</span>
          </button>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 transition"
              aria-label="Close tracker"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* LIVE INTERACTIVE ROUTE MAP */}
      <div className="relative bg-[#eef5ee] overflow-hidden border-b border-slate-200">
        {/* Simulated GPS Badge */}
        <div className="absolute top-3 left-3 z-10 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur border border-slate-200 shadow-sm text-[10px] font-black text-slate-700">
          <Navigation className="w-3 h-3 text-emerald-600" />
          <span>Simulated Live GPS Demo</span>
        </div>

        {/* Live ETA Floating Card (Rapido-style) */}
        <div className="absolute top-3 right-3 z-10 rounded-2xl bg-slate-900/92 text-white px-3.5 py-2 shadow-lg border border-white/15 text-right">
          <div className="text-[10px] font-bold uppercase text-amber-300 tracking-wider">
            {isDone ? "Arrived" : isRequested ? "Awaiting Driver" : "ETA"}
          </div>
          <div className="text-lg sm:text-xl font-black leading-none mt-0.5 tabular-nums">
            {isDone ? "Done ✓" : isRequested ? "--" : `${etaMins} min`}
          </div>
          <div className="text-[10px] text-emerald-200 mt-0.5">
            {isDone ? "0 km left" : `${distLeft} km left`}
          </div>
        </div>

        <svg viewBox="0 0 700 275" className="w-full h-[230px] sm:h-[290px] block" aria-label="Live vehicle route tracking map">
          <defs>
            <linearGradient id="routeActiveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#059669" />
              <stop offset="100%" stopColor="#f59e0b" />
            </linearGradient>
            <filter id="pinShadow" x="-30%" y="-30%" width="160%" height="160%">
              <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#0f172a" floodOpacity="0.24" />
            </filter>
          </defs>

          {/* Subtle green terrain & farm parcels */}
          <rect x="0" y="0" width="700" height="275" fill="#eaf3ec" />
          <path d="M-10,60 Q140,20 260,85 T540,40 T720,90 L720,-10 L-10,-10 Z" fill="#dcece0" />
          <path d="M-10,235 Q190,175 380,245 T720,205 L720,285 L-10,285 Z" fill="#d7e8dc" />

          {/* Secondary regional grid roads */}
          <g stroke="#ffffff" strokeWidth="6" fill="none" opacity="0.8">
            <path d="M40,275 L155,0" />
            <path d="M270,275 L310,0" />
            <path d="M490,275 L465,0" />
            <path d="M0,130 Q350,155 700,108" />
          </g>
          <g stroke="#cbd5e1" strokeWidth="1" strokeDasharray="5 6" fill="none" opacity="0.55">
            <path d="M40,275 L155,0" />
            <path d="M270,275 L310,0" />
            <path d="M490,275 L465,0" />
          </g>

          {/* Subtle town / landmark labels */}
          <g fill="#475569" fontSize="10" fontWeight="700" opacity="0.72">
            <text x="58" y="96">Palamaner NH-69</text>
            <text x="275" y="48">Bangarupalyam</text>
            <text x="455" y="220">Chittoor Bypass</text>
          </g>

          {/* Main route casing (road shadow) */}
          <path
            d="M 112 205 Q 345 68 590 150"
            fill="none"
            stroke="#94a3b8"
            strokeWidth="12"
            strokeLinecap="round"
            opacity="0.35"
          />
          {/* Upcoming route dashed road */}
          <path
            d="M 112 205 Q 345 68 590 150"
            fill="none"
            stroke="#ffffff"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <path
            d="M 112 205 Q 345 68 590 150"
            fill="none"
            stroke="#64748b"
            strokeWidth="2.5"
            strokeDasharray="7 8"
            opacity="0.55"
          />

          {/* Completed live emerald-gold progress trail */}
          <path
            d="M 112 205 Q 345 68 590 150"
            fill="none"
            stroke="url(#routeActiveGrad)"
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray={totalPathLen}
            strokeDashoffset={dashOffset}
            style={{ transition: "stroke-dashoffset 0.7s ease-out" }}
          />

          {/* PICKUP PIN (A) */}
          <g transform="translate(112, 205)" filter="url(#pinShadow)">
            <circle r="14" fill="#059669" stroke="#ffffff" strokeWidth="3" />
            <text textAnchor="middle" dy="4" fill="#ffffff" fontSize="11" fontWeight="900">A</text>
          </g>
          <g transform="translate(112, 232)">
            <rect x="-64" y="0" width="128" height="21" rx="10" fill="#062118" opacity="0.88" />
            <text textAnchor="middle" y="14" fill="#ffffff" fontSize="10" fontWeight="800">
              {(booking.pickupLocation || "Farm Gate").slice(0, 18)}
            </text>
          </g>

          {/* DESTINATION PIN (B) */}
          <g transform="translate(590, 150)" filter="url(#pinShadow)">
            <circle r="14" fill="#d97706" stroke="#ffffff" strokeWidth="3" />
            <text textAnchor="middle" dy="4" fill="#ffffff" fontSize="11" fontWeight="900">B</text>
          </g>
          <g transform="translate(590, 177)">
            <rect x="-72" y="0" width="144" height="21" rx="10" fill="#0f172a" opacity="0.9" />
            <text textAnchor="middle" y="14" fill="#fde68a" fontSize="10" fontWeight="800">
              {(booking.destination || "Mandi / Buyer").slice(0, 20)}
            </text>
          </g>

          {/* MOVING LIVE VEHICLE MARKER */}
          <g
            transform={`translate(${pos.x}, ${pos.y})`}
            style={{ transition: "transform 0.75s cubic-bezier(0.22, 1, 0.36, 1)" }}
          >
            {!isDone && !isCancelled && (
              <circle r="24" fill="#10b981" opacity="0.22" className="animate-ping" />
            )}
            <circle r="19" fill="#ffffff" stroke="#059669" strokeWidth="3.2" filter="url(#pinShadow)" />
            <text textAnchor="middle" dy="6" fontSize="19">
              {vehicleEmoji(booking.vehicleType)}
            </text>
            {/* Speed badge */}
            {!isDone && !isCancelled && !isRequested && (
              <g transform="translate(0, -31)">
                <rect x="-27" y="-11" width="54" height="17" rx="8" fill="#062118" />
                <text textAnchor="middle" y="1" fill="#6ee7b7" fontSize="9.5" fontWeight="800">
                  {speedKmh} km/h
                </text>
              </g>
            )}
          </g>
        </svg>
      </div>

      {/* LIVE STAGE TIMELINE */}
      <div className="p-4 sm:p-6 space-y-5">
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
          {STAGES.map((stage, i) => {
            const reached = i <= currentStageIdx && !isCancelled;
            const current = i === currentStageIdx && !isCancelled;
            return (
              <div key={stage.key} className="flex flex-col items-center text-center gap-1">
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-black transition ${
                    current
                      ? "bg-amber-400 text-slate-950 ring-4 ring-amber-200"
                      : reached
                      ? "bg-emerald-600 text-white"
                      : "bg-slate-200 text-slate-500"
                  }`}
                >
                  {reached && !current ? "✓" : i + 1}
                </div>
                <span
                  className={`text-[10px] font-extrabold leading-tight ${
                    current ? "text-amber-700" : reached ? "text-emerald-800" : "text-slate-400"
                  }`}
                >
                  {stage.label}
                </span>
              </div>
            );
          })}
        </div>

        {/* DRIVER INFO + LIVE STATS */}
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-2xl flex items-center justify-center shrink-0">
              {vehicleEmoji(booking.vehicleType)}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="font-black text-slate-900 text-sm sm:text-base truncate">
                  {booking.driverName || "Waiting for nearby driver"}
                </span>
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              </div>
              <div className="text-xs text-slate-600 flex items-center gap-2 flex-wrap">
                <span className="font-bold">{booking.vehicleType}</span>
                <span>•</span>
                <span className="font-mono font-bold text-slate-800">{booking.plate}</span>
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                {booking.qtyQtl} Qtl {booking.cropName} • Fare: <strong className="text-emerald-700">₹{Number(booking.fare || 0).toLocaleString()}</strong>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-bold shrink-0">
            <div className="px-3 py-2 rounded-xl bg-white border border-slate-200 flex items-center gap-1.5">
              <Gauge className="w-3.5 h-3.5 text-emerald-600" />
              <span>{speedKmh} km/h</span>
            </div>
            <div className="px-3 py-2 rounded-xl bg-white border border-slate-200 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-amber-600" />
              <span>{isDone ? "Arrived" : `${etaMins}m`}</span>
            </div>
            <a
              href={`tel:${booking.driverPhone}`}
              className="p-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white transition"
              title="Call driver"
            >
              <PhoneCall className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* SCRUB PROGRESS SLIDER (Uses KrishiSutra signature TractorSlider!) */}
        {!isCancelled && (
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-500">
              <span>Move Trip Progress Manually</span>
              <span className="text-emerald-700 font-black">{Math.round(progress)}% Complete</span>
            </div>
            <TractorSlider
              min={0}
              max={100}
              step={1}
              value={Math.round(progress)}
              ariaLabel="Live trip progress"
              onChange={handleManualScrub}
            />
          </div>
        )}

        {/* ACTION CONTROLS */}
        {!isCancelled && !isDone && (
          <div className="flex flex-wrap items-center gap-2">
            {isRequested ? (
              <button
                type="button"
                onClick={handleAcceptRequest}
                className="flex-1 min-w-[160px] py-2.5 px-4 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 text-xs font-black flex items-center justify-center gap-1.5 transition shadow"
              >
                <Truck className="w-4 h-4" />
                <span>Driver Accept Request</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setSimulating((s) => !s)}
                className="flex-1 min-w-[160px] py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-emerald-700 text-white text-xs font-black flex items-center justify-center gap-1.5 transition"
              >
                {simulating ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                <span>{simulating ? "Pause Live Simulation" : "Simulate Live Truck Move"}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => onMarkDelivered?.(booking.id)}
              className="py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black flex items-center gap-1.5 transition"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Mark Delivered</span>
            </button>

            <button
              type="button"
              onClick={() => onCancel?.(booking.id)}
              className="py-2.5 px-4 rounded-xl bg-white hover:bg-rose-50 border border-rose-300 text-rose-700 text-xs font-black transition"
            >
              Cancel Trip
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
