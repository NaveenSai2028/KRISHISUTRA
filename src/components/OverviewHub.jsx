import React, { useState, useMemo } from "react";
import {
  Sparkles,
  Handshake,
  Truck,
  UserPlus,
  ShieldCheck,
  ArrowRight,
  Mic,
  TrendingUp,
  Users,
  BarChart3,
  Clock,
} from "lucide-react";
import { CROPS, MANDIS, VEHICLES } from "../data/mockData";
import { useAppData } from "../context/AppDataContext";
import { useLanguage } from "../context/LanguageContext";
import CropPriceChart from "./CropPriceChart";

const PLATFORM_FEE_RATE = 0.05;

export default function OverviewHub({ onNavigate, onOpenVoiceModal }) {
  const { t, tr, trCrop } = useLanguage();
  const { authUser, buyers, reverseListings, vehicleOwners, deals } = useAppData();

  const topBuyer = [...buyers].sort((a, b) => b.offeredRatePerQtl - a.offeredRatePerQtl)[0];
  const activeMandis = MANDIS.filter((m) => m.distanceKm > 0);

  // Farmer Total Sales calculation (all non-cancelled deals for current farmer)
  const myActiveDeals = deals.filter(
    (d) =>
      d.status !== "Cancelled" &&
      (!authUser?.name || d.farmerName === authUser.name)
  );
  const totalSalesGross = myActiveDeals.reduce(
    (sum, d) => sum + (Number(d.totalAmount) || 0),
    0
  );
  const totalQtySold = myActiveDeals.reduce(
    (sum, d) => sum + (Number(d.qtyQtl) || 0),
    0
  );
  const platformFee5 = Math.round(totalSalesGross * PLATFORM_FEE_RATE);
  const farmerNetSales = totalSalesGross - platformFee5;
  const [selectedChartCropId, setSelectedChartCropId] = useState("tomato");
  const [rateTypeFilter, setRateTypeFilter] = useState("all");
  const [rateSort, setRateSort] = useState("default");
  const lastUpdatedLabel = useMemo(
    () => new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) + " IST",
    []
  );

  const RATE_TYPE_GROUPS = [
    { id: "all", label: "All" },
    { id: "Grain", label: "Grains" },
    { id: "Floriculture", label: "Flowers" },
    { id: "Vegetable", label: "Vegetables" },
    { id: "Tree Crop", label: "Coconuts" },
  ];

  const filteredAndSortedRates = useMemo(() => {
    const rows = CROPS.map((crop) => {
      const topMandi = [...activeMandis].sort(
        (a, b) => (b.ratePerQtl[crop.id] || 0) - (a.ratePerQtl[crop.id] || 0)
      )[0];
      const mandiRate = topMandi?.ratePerQtl[crop.id] || crop.avgPrice;
      const bestBuyer = buyers
        .filter((b) => b.targetCrop === crop.id)
        .sort((a, b) => b.offeredRatePerQtl - a.offeredRatePerQtl)[0];
      const buyerRate = bestBuyer?.offeredRatePerQtl || Math.round(mandiRate * 1.08);
      const diff = buyerRate - mandiRate;
      const groupKey =
        crop.category === "Grain" || crop.category === "Floriculture" || crop.category === "Tree Crop"
          ? crop.category
          : "Vegetable";
      return { crop, mandiRate, buyerRate, diff, groupKey };
    }).filter((r) => rateTypeFilter === "all" || r.groupKey === rateTypeFilter);

    if (rateSort === "rate_desc") return [...rows].sort((a, b) => b.buyerRate - a.buyerRate);
    if (rateSort === "rate_asc") return [...rows].sort((a, b) => a.buyerRate - b.buyerRate);
    if (rateSort === "adv_desc") return [...rows].sort((a, b) => b.diff - a.diff);
    if (rateSort === "name_asc") return [...rows].sort((a, b) => a.crop.name.localeCompare(b.crop.name));
    return rows;
  }, [activeMandis, buyers, rateTypeFilter, rateSort]);

  // Crop-wise Profit / Loss Analytics (uses real deals if present, plus direct-vs-trader comparison)
  const cropPnL = useMemo(() => {
    const localTrader = MANDIS.find((m) => m.id === "local_trader");
    if (myActiveDeals.length > 0) {
      const grouped = {};
      myActiveDeals.forEach((d) => {
        const key = (d.cropName || "Crop").split(" (")[0];
        const cropMeta = CROPS.find((c) => key.toLowerCase().includes(c.name.toLowerCase())) || CROPS[0];
        const qty = Number(d.qtyQtl) || 0;
        const gross = Number(d.totalAmount) || 0;
        const fee = Math.round(gross * PLATFORM_FEE_RATE);
        const traderRate = localTrader?.ratePerQtl[cropMeta.id] || Math.round(cropMeta.avgPrice * 0.85);
        const traderGross = qty * traderRate;
        if (!grouped[key]) {
          grouped[key] = { crop: key, emoji: cropMeta.emoji, qty: 0, gross: 0, fee: 0, traderGross: 0 };
        }
        grouped[key].qty += qty;
        grouped[key].gross += gross;
        grouped[key].fee += fee;
        grouped[key].traderGross += traderGross;
      });
      return Object.values(grouped).map((row) => ({
        ...row,
        net: row.gross - row.fee,
        pnl: row.gross - row.fee - row.traderGross,
        isEstimate: false,
      }));
    }
    // Estimated potential across top 4 crops if no deals yet
    return CROPS.slice(0, 5).map((crop) => {
      const bestBuyer = buyers
        .filter((b) => b.targetCrop === crop.id)
        .sort((a, b) => b.offeredRatePerQtl - a.offeredRatePerQtl)[0];
      const qty = crop.defaultQty || 20;
      const buyerRate = bestBuyer?.offeredRatePerQtl || crop.avgPrice;
      const gross = qty * buyerRate;
      const fee = Math.round(gross * PLATFORM_FEE_RATE);
      const traderRate = localTrader?.ratePerQtl[crop.id] || Math.round(crop.avgPrice * 0.85);
      const traderGross = qty * traderRate;
      return {
        crop: crop.name,
        emoji: crop.emoji,
        qty,
        gross,
        fee,
        traderGross,
        net: gross - fee,
        pnl: gross - fee - traderGross,
        isEstimate: true,
      };
    });
  }, [myActiveDeals, buyers]);

  const maxAbsPnl = Math.max(1, ...cropPnL.map((r) => Math.abs(r.pnl)));
  const totalPnl = cropPnL.reduce((s, r) => s + r.pnl, 0);
  const chartCrop = CROPS.find((c) => c.id === selectedChartCropId) || CROPS[0];
  const chartLiveBuyer = buyers
    .filter((b) => b.targetCrop === chartCrop.id)
    .sort((a, b) => b.offeredRatePerQtl - a.offeredRatePerQtl)[0];
  const chartLiveRate = chartLiveBuyer?.offeredRatePerQtl || chartCrop.avgPrice;

  return (
    <div className="space-y-5 sm:space-y-6 animate-fade-up">
      {/* HERO BANNER */}
      <section className="ks-hero-mesh rounded-[28px] p-5 sm:p-8 text-white shadow-xl shadow-emerald-950/15 relative overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          <div className="lg:col-span-7 space-y-3.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-bold text-emerald-200 uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-emerald-400 ks-live-dot" />
              <span>{t("welcomeLabel")}, {authUser?.name || t("farmerProfile")}</span>
            </div>

            <h2 className="text-2xl sm:text-4xl font-black tracking-tight leading-[1.15]">
              {t("heroTitlePrefix")} <span className="text-emerald-300">{t("heroTitleHighlight")}</span>
            </h2>

            <p className="text-xs sm:text-sm text-emerald-50/85 max-w-xl leading-relaxed">
              {t("heroSub")}
            </p>

            <div className="flex flex-wrap gap-2.5 pt-1">
              <button
                onClick={() => onNavigate("sell_engine")}
                className="inline-flex items-center gap-2 bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black text-xs sm:text-sm px-5 py-3 rounded-2xl shadow-lg transition active:scale-95"
              >
                <Sparkles className="w-4 h-4" />
                <span>{t("tabSmartSelling")}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => onNavigate("buyer_market")}
                className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-xs sm:text-sm px-5 py-3 rounded-2xl transition"
              >
                <Handshake className="w-4 h-4 text-amber-300" />
                <span>{t("seeLiveQuotes")}</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-3xl bg-white/[0.08] backdrop-blur-xl border border-white/15 p-5 space-y-3">
              <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-emerald-200">
                <span>{t("highestActiveQuote")}</span>
                <span className="inline-flex items-center gap-1 text-emerald-300 bg-emerald-400/15 px-2 py-0.5 rounded-full">
                  <TrendingUp className="w-3 h-3" /> Live
                </span>
              </div>
              {topBuyer && (
                <div>
                  <div className="text-3xl font-black">
                    ₹{topBuyer.offeredRatePerQtl.toLocaleString()}
                    <span className="text-xs font-semibold text-emerald-200"> / qtl</span>
                  </div>
                  <div className="text-sm font-black text-amber-300 mt-0.5">{tr(topBuyer.cropName)}</div>
                  <div className="text-xs text-emerald-50/80 mt-1">{topBuyer.company} ({tr(topBuyer.categoryLabel)})</div>
                </div>
              )}
              <div className="pt-2.5 border-t border-white/10 flex items-center justify-between text-xs">
                <span className="text-emerald-100/75">{t("confirmedDealsToday")}</span>
                <span className="font-black text-white">{deals.length} {t("contracts")}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* VISUAL 11 PRODUCE CARDS — RICE, WHEAT, CORN FIRST */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-black text-slate-900 text-sm sm:text-base uppercase tracking-wider">
            {t("allCropsHeading")} ({CROPS.length} {t("categories")})
          </h3>
          <button
            onClick={() => onNavigate("sell_engine")}
            className="text-xs font-extrabold text-emerald-700 hover:text-emerald-800 flex items-center gap-1"
          >
            <span>{t("compareAll")}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2.5">
          {CROPS.map((crop) => {
            const bestBuyer = buyers
              .filter((b) => b.targetCrop === crop.id)
              .sort((a, b) => b.offeredRatePerQtl - a.offeredRatePerQtl)[0];
            return (
              <button
                key={crop.id}
                onClick={() => setSelectedChartCropId(crop.id)}
                className={`ks-card rounded-2xl p-3.5 text-center flex flex-col items-center justify-center gap-1.5 group active:scale-95 ${
                  selectedChartCropId === crop.id ? "ring-2 ring-emerald-500 border-emerald-400" : ""
                }`}
              >
                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${crop.color} flex items-center justify-center shadow-sm group-hover:scale-110 transition`}>
                  <span className="text-2xl leading-none drop-shadow-sm">{crop.emoji}</span>
                </div>
                <span className="text-xs font-black text-slate-900 leading-tight">{trCrop(crop.id)}</span>
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                  ₹{(bestBuyer ? bestBuyer.offeredRatePerQtl : crop.avgPrice).toLocaleString()}/qtl
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* FARMER TOTAL SALES SUMMARY CARD */}
      <section className="rounded-3xl p-5 sm:p-6 bg-gradient-to-r from-emerald-900 via-emerald-800 to-teal-900 text-white shadow-lg border border-emerald-500/30 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-emerald-300">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>{t("totalSalesLabel")}</span>
          </div>
          <div className="flex flex-wrap items-baseline gap-3">
            <span className="text-3xl sm:text-4xl font-black tracking-tight">
              ₹{totalSalesGross.toLocaleString()}
            </span>
            <span className="text-xs font-bold text-emerald-200 bg-white/10 px-2.5 py-1 rounded-full">
              {myActiveDeals.length} {t("dealsLabel")} • {totalQtySold} Qtl
            </span>
          </div>
          <p className="text-xs text-emerald-100/80">
            {t("farmerNetHint")}: <strong className="text-amber-300">₹{farmerNetSales.toLocaleString()}</strong> ({t("platformFee5")}: ₹{platformFee5.toLocaleString()})
          </p>
        </div>

        <button
          onClick={() => onNavigate("buyer_market")}
          className="self-start lg:self-center px-5 py-2.5 rounded-2xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 text-xs font-black transition shrink-0 flex items-center gap-1.5"
        >
          <span>{t("seeLiveQuotes")}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </section>

      {/* CROP-WISE PROFIT / LOSS ANALYTICS */}
      <section className="ks-card rounded-3xl p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-black text-slate-900 text-sm sm:text-base uppercase tracking-wider flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-emerald-600" />
              <span>Crop-Wise Profit / Loss Analytics</span>
            </h3>
            <p className="text-xs text-slate-500">
              {myActiveDeals.length > 0
                ? "Actual net payout (after 5% fee) vs local farm-gate trader rate"
                : "Estimated direct-sale profit potential (after 5% fee) vs local trader baseline"}
            </p>
          </div>
          <span
            className={`text-xs font-black px-3 py-1 rounded-full ${
              totalPnl >= 0 ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"
            }`}
          >
            {totalPnl >= 0 ? `+₹${totalPnl.toLocaleString()} Gain` : `-₹${Math.abs(totalPnl).toLocaleString()} Loss`}
          </span>
        </div>

        <div className="space-y-3">
          {cropPnL.map((row) => {
            const pct = Math.min(100, Math.round((Math.abs(row.pnl) / maxAbsPnl) * 100));
            const profit = row.pnl >= 0;
            return (
              <div key={row.crop} className="space-y-1">
                <div className="flex items-center justify-between text-xs gap-2">
                  <div className="flex items-center gap-1.5 font-black text-slate-900">
                    <span>{row.emoji}</span>
                    <span>{row.crop}</span>
                    <span className="text-[10px] font-semibold text-slate-500">({row.qty} Qtl)</span>
                    {row.isEstimate && (
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-500">Est.</span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="hidden sm:inline text-[11px] text-slate-500">
                      Net ₹{row.net.toLocaleString()} vs Trader ₹{row.traderGross.toLocaleString()}
                    </span>
                    <span className={`font-black tabular-nums ${profit ? "text-emerald-700" : "text-rose-700"}`}>
                      {profit ? `+₹${row.pnl.toLocaleString()}` : `-₹${Math.abs(row.pnl).toLocaleString()}`}
                    </span>
                  </div>
                </div>
                <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${profit ? "bg-emerald-500" : "bg-rose-500"}`}
                    style={{ width: `${Math.max(8, pct)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* LIVE KPI COUNTS (Registered Farmers removed from Farmer page) */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        {[
          { label: t("activeBuyerQuotes"), value: buyers.length, icon: Handshake, tone: "bg-indigo-50 text-indigo-700 border-indigo-200", target: "buyer_market" },
          { label: t("rentalVehicles"), value: vehicleOwners.length, icon: Truck, tone: "bg-amber-50 text-amber-700 border-amber-200", target: "agri_ride" },
          { label: t("reverseLotsOpen"), value: reverseListings.length, icon: ShieldCheck, tone: "bg-pink-50 text-pink-700 border-pink-200", target: authUser?.role === "admin" ? "registrations" : "buyer_market" },
        ].map((k) => {
          const Icon = k.icon;
          return (
            <button
              key={k.label}
              onClick={() => onNavigate(k.target)}
              className="ks-card rounded-3xl p-4 sm:p-5 text-left flex items-start justify-between gap-2 active:scale-[0.98]"
            >
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500">{k.label}</div>
                <div className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">{k.value}</div>
              </div>
              <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-2xl border flex items-center justify-center shrink-0 ${k.tone}`}>
                <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
            </button>
          );
        })}
      </section>

      {/* LIVE ALL CROPS & VEGETABLES RATE BOARD */}
      <section className="ks-card rounded-3xl p-4 sm:p-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-black text-slate-900 text-sm sm:text-base uppercase tracking-wider">
              {t("liveRatesBoard")} (₹ / Qtl)
            </h3>
            <p className="text-xs text-slate-500">
              {t("liveRatesBoardSub")}
            </p>
          </div>
          <div className="flex flex-col sm:items-end gap-1">
            <span className="text-[10px] font-black px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 inline-flex items-center gap-1">
              <Clock className="w-3 h-3" />
              Updated {lastUpdatedLabel}
            </span>
            <span className="text-[10px] text-slate-400">Source: Sample Mandi Feed • Click any crop row for 7d chart</span>
          </div>
        </div>

        {/* 7-Day Historical Price Chart */}
        <CropPriceChart
          crop={chartCrop}
          liveRate={chartLiveRate}
          lastUpdated={lastUpdatedLabel}
        />

        {/* Category Filter Pills + Sorting Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
          <div className="flex flex-wrap items-center gap-1.5">
            {RATE_TYPE_GROUPS.map((grp) => {
              const active = rateTypeFilter === grp.id;
              const count =
                grp.id === "all"
                  ? CROPS.length
                  : CROPS.filter((c) => {
                      const gk =
                        c.category === "Grain" || c.category === "Floriculture" || c.category === "Tree Crop"
                          ? c.category
                          : "Vegetable";
                      return gk === grp.id;
                    }).length;
              return (
                <button
                  key={grp.id}
                  type="button"
                  onClick={() => setRateTypeFilter(grp.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-black border transition flex items-center gap-1.5 ${
                    active
                      ? "bg-emerald-600 text-white border-emerald-600 shadow-sm"
                      : "bg-slate-50 text-slate-700 border-slate-200 hover:border-emerald-300"
                  }`}
                >
                  <span>{grp.label}</span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${active ? "bg-white/20 text-white" : "bg-slate-200 text-slate-600"}`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <select
            value={rateSort}
            onChange={(e) => setRateSort(e.target.value)}
            aria-label="Sort crop rates"
            className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
          >
            <option value="default">Sort: Default Order</option>
            <option value="rate_desc">Sort: Rate (High → Low)</option>
            <option value="rate_asc">Sort: Rate (Low → High)</option>
            <option value="adv_desc">Sort: Advantage (High → Low)</option>
            <option value="name_asc">Sort: Name (A → Z)</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm min-w-[540px]">
            <thead>
              <tr className="border-b border-slate-200 text-[10px] font-black uppercase tracking-wider text-slate-500">
                <th className="py-2.5 px-2">{t("colCrop")}</th>
                <th className="py-2.5 px-2">{t("colAvgRate")}</th>
                <th className="py-2.5 px-2">{t("colTopMandi")}</th>
                <th className="py-2.5 px-2">{t("colBuyerQuote")}</th>
                <th className="py-2.5 px-2 text-right">{t("colAdvantage")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredAndSortedRates.map(({ crop, mandiRate, buyerRate, diff }) => {
                return (
                  <tr
                    key={crop.id}
                    onClick={() => setSelectedChartCropId(crop.id)}
                    className={`cursor-pointer transition ${
                      selectedChartCropId === crop.id ? "bg-emerald-50/80" : "hover:bg-emerald-50/40"
                    }`}
                  >
                    <td className="py-2.5 px-2">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{crop.emoji}</span>
                        <div>
                          <div className="font-black text-slate-900">{trCrop(crop.id)}</div>
                          <div className="text-[10px] text-slate-500">{crop.variety} • {crop.category}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-2.5 px-2 font-semibold text-slate-600">₹{crop.avgPrice.toLocaleString()}</td>
                    <td className="py-2.5 px-2 font-bold text-slate-800">₹{mandiRate.toLocaleString()}</td>
                    <td className="py-2.5 px-2 font-black text-emerald-700">₹{buyerRate.toLocaleString()}</td>
                    <td className="py-2.5 px-2 text-right">
                      {diff > 0 ? (
                        <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                          +₹{diff}/qtl
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold text-slate-400">Mandi Match</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* LIVE REGISTERED RENTAL VEHICLES FOR FARMERS */}
      <section className="ks-card rounded-3xl p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-black text-slate-900 text-sm sm:text-base uppercase tracking-wider flex items-center gap-2">
              <Truck className="w-4 h-4 text-amber-600" />
              <span>Available Rental Vehicles ({vehicleOwners.length})</span>
            </h3>
            <p className="text-xs text-slate-500">
              Live list of registered Tata Ace, Bolero, Tractor & Eicher owners ready for pickup
            </p>
          </div>
          <button
            onClick={() => onNavigate("agri_ride")}
            className="text-xs font-extrabold text-emerald-700 hover:text-emerald-800 flex items-center gap-1"
          >
            <span>{t("rentVehicleBtn")}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {vehicleOwners.map((v) => (
            <div key={v.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col justify-between gap-3">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-100 text-amber-900">
                    {tr(v.vehicleType)}
                  </span>
                  <span className="text-[10px] font-mono font-bold text-slate-500">
                    {v.vehiclePlate}
                  </span>
                </div>
                <div className="font-black text-slate-900 text-sm">{v.ownerName}</div>
                <div className="text-[11px] text-slate-600">📍 {v.hub}</div>
                <div className="text-[11px] font-bold text-emerald-700">
                  {v.capacityQtl} Qtl • ₹{v.baseFare} + ₹{v.perKmRate}/km
                </div>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <a
                  href={`tel:${v.phone}`}
                  className="py-1.5 rounded-xl bg-white border border-slate-200 text-slate-700 text-[11px] font-bold text-center hover:bg-slate-100"
                >
                  {t("callBtn")}
                </a>
                <button
                  onClick={() => onNavigate("agri_ride")}
                  className="py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-black"
                >
                  {t("bookNow")}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* QUICK LAUNCH MODULES + VEHICLE FLEET SNAPSHOT */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            { id: "buyer_market", title: t("tabBuyerMarket"), desc: t("cardBuyerDesc"), btn: t("browseQuotations"), icon: Handshake, bg: "bg-indigo-50 text-indigo-700 border-indigo-200" },
            { id: "agri_ride", title: t("tabAgriRide"), desc: t("cardVehicleDesc"), btn: t("rentVehicleBtn"), icon: Truck, bg: "bg-amber-50 text-amber-700 border-amber-200" },
            ...(authUser?.role === "admin"
              ? [
                  { id: "registrations", title: t("tabRegistrations"), desc: t("cardRegDesc"), btn: t("openForms"), icon: UserPlus, bg: "bg-emerald-50 text-emerald-700 border-emerald-200" },
                  { id: "admin", title: t("tabAdmin"), desc: t("cardAdminDesc"), btn: t("openAdmin"), icon: ShieldCheck, bg: "bg-slate-100 text-slate-800 border-slate-300" },
                ]
              : [
                  { id: "sell_engine", title: t("tabSmartSelling"), desc: t("smartSellingSub"), btn: t("tabSmartSelling"), icon: Sparkles, bg: "bg-emerald-50 text-emerald-700 border-emerald-200" },
                ]),
          ].map((m) => {
            const Icon = m.icon;
            return (
              <div key={m.id} className="ks-card rounded-3xl p-5 flex flex-col justify-between gap-4">
                <div className="space-y-2.5">
                  <div className={`w-11 h-11 rounded-2xl border flex items-center justify-center ${m.bg}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <h4 className="font-black text-slate-900 text-base">{m.title}</h4>
                  <p className="text-xs text-slate-500 leading-relaxed">{m.desc}</p>
                </div>
                <button
                  onClick={() => onNavigate(m.id)}
                  className="w-full py-2.5 px-4 rounded-2xl bg-slate-900 hover:bg-emerald-600 text-white text-xs font-black transition flex items-center justify-between"
                >
                  <span>{m.btn}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>

        {/* Right: Vehicle Guide + Voice AI */}
        <div className="lg:col-span-4 space-y-4">
          <div className="ks-card rounded-3xl p-5 space-y-3">
            <h3 className="font-black text-slate-900 text-sm">{t("vehicleCapGuide")}</h3>
            <div className="space-y-2">
              {VEHICLES.map((v) => (
                <button
                  key={v.id}
                  onClick={() => onNavigate("agri_ride")}
                  className="w-full flex items-center justify-between gap-2 p-2.5 rounded-2xl bg-slate-50 hover:bg-amber-50 border border-slate-100 hover:border-amber-200 transition text-left"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-xl">{v.emoji}</span>
                    <div>
                      <div className="text-xs font-black text-slate-900">{tr(v.name)}</div>
                      <div className="text-[10px] text-slate-500">{v.minQtl}–{v.maxQtl} Quintals</div>
                    </div>
                  </div>
                  <span className="text-[11px] font-black text-emerald-700">₹{v.perKmRate}/km</span>
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-3xl p-5 bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 text-white space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-emerald-400/20 text-emerald-300 flex items-center justify-center">
                <Mic className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-black text-sm">{t("voiceAssistant")}</h4>
                <p className="text-[11px] text-emerald-200/80">TE • TA • KN • HI • EN Cited AI</p>
              </div>
            </div>
            <button
              onClick={onOpenVoiceModal}
              className="w-full py-2.5 rounded-2xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black text-xs transition"
            >
              {t("tapSpeak")}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
