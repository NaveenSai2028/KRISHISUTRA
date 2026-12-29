import React, { useState } from "react";
import { 
  Clock, Ticket, AlertTriangle, CheckCircle2, 
  MapPin, BellRing, ArrowRight, TrendingUp, Scale, QrCode
} from "lucide-react";
import confetti from "canvas-confetti";
import { QUEUE_SLOTS, MANDIS } from "../data/mockData";
import { useLanguage } from "../context/LanguageContext";

export default function QueueIntelligence({ preselectedMandi }) {
  const { t } = useLanguage();

  const [selectedMandiId, setSelectedMandiId] = useState(preselectedMandi?.id || "madanapalle");
  const [selectedSlotId, setSelectedSlotId] = useState("slot-4");
  const [activeToken, setActiveToken] = useState({
    tokenNumber: "AP-GUN-042",
    slotTime: "12:00 PM - 02:00 PM",
    vehiclesAhead: 4,
    dynamicWaitMins: 22,
    gate: "Gate #3 (E-NAM Fast-Track)",
    status: "Confirmed",
  });

  const currentMandi = MANDIS.find(m => m.id === selectedMandiId) || MANDIS[0];

  const handleBookNewToken = (slot) => {
    setSelectedSlotId(slot.id);
    const randomTokenNum = `AP-${currentMandi.district.substring(0, 3).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`;
    setActiveToken({
      tokenNumber: randomTokenNum,
      slotTime: slot.time,
      vehiclesAhead: Math.floor(2 + Math.random() * 6),
      dynamicWaitMins: parseInt(slot.waitAvg) || 20,
      gate: "Gate #2 (Digital Weighbridge)",
      status: "Confirmed",
    });
    confetti({
      particleCount: 60,
      spread: 70,
      origin: { y: 0.6 }
    });
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Banner */}
      <div className="bg-gradient-to-br from-indigo-900 via-indigo-800 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 bg-indigo-400/20 border border-indigo-300/30 px-3.5 py-1.5 rounded-full text-xs font-semibold text-indigo-200 uppercase tracking-wide">
            <Clock className="w-3.5 h-3.5 text-indigo-300" />
            <span>Queue + Price Intelligence (USP 4)</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black">{t("queueHeading")}</h2>
          <p className="text-indigo-100/90 text-sm leading-relaxed">
            {t("queueSub")}
          </p>
        </div>

        {/* Mandi Selector */}
        <div className="bg-black/30 p-2 rounded-2xl border border-white/10 shrink-0">
          <select
            value={selectedMandiId}
            onChange={(e) => setSelectedMandiId(e.target.value)}
            className="bg-transparent text-white font-bold text-xs sm:text-sm focus:outline-none cursor-pointer"
          >
            {MANDIS.filter(m => m.distanceKm > 0).map(m => (
              <option key={m.id} value={m.id} className="bg-slate-900 text-white">
                {m.name} ({m.queueHours}h wait)
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* THE DILEMMA CARD: PRICE VS QUEUE DETENTION */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div>
            <div className="flex items-center gap-2 text-indigo-700 font-bold text-xs uppercase tracking-wider">
              <Scale className="w-4 h-4" />
              <span>Smart Trade-Off Intelligence</span>
            </div>
            <h3 className="text-xl font-black text-slate-900 mt-1">{t("dilemmaCardTitle")}</h3>
          </div>
          <span className="text-xs bg-amber-100 text-amber-900 font-bold px-3 py-1 rounded-full">
            AI Detention Analysis
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Option A: Congested High Rate */}
          <div className="p-5 rounded-2xl border-2 border-rose-200 bg-rose-50/40 relative">
            <div className="flex justify-between items-start mb-3">
              <div>
                <span className="text-xs font-bold text-rose-700 uppercase">Option A: Madanapalle Mega APMC (42 km)</span>
                <div className="text-lg font-black text-slate-900">₹2,150 / Quintal</div>
              </div>
              <span className="text-xs font-bold bg-rose-200 text-rose-900 px-2.5 py-0.5 rounded-full">
                3.2h Crate Rush
              </span>
            </div>

            <div className="space-y-1.5 text-xs text-slate-600 mb-4">
              <div className="flex justify-between">
                <span>Gross on 35 Qtl Tomato:</span>
                <span className="font-bold text-slate-800">₹75,250</span>
              </div>
              <div className="flex justify-between text-rose-700">
                <span>Truck Detention (3.2 hrs × ₹160/hr):</span>
                <span className="font-bold">-₹512</span>
              </div>
              <div className="flex justify-between text-rose-700">
                <span>Transport from Palamaner (42 km):</span>
                <span className="font-bold">-₹1,218</span>
              </div>
              <div className="flex justify-between text-rose-700">
                <span>APMC Cess (1%):</span>
                <span className="font-bold">-₹753</span>
              </div>
            </div>

            <div className="p-3 bg-white rounded-xl border border-rose-200 flex justify-between items-baseline">
              <span className="text-xs font-bold text-slate-700">Net Realized Cash:</span>
              <span className="text-lg font-black text-emerald-700">₹72,767</span>
            </div>
          </div>

          {/* Option B: Fast Track Local Palamaner */}
          <div className="p-5 rounded-2xl border-2 border-emerald-400 bg-emerald-50/40 relative shadow-md">
            <div className="absolute -top-3 right-4 bg-emerald-600 text-white text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full shadow">
              ★ Local Fast-Clearance Choice
            </div>

            <div className="flex justify-between items-start mb-3">
              <div>
                <span className="text-xs font-bold text-emerald-800 uppercase">Option B: Palamaner AMC Yard (4 km)</span>
                <div className="text-lg font-black text-slate-900">₹1,820 / Quintal</div>
              </div>
              <span className="text-xs font-bold bg-emerald-200 text-emerald-900 px-2.5 py-0.5 rounded-full">
                0.8h Smooth Flow
              </span>
            </div>

            <div className="space-y-1.5 text-xs text-slate-600 mb-4">
              <div className="flex justify-between">
                <span>Gross on 35 Qtl Tomato:</span>
                <span className="font-bold text-slate-800">₹63,700</span>
              </div>
              <div className="flex justify-between text-emerald-800">
                <span>Truck Detention (0.8 hrs × ₹120/hr):</span>
                <span className="font-bold">-₹96</span>
              </div>
              <div className="flex justify-between text-emerald-800">
                <span>Short Transport (4 km local shuttle):</span>
                <span className="font-bold">-₹276</span>
              </div>
              <div className="flex justify-between text-emerald-800">
                <span>APMC Cess (1%):</span>
                <span className="font-bold">-₹637</span>
              </div>
            </div>

            <div className="p-3 bg-white rounded-xl border border-emerald-300 flex justify-between items-baseline">
              <div>
                <span className="text-xs font-bold text-slate-700">Net Realized Cash:</span>
                <div className="text-[11px] text-emerald-700 font-semibold">Zero transit damage & home by 9:00 AM!</div>
              </div>
              <span className="text-xl font-black text-slate-900">₹62,691</span>
            </div>
          </div>
        </div>
      </div>

      {/* LIVE TOKEN & LEAVE NOW ADVISORY */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Active Digital Token */}
        <div className="bg-gradient-to-br from-slate-900 to-indigo-950 text-white rounded-3xl p-6 shadow-xl border border-indigo-500/30 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-black uppercase tracking-widest text-indigo-300">
                Digital Procurement Token
              </span>
              <span className="inline-flex items-center gap-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-bold px-2 py-0.5 rounded-full">
                <CheckCircle2 className="w-3 h-3" />
                Active Pass
              </span>
            </div>

            {/* Token Big Display */}
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-5 text-center border border-white/10 mb-4">
              <div className="text-xs text-indigo-200 uppercase font-semibold">Token Number</div>
              <div className="text-3xl font-black tracking-wider text-amber-300 mt-1">
                {activeToken.tokenNumber}
              </div>
              <div className="text-xs text-slate-300 mt-1">{currentMandi.name}</div>
            </div>

            {/* Dynamic details */}
            <div className="space-y-2.5 text-xs text-slate-200">
              <div className="flex justify-between">
                <span className="text-slate-400">Allocated Slot:</span>
                <span className="font-bold text-white">{activeToken.slotTime}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">{t("vehiclesAhead")}:</span>
                <span className="font-black text-amber-400">{activeToken.vehiclesAhead} Vehicles</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">{t("estWaitTime")}:</span>
                <span className="font-black text-emerald-400">~{activeToken.dynamicWaitMins} Mins</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Designated Gate:</span>
                <span className="font-bold text-white">{activeToken.gate}</span>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-2 text-[11px] text-slate-300">
              <QrCode className="w-6 h-6 text-indigo-300" />
              <span>Show QR at weighbridge gate</span>
            </div>
            <button
              onClick={() => alert(`Token ${activeToken.tokenNumber} verified on APMC central blockchain ledger!`)}
              className="text-xs font-bold text-amber-300 hover:text-amber-200 underline"
            >
              Verify QR
            </button>
          </div>
        </div>

        {/* LEAVE NOW ADVISORY & SLOT PICKER */}
        <div className="lg:col-span-2 space-y-6">
          {/* Leave now alert banner */}
          <div className="bg-amber-500/10 border-2 border-amber-500/40 rounded-3xl p-5 flex items-start gap-4 shadow-sm">
            <div className="w-12 h-12 rounded-2xl bg-amber-500 text-slate-950 flex items-center justify-center shrink-0 shadow">
              <BellRing className="w-6 h-6 animate-bounce" />
            </div>
            <div>
              <div className="text-xs font-black uppercase text-amber-800 tracking-wider">
                {t("leaveNowAlert")}
              </div>
              <h4 className="text-base font-black text-slate-900 mt-0.5">
                Leave Farm by 06:15 AM to avoid 45-minute NH-16 highway bottleneck!
              </h4>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                {t("leaveNowText")}
              </p>
            </div>
          </div>

          {/* Advance Slot Booking Matrix */}
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900">Advance Timed Slot Reservation</h3>
              <span className="text-xs text-slate-500">Live APMC Gate Capacity</span>
            </div>

            <div className="space-y-3">
              {QUEUE_SLOTS.map(slot => (
                <div
                  key={slot.id}
                  className={`p-4 rounded-2xl border transition flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    selectedSlotId === slot.id
                      ? "border-indigo-500 bg-indigo-50/50 shadow-sm"
                      : "border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Clock className={`w-5 h-5 ${selectedSlotId === slot.id ? "text-indigo-600" : "text-slate-400"}`} />
                    <div>
                      <div className="text-sm font-bold text-slate-900">{slot.time}</div>
                      <div className="text-xs text-slate-500">
                        {slot.tokenCount} / {slot.maxCapacity} tokens booked • Avg wait {slot.waitAvg}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                        slot.status.includes("Full")
                          ? "bg-rose-100 text-rose-800"
                          : slot.status.includes("Recommended")
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {slot.status}
                    </span>

                    <button
                      onClick={() => handleBookNewToken(slot)}
                      className="bg-slate-900 hover:bg-indigo-700 text-white text-xs font-bold px-3.5 py-2 rounded-xl transition"
                    >
                      {selectedSlotId === slot.id ? "Re-book" : "Book Slot"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
