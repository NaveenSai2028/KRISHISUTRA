import React, { useState, useMemo } from "react";
import { 
  TrendingUp, TrendingDown, DollarSign, Clock, Truck, 
  CheckCircle2, AlertTriangle, ArrowRight, Sliders, 
  Sparkles, Award, MapPin, Scale, ChevronRight
} from "lucide-react";
import { CROPS, MANDIS, recommendVehicleForQty } from "../data/mockData";
import { useLanguage } from "../context/LanguageContext";
import { useAppData } from "../context/AppDataContext";
import TractorSlider from "./TractorSlider";

export default function SmartSellingEngine({ onSelectMandiForTransport, onSelectMandiForQueue }) {
  const { t, trCrop } = useLanguage();
  const { buyers } = useAppData();

  const [selectedCropId, setSelectedCropId] = useState("tomato");
  const [quantity, setQuantity] = useState(0); // starts at 0 Quintals
  const [qualityGrade, setQualityGrade] = useState("A"); // A, B, C

  // What-If Simulator sliders
  const [delayDays, setDelayDays] = useState(0);
  const [distanceOffset, setDistanceOffset] = useState(0);
  const [isSharedTransport, setIsSharedTransport] = useState(false);

  const selectedCrop = useMemo(() => {
    return CROPS.find(c => c.id === selectedCropId) || CROPS[0];
  }, [selectedCropId]);

  // Suitable vehicle helper (Tata Ace / Bolero / Tractor / Eicher)
  const recommendedVehicle = useMemo(() => recommendVehicleForQty(quantity), [quantity]);

  // Best direct buyer quotation for selected crop
  const topBuyerQuote = useMemo(() => {
    return buyers
      .filter((b) => b.targetCrop === selectedCropId)
      .sort((a, b) => b.offeredRatePerQtl - a.offeredRatePerQtl)[0];
  }, [buyers, selectedCropId]);

  // Quality multiplier
  const gradeMultiplier = useMemo(() => {
    if (qualityGrade === "A") return 1.0;
    if (qualityGrade === "B") return 0.93;
    return 0.85;
  }, [qualityGrade]);

  // Calculate Net Profit for all mandis
  const analyzedMandis = useMemo(() => {
    return MANDIS.map(mandi => {
      const baseRate = mandi.ratePerQtl[selectedCropId] || selectedCrop.avgPrice;
      const effectiveRate = Math.round(baseRate * gradeMultiplier);

      const grossRevenue = Math.round(quantity * effectiveRate);

      // Distance
      const effectiveDistance = Math.max(0, mandi.distanceKm + distanceOffset);

      // Transport cost (0 when quantity is 0)
      let transportCost = 0;
      if (quantity > 0 && effectiveDistance > 0) {
        transportCost = recommendedVehicle.baseFare + (effectiveDistance * recommendedVehicle.perKmRate);
        if (isSharedTransport) {
          transportCost = Math.round(transportCost * 0.5); // 50% discount with pool
        }
      }

      // APMC cess / market fee
      const cessAmount = Math.round((grossRevenue * mandi.cessRatePercent) / 100);

      // Queue detention cost (0 when quantity is 0)
      const detentionCost = quantity > 0 ? Math.round(mandi.queueHours * mandi.detentionCostPerHr) : 0;

      // Perishability / Spoilage loss factor (e.g., Tomato deteriorates with long queue wait in hot sun)
      let spoilageLoss = 0;
      if (selectedCrop.perishability === "High" && mandi.queueHours > 2) {
        spoilageLoss = Math.round(grossRevenue * (mandi.queueHours * 0.015)); // 1.5% loss per hr of queue
      }

      const totalDeductions = transportCost + cessAmount + detentionCost + spoilageLoss;
      const netProfit = grossRevenue - totalDeductions;

      // Forecast price for delayDays
      const forecastItem = mandi.priceForecast[Math.min(delayDays, mandi.priceForecast.length - 1)];
      const delayedRate = Math.round((forecastItem?.rate || baseRate) * gradeMultiplier);
      const delayedGross = Math.round(quantity * delayedRate);
      const delayedNet = delayedGross - totalDeductions;
      const delayProfitDifference = delayedNet - netProfit;

      return {
        ...mandi,
        effectiveRate,
        grossRevenue,
        effectiveDistance,
        transportCost,
        cessAmount,
        detentionCost,
        spoilageLoss,
        totalDeductions,
        netProfit,
        delayedNet,
        delayProfitDifference,
      };
    }).sort((a, b) => b.netProfit - a.netProfit);
  }, [selectedCropId, selectedCrop, quantity, gradeMultiplier, distanceOffset, isSharedTransport, delayDays, recommendedVehicle]);

  const bestMandi = analyzedMandis[0];
  const secondMandi = analyzedMandis[1];
  const netAdvantage = bestMandi.netProfit - (secondMandi ? secondMandi.netProfit : 0);

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Top Banner / Heading */}
      <div className="bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 opacity-10 pointer-events-none">
          <Sparkles className="w-80 h-80" />
        </div>
        
        <div className="max-w-3xl space-y-3 relative z-10">
          <div className="inline-flex items-center gap-2 bg-emerald-500/20 border border-emerald-400/30 px-3.5 py-1.5 rounded-full text-xs font-semibold text-emerald-200 tracking-wide uppercase">
            <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
            <span>AI Decision Engine (USP 1)</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight">{t("smartSellingHeading")}</h2>
          <p className="text-emerald-100/90 text-sm sm:text-base leading-relaxed">
            {t("smartSellingSub")}
          </p>
        </div>

        {/* Visual 8-Produce Selector Strip (Easy for farmers!) */}
        <div className="mt-6 space-y-2 relative z-10">
          <div className="text-[11px] font-bold text-emerald-200 uppercase tracking-wider">
            Tap Your Produce to Compare Live Profits
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-11 gap-2">
            {CROPS.map((c) => {
              const active = selectedCropId === c.id;
              return (
                <button
                  key={c.id}
                  onClick={() => {
                    setSelectedCropId(c.id);
                    setQuantity(c.defaultQty);
                  }}
                  className={`p-2 sm:p-2.5 rounded-2xl border text-center transition active:scale-95 flex flex-col items-center justify-center gap-1 ${
                    active
                      ? "bg-white text-slate-950 border-white shadow-lg scale-[1.03]"
                      : "bg-white/10 text-white border-white/15 hover:bg-white/20"
                  }`}
                >
                  <span className="text-xl sm:text-2xl leading-none">{c.emoji}</span>
                  <span className="text-[10px] sm:text-[11px] font-black leading-tight truncate w-full">
                    {trCrop(c.id)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Input Parameters Controls Bar */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4 bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/15 relative z-10">
          {/* Auto Recommended Vehicle Preview */}
          <div className="flex items-center gap-3 bg-slate-950/35 rounded-xl px-3.5 py-2.5 border border-white/10">
            <span className="text-2xl">{recommendedVehicle.emoji}</span>
            <div className="min-w-0">
              <div className="text-[10px] font-bold text-emerald-300 uppercase tracking-wider">
                Auto Vehicle Match
              </div>
              <div className="text-sm font-black text-white truncate">
                {recommendedVehicle.name} ({recommendedVehicle.capacityQtl} Qtl)
              </div>
              <div className="text-[10px] text-emerald-100/75">
                ₹{recommendedVehicle.baseFare} base + ₹{recommendedVehicle.perKmRate}/km
              </div>
            </div>
          </div>

          {/* Quantity Input */}
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-xs font-semibold text-emerald-200 uppercase tracking-wider">
                {t("enterQuantity")}
              </label>
              <span className="text-xs font-bold text-amber-300">{quantity} Quintals ({quantity * 100} kg)</span>
            </div>
            <div className="flex items-center gap-2.5">
              <div className="flex-1 min-w-0">
                <TractorSlider
                  min={0}
                  max={120}
                  step={1}
                  value={quantity}
                  ariaLabel="Harvest Quantity"
                  onChange={(val) => setQuantity(val)}
                />
              </div>
              <input
                type="number"
                min="0"
                max="500"
                value={quantity}
                onChange={(e) => setQuantity(Math.max(0, Number(e.target.value) || 0))}
                className="w-16 bg-slate-900/90 text-center font-bold text-white text-sm rounded-xl py-1.5 border border-white/20 shrink-0"
              />
            </div>
          </div>

          {/* Quality Grade */}
          <div>
            <label className="block text-xs font-semibold text-emerald-200 uppercase tracking-wider mb-1.5">
              {t("cropGrade")}
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {["A", "B", "C"].map((grade) => (
                <button
                  key={grade}
                  onClick={() => setQualityGrade(grade)}
                  className={`py-2 text-xs font-bold rounded-xl transition border ${
                    qualityGrade === grade
                      ? "bg-emerald-400 text-slate-950 border-emerald-300 shadow-md"
                      : "bg-slate-900/60 text-emerald-100 hover:bg-slate-900 border-white/10"
                  }`}
                >
                  Grade {grade}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* TOP DIRECT BUYER QUOTE COMPARISON */}
      {topBuyerQuote && (
        <div className="ks-card rounded-3xl p-4 sm:p-5 border-2 border-indigo-200/80 bg-gradient-to-r from-indigo-50/70 via-white to-yellow-50/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className={`w-12 h-12 rounded-2xl font-black text-sm flex items-center justify-center shrink-0 shadow-sm ${topBuyerQuote.brandColor || "bg-indigo-600 text-white"}`}>
              {topBuyerQuote.logoText}
            </div>
            <div>
              <div className="text-[10px] font-black uppercase tracking-wider text-indigo-700">
                Top Direct Quotation ({topBuyerQuote.categoryLabel})
              </div>
              <div className="font-black text-slate-900 text-sm sm:text-base">
                {topBuyerQuote.company}
              </div>
              <div className="text-xs text-slate-600">
                {topBuyerQuote.paymentTerms} • Ref: {topBuyerQuote.quoteRef}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
            <div className="text-left sm:text-right">
              <div className="text-[10px] font-bold text-slate-500 uppercase">Quoted Rate</div>
              <div className="text-xl sm:text-2xl font-black text-indigo-700">
                ₹{topBuyerQuote.offeredRatePerQtl.toLocaleString()}
                <span className="text-xs font-semibold text-slate-500">/qtl</span>
              </div>
            </div>
            <button
              onClick={() => onSelectMandiForTransport && onSelectMandiForTransport(bestMandi)}
              className="px-4 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black transition shrink-0"
            >
              Book {recommendedVehicle.name}
            </button>
          </div>
        </div>
      )}

      {/* WINNER RECOMMENDATION CARD */}
      {bestMandi && (
        <div className="bg-gradient-to-r from-amber-500/10 via-emerald-500/10 to-teal-500/10 border-2 border-emerald-500/40 rounded-3xl p-6 sm:p-7 shadow-lg relative">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="inline-flex items-center gap-2 bg-emerald-600 text-white px-3.5 py-1 rounded-full text-xs font-black uppercase tracking-wider shadow-sm">
              <Award className="w-4 h-4 text-amber-300" />
              <span>{t("aiRecommendation")}</span>
            </div>
            {netAdvantage > 0 && (
              <div className="inline-flex items-center gap-1.5 bg-emerald-100 text-emerald-900 px-3 py-1 rounded-full text-xs font-bold">
                <span>+ ₹{netAdvantage.toLocaleString()} extra in hand vs #2</span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-center">
            <div className="space-y-2 lg:col-span-2">
              <h3 className="text-2xl sm:text-3xl font-black text-slate-900 flex items-center gap-2">
                <span>{bestMandi.name}</span>
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-200 text-slate-700">
                  {bestMandi.distanceKm} km away
                </span>
              </h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                <strong className="text-emerald-700">{t("whyBest")}: </strong>
                Nominal rate is <strong>₹{bestMandi.effectiveRate.toLocaleString()}/qtl</strong>. 
                With lower queue waiting ({bestMandi.queueHours} hrs) and fast-track weighbridge clearance, your deductions are only ₹{bestMandi.totalDeductions.toLocaleString()}.
              </p>

              {/* Breakdown Pills */}
              <div className="flex flex-wrap gap-2 pt-2">
                <span className="text-xs font-medium bg-white px-3 py-1.5 rounded-xl border border-slate-200 text-slate-700">
                  Gross: <strong>₹{bestMandi.grossRevenue.toLocaleString()}</strong>
                </span>
                <span className="text-xs font-medium bg-rose-50 px-3 py-1.5 rounded-xl border border-rose-200 text-rose-700">
                  Transport: -₹{bestMandi.transportCost.toLocaleString()}
                </span>
                <span className="text-xs font-medium bg-amber-50 px-3 py-1.5 rounded-xl border border-amber-200 text-amber-700">
                  Detention: -₹{bestMandi.detentionCost.toLocaleString()}
                </span>
                <span className="text-xs font-medium bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200 text-slate-700">
                  Cess: -₹{bestMandi.cessAmount.toLocaleString()}
                </span>
                {bestMandi.spoilageLoss > 0 && (
                  <span className="text-xs font-medium bg-purple-50 px-3 py-1.5 rounded-xl border border-purple-200 text-purple-700">
                    Spoilage: -₹{bestMandi.spoilageLoss.toLocaleString()}
                  </span>
                )}
              </div>
            </div>

            {/* Net Profit Big Box & Actions */}
            <div className="bg-white rounded-2xl p-5 border border-emerald-200 shadow-md text-center flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  {t("netProfit")}
                </span>
                <div className="text-3xl sm:text-4xl font-black text-emerald-700 mt-1">
                  ₹{bestMandi.netProfit.toLocaleString()}
                </div>
                <span className="text-[11px] text-emerald-600 font-semibold block mt-0.5">
                  Actual Cash in Farmer's Bank
                </span>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex flex-col gap-2">
                <button
                  onClick={() => onSelectMandiForTransport && onSelectMandiForTransport(bestMandi)}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-2.5 px-4 rounded-xl shadow transition flex items-center justify-center gap-1.5"
                >
                  <Truck className="w-4 h-4" />
                  <span>Book AgriRide to this Mandi</span>
                </button>
                <button
                  onClick={() => onSelectMandiForQueue && onSelectMandiForQueue(bestMandi)}
                  className="w-full bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold py-2.5 px-4 rounded-xl transition flex items-center justify-center gap-1.5"
                >
                  <Clock className="w-4 h-4 text-emerald-600" />
                  <span>Get Fast-Track Queue Token</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ALL MANDIS RANKING TABLE */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div>
            <h3 className="text-xl font-bold text-slate-900">Regional Mandi Ranking by Real Cash In-Hand</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Notice how high nominal mandi rates drop significantly after transport and detention waiting fees.
            </p>
          </div>
          <div className="text-xs font-semibold px-3 py-1 rounded-full bg-slate-100 text-slate-700">
            Vehicle: {recommendedVehicle.name.split("(")[0]}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wider">
                <th className="py-3 px-3">Rank & Mandi</th>
                <th className="py-3 px-3">Distance & Queue</th>
                <th className="py-3 px-3">Nominal Rate</th>
                <th className="py-3 px-3">Gross Revenue</th>
                <th className="py-3 px-3 text-rose-600">Total Deductions</th>
                <th className="py-3 px-3 text-emerald-700 font-extrabold text-right">Net Profit</th>
                <th className="py-3 px-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {analyzedMandis.map((m, idx) => {
                const isTop = idx === 0;
                return (
                  <tr
                    key={m.id}
                    className={`hover:bg-slate-50/80 transition ${
                      isTop ? "bg-emerald-50/50 font-semibold" : ""
                    }`}
                  >
                    <td className="py-3.5 px-3">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black shrink-0 ${
                            isTop
                              ? "bg-amber-400 text-slate-900 shadow-sm"
                              : "bg-slate-200 text-slate-700"
                          }`}
                        >
                          #{idx + 1}
                        </span>
                        <div>
                          <div className="font-bold text-slate-900">{m.name}</div>
                          <div className="text-[11px] text-slate-500">{m.state}</div>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-3">
                      <div className="text-xs font-medium text-slate-700">{m.effectiveDistance} km</div>
                      <div className="text-[11px] text-slate-500 flex items-center gap-1">
                        <Clock className="w-3 h-3 text-slate-400" />
                        <span>{m.queueHours} hrs wait</span>
                      </div>
                    </td>

                    <td className="py-3.5 px-3 font-semibold text-slate-800">
                      ₹{m.effectiveRate.toLocaleString()}
                      <span className="text-[10px] text-slate-400 block">per qtl</span>
                    </td>

                    <td className="py-3.5 px-3 font-medium text-slate-700">
                      ₹{m.grossRevenue.toLocaleString()}
                    </td>

                    <td className="py-3.5 px-3 text-rose-600 font-medium">
                      -₹{m.totalDeductions.toLocaleString()}
                      <span className="text-[10px] text-slate-400 block">
                        (₹{m.transportCost} tr + ₹{m.detentionCost} wait)
                      </span>
                    </td>

                    <td className="py-3.5 px-3 text-right">
                      <div className="text-base font-black text-emerald-700">
                        ₹{m.netProfit.toLocaleString()}
                      </div>
                      {isTop && (
                        <span className="text-[10px] font-bold text-emerald-600 uppercase">
                          ★ Best Value
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-3 text-center">
                      <button
                        onClick={() => onSelectMandiForTransport && onSelectMandiForTransport(m)}
                        className="text-xs font-bold bg-slate-900 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-lg transition"
                      >
                        Select
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* FORECAST & WHAT-IF SIMULATOR GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sell Now vs Wait Recommendation Card */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-emerald-600" />
                <h3 className="font-bold text-slate-900">{t("sellNowVsWait")}</h3>
              </div>
              <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800">
                AI Confidence: 91%
              </span>
            </div>

            <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 mb-5">
              <div className="text-xs font-bold text-emerald-800 uppercase tracking-wider mb-1">
                {t("sellNowVerdict")}: HOLD PRODUCE FOR 2 DAYS
              </div>
              <p className="text-xs text-emerald-950 leading-relaxed">
                Festival demand from southern mills will hit markets in 48 hours. 
                Price in {bestMandi.name} is forecasted to jump from <strong>₹{bestMandi.effectiveRate}</strong> to <strong>₹{(bestMandi.effectiveRate + 600).toLocaleString()}/qtl</strong>. 
                Holding your {quantity} quintals generates an additional <strong>₹{(quantity * 600).toLocaleString()}</strong> after local warehouse holding costs!
              </p>
            </div>

            {/* Price Trend Mini Graph Simulation */}
            <div className="space-y-2">
              <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">
                7-Day Price Forecast Trajectory (₹ / Quintal)
              </span>
              <div className="grid grid-cols-5 gap-2 pt-2">
                {bestMandi.priceForecast.map((item, i) => (
                  <div key={i} className="bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-center">
                    <div className="text-[11px] text-slate-500">{item.day}</div>
                    <div className="text-xs font-black text-slate-900 mt-1">₹{item.rate.toLocaleString()}</div>
                    <div className={`text-[10px] font-bold mt-0.5 ${i <= 2 ? "text-emerald-600" : "text-slate-400"}`}>
                      {i === 0 ? "Base" : i <= 2 ? `+₹${(item.rate - bestMandi.effectiveRate).toLocaleString()}` : "Spike End"}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* WHAT-IF SIMULATOR */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Sliders className="w-5 h-5 text-teal-600" />
              <h3 className="font-bold text-slate-900">{t("whatIfSimulator")}</h3>
            </div>
            <p className="text-xs text-slate-500 mb-5">
              Simulate how holding time, vehicle pooling, and location adjustments alter your final revenue.
            </p>

            <div className="space-y-4">
              {/* Slider 1: Delay Days */}
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                  <span>{t("adjustDelay")}</span>
                  <span className="font-bold text-emerald-700">{delayDays} Days</span>
                </div>
                <TractorSlider
                  min={0}
                  max={4}
                  step={1}
                  size="sm"
                  value={delayDays}
                  ariaLabel="Storage Delay Days"
                  onChange={(val) => setDelayDays(val)}
                />
              </div>

              {/* Slider 2: Distance Variance */}
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                  <span>{t("adjustDistance")}</span>
                  <span className="font-bold text-slate-900">{distanceOffset >= 0 ? `+${distanceOffset}` : distanceOffset} km</span>
                </div>
                <TractorSlider
                  min={-15}
                  max={50}
                  step={5}
                  size="sm"
                  value={distanceOffset}
                  ariaLabel="Distance Variance"
                  onChange={(val) => setDistanceOffset(val)}
                />
              </div>

              {/* Toggle: Shared Transport */}
              <div className="pt-2">
                <label className="flex items-center justify-between p-3 rounded-2xl bg-teal-50/60 border border-teal-200 cursor-pointer hover:bg-teal-50">
                  <div className="flex items-center gap-2.5">
                    <Truck className="w-4 h-4 text-teal-700" />
                    <div>
                      <div className="text-xs font-bold text-teal-950">AgriRide Shared Pooling (50% Freight Split)</div>
                      <div className="text-[11px] text-teal-700">Combine load with neighbouring farmer</div>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={isSharedTransport}
                    onChange={(e) => setIsSharedTransport(e.target.checked)}
                    className="w-4 h-4 accent-teal-600 rounded cursor-pointer"
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Simulator Result Output */}
          <div className="mt-5 p-4 rounded-2xl bg-slate-900 text-white flex items-center justify-between">
            <div>
              <span className="text-[11px] text-slate-400 uppercase tracking-wider font-semibold">
                Simulated Net In-Hand Profit
              </span>
              <div className="text-2xl font-black text-emerald-400">
                ₹{bestMandi.delayedNet.toLocaleString()}
              </div>
            </div>
            <div className="text-right">
              <span className="text-[11px] text-slate-400 block">Variance from baseline</span>
              <span className={`text-sm font-bold ${bestMandi.delayProfitDifference >= 0 ? "text-emerald-300" : "text-rose-400"}`}>
                {bestMandi.delayProfitDifference >= 0 ? `+₹${bestMandi.delayProfitDifference.toLocaleString()}` : `-₹${Math.abs(bestMandi.delayProfitDifference).toLocaleString()}`}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
