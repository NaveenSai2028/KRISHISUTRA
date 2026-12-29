import React, { useState, useMemo } from "react";
import {
  Building2,
  ShieldCheck,
  CheckCircle2,
  Star,
  PhoneCall,
  PlusCircle,
  MapPin,
  Clock,
  Send,
  X,
  TrendingUp,
  BadgeIndianRupee,
  FileText,
  Sparkles,
} from "lucide-react";
import confetti from "canvas-confetti";
import { BUYER_CATEGORIES, CROPS } from "../data/mockData";
import { useAppData } from "../context/AppDataContext";
import { useLanguage } from "../context/LanguageContext";
import { TractorProgressBar } from "./TractorSlider";

export default function BuyerMarketplace() {
  const { t, tr, trCrop, trCat } = useLanguage();
  const {
    buyers,
    reverseListings,
    deals,
    counterQuotes,
    authUser,
    confirmDeal,
    cancelDeal,
    markDealReceived,
    cancelReverseListing,
    submitCounterQuote,
    cancelCounterQuote,
    registerReverseListing,
  } = useAppData();

  const [cancelTarget, setCancelTarget] = useState(null); // { type: 'deal'|'lot', id, title, role }
  const [cancelReason, setCancelReason] = useState("Price or schedule changed");

  const [categoryFilter, setCategoryFilter] = useState("all");
  const [cropFilter, setCropFilter] = useState("all");
  const [activeDealBuyer, setActiveDealBuyer] = useState(null);
  const [dealQty, setDealQty] = useState(15);
  const [lockedContract, setLockedContract] = useState(null);

  const [quoteBuyer, setQuoteBuyer] = useState(null);
  const [counterRate, setCounterRate] = useState("");
  const [counterQty, setCounterQty] = useState("");
  const [counterSentMsg, setCounterSentMsg] = useState(false);

  const [showPostModal, setShowPostModal] = useState(false);
  const [postCropId, setPostCropId] = useState("tomato");
  const [postQty, setPostQty] = useState(20);
  const [postPrice, setPostPrice] = useState(2250);
  const [postGrade, setPostGrade] = useState("Grade A");
  const [postSuccess, setPostSuccess] = useState(false);

  const filteredBuyers = useMemo(() => {
    return buyers.filter((b) => {
      const catOk = categoryFilter === "all" || b.category === categoryFilter;
      const cropOk = cropFilter === "all" || b.targetCrop === cropFilter;
      return catOk && cropOk;
    });
  }, [buyers, categoryFilter, cropFilter]);

  const handleOpenAccept = (buyer) => {
    const remaining = Math.max(1, buyer.requiredQtyQuintals - buyer.fulfilledQtyQuintals);
    setDealQty(Math.min(15, remaining));
    setActiveDealBuyer(buyer);
  };

  const handleConfirmDeal = (e) => {
    e.preventDefault();
    if (!activeDealBuyer) return;
    const total = Number(dealQty) * activeDealBuyer.offeredRatePerQtl;
    const contract = confirmDeal({
      buyerId: activeDealBuyer.id,
      buyerName: activeDealBuyer.company,
      categoryLabel: activeDealBuyer.categoryLabel,
      farmerName: authUser?.name || "Sivaiah Naidu",
      cropName: activeDealBuyer.cropName,
      qtyQtl: Number(dealQty),
      ratePerQtl: activeDealBuyer.offeredRatePerQtl,
      totalAmount: total,
      paymentTerms: activeDealBuyer.paymentTerms,
    });
    setActiveDealBuyer(null);
    setLockedContract(contract);
    confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 } });
  };

  const handleOpenCounterQuote = (buyer) => {
    setQuoteBuyer(buyer);
    setCounterRate(String(buyer.offeredRatePerQtl + 100));
    setCounterQty("15");
    setCounterSentMsg(false);
  };

  const handleSendCounterQuote = (e) => {
    e.preventDefault();
    if (!quoteBuyer) return;
    submitCounterQuote(quoteBuyer.id, {
      buyerName: quoteBuyer.company,
      farmerName: authUser?.name || "Sivaiah Naidu",
      cropName: quoteBuyer.cropName,
      quotedRate: Number(counterRate),
      qtyQtl: Number(counterQty),
    });
    setCounterSentMsg(true);
    setTimeout(() => {
      setQuoteBuyer(null);
      setCounterSentMsg(false);
    }, 1500);
  };

  const handlePostLot = (e) => {
    e.preventDefault();
    const crop = CROPS.find((c) => c.id === postCropId) || CROPS[0];
    registerReverseListing({
      farmerName: authUser?.name || "Sivaiah Naidu",
      phone: authUser?.phone || "+91 94402 10821",
      village: authUser?.village || "Palamaner Rural",
      cropId: crop.id,
      cropName: crop.name,
      qtyQtl: Number(postQty),
      grade: postGrade,
      expectedPrice: Number(postPrice),
      harvestDate: "Ready Within 24 hrs",
    });
    setPostSuccess(true);
    confetti({ particleCount: 60, spread: 65, origin: { y: 0.6 } });
    setTimeout(() => {
      setShowPostModal(false);
      setPostSuccess(false);
    }, 1400);
  };

  return (
    <div className="space-y-6 animate-fade-up">
      {/* HERO HEADER */}
      <div className="ks-hero-mesh rounded-[28px] p-5 sm:p-8 text-white shadow-xl flex flex-col lg:flex-row justify-between items-start lg:items-center gap-5">
        <div className="space-y-2.5 max-w-2xl">
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/15 px-3 py-1 rounded-full text-[11px] font-bold text-emerald-200 uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>{t("buyerBadge")}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
            {t("buyerHeading")}
          </h2>
          <p className="text-emerald-50/85 text-xs sm:text-sm leading-relaxed">
            {t("buyerSub")}
          </p>
        </div>

        <button
          onClick={() => setShowPostModal(true)}
          className="w-full sm:w-auto justify-center bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black text-xs sm:text-sm px-5 py-3 rounded-2xl shadow-lg shadow-emerald-400/20 transition flex items-center gap-2 shrink-0 active:scale-95"
        >
          <PlusCircle className="w-4 h-4" />
          <span>{t("postProduceQuotes")}</span>
        </button>
      </div>

      {/* BUYER CATEGORY PILLS */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {BUYER_CATEGORIES.map((cat) => {
            const active = categoryFilter === cat.id;
            const count =
              cat.id === "all"
                ? buyers.length
                : buyers.filter((b) => b.category === cat.id).length;
            return (
              <button
                key={cat.id}
                onClick={() => setCategoryFilter(cat.id)}
                className={`px-3.5 py-2 rounded-2xl text-xs font-black whitespace-nowrap transition flex items-center gap-1.5 border ${
                  active
                    ? "bg-slate-900 text-white border-slate-900 shadow-md"
                    : "bg-white text-slate-700 border-slate-200 hover:border-emerald-300"
                }`}
              >
                <span>{cat.emoji}</span>
                <span>{trCat(cat.id)}</span>
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${active ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* PRODUCE EMOJI FILTER */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          <button
            onClick={() => setCropFilter("all")}
            className={`px-3 py-1.5 rounded-xl text-[11px] font-bold whitespace-nowrap transition border ${
              cropFilter === "all"
                ? "bg-emerald-600 text-white border-emerald-600"
                : "bg-white text-slate-600 border-slate-200 hover:bg-emerald-50"
            }`}
          >
            {t("allProduce")}
          </button>
          {CROPS.map((c) => (
            <button
              key={c.id}
              onClick={() => setCropFilter(c.id)}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-bold whitespace-nowrap transition border flex items-center gap-1 ${
                cropFilter === c.id
                  ? "bg-emerald-600 text-white border-emerald-600"
                  : "bg-white text-slate-600 border-slate-200 hover:bg-emerald-50"
              }`}
            >
              <span>{c.emoji}</span>
              <span>{trCrop(c.id)}</span>
            </button>
          ))}
        </div>
      </div>

      {/* CONFIRMED DEAL BANNER */}
      {lockedContract && (
        <div className="rounded-3xl bg-gradient-to-r from-emerald-900 to-teal-900 text-white p-5 sm:p-6 shadow-xl border-2 border-emerald-400 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-2xl bg-emerald-400/20 border border-emerald-300/40 flex items-center justify-center text-emerald-300 shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] font-black uppercase tracking-wider text-emerald-300">
                {t("confirmedContract")} • {lockedContract.contractNo}
              </div>
              <div className="text-base sm:text-lg font-black">
                {lockedContract.qtyQtl} Qtl → {lockedContract.buyerName}
              </div>
              <div className="text-xs text-emerald-100/85">
                {t("totalPayout")}: <strong className="text-amber-300">₹{lockedContract.totalAmount.toLocaleString()}</strong> • {lockedContract.paymentTerms}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 self-start sm:self-center shrink-0">
            <button
              onClick={() => {
                setCancelTarget({
                  id: lockedContract.id,
                  title: lockedContract.contractNo,
                  role: "Seller (Farmer)",
                });
                setLockedContract(null);
              }}
              className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black shadow"
            >
              {t("cancelOrder")}
            </button>
            <button
              onClick={() => setLockedContract(null)}
              className="px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-bold"
            >
              {t("dismiss")}
            </button>
          </div>
        </div>
      )}

      {/* BUYER QUOTATIONS GRID */}
      {filteredBuyers.length === 0 ? (
        <div className="ks-card rounded-3xl p-10 text-center space-y-2">
          <Building2 className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="font-black text-slate-800">No quotations match this filter</h3>
          <p className="text-xs text-slate-500">Try selecting "All Buyers" or "All Produce".</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {filteredBuyers.map((buyer) => {
            const cropMeta = CROPS.find((c) => c.id === buyer.targetCrop);
            const pct = Math.min(100, Math.round((buyer.fulfilledQtyQuintals / buyer.requiredQtyQuintals) * 100));
            const diff = buyer.offeredRatePerQtl - (buyer.mandiBenchmark || buyer.offeredRatePerQtl);
            const activeCounter = counterQuotes.find(
              (q) => q.buyerId === buyer.id && q.status !== "Cancelled"
            );
            const activeDeal = deals.find(
              (d) => d.buyerId === buyer.id && d.status !== "Cancelled" && d.status !== "Received"
            );
            const receivedDeal = deals.find(
              (d) => d.buyerId === buyer.id && d.status === "Received"
            );

            return (
              <div key={buyer.id} className="ks-card rounded-3xl p-5 flex flex-col justify-between gap-4">
                <div className="space-y-3.5">
                  {/* Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-sm shadow-sm shrink-0 ${buyer.brandColor || "bg-slate-900 text-white"}`}>
                        {buyer.logoText}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <h3 className="font-black text-slate-900 text-sm sm:text-base leading-tight">
                            {buyer.company}
                          </h3>
                          {buyer.verified && (
                            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-0.5 flex-wrap">
                          <span className="font-bold text-emerald-700">{tr(buyer.categoryLabel)}</span>
                          <span>•</span>
                          <span className="inline-flex items-center gap-0.5 font-bold text-amber-600">
                            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                            {buyer.rating}
                          </span>
                          <span>•</span>
                          <span className="text-[10px] font-mono bg-slate-100 px-1.5 py-0.5 rounded">
                            {buyer.quoteRef}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="text-lg sm:text-xl font-black text-emerald-700">
                        ₹{buyer.offeredRatePerQtl.toLocaleString()}
                      </div>
                      <div className="text-[10px] font-semibold text-slate-500">{t("perQuintal")}</div>
                      {diff > 0 && (
                        <div className="inline-flex items-center gap-0.5 text-[10px] font-black text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded-full mt-1">
                          <TrendingUp className="w-2.5 h-2.5" />
                          +₹{diff} {t("vsMandi")}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Crop & Details Box */}
                  <div className="rounded-2xl bg-slate-50 border border-slate-200/70 p-3.5 space-y-2 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-black text-slate-900 flex items-center gap-1.5">
                        <span className="text-base">{cropMeta?.emoji || "🌾"}</span>
                        {tr(buyer.cropName)}
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 shrink-0">
                        {tr(buyer.urgency)}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px] text-slate-600 pt-1">
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">{tr(buyer.deliveryWindow)}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">{buyer.distanceKm} km • {buyer.location}</span>
                      </div>
                      <div className="flex items-center gap-1.5 sm:col-span-2">
                        <BadgeIndianRupee className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span className="font-bold text-slate-800">{tr(buyer.paymentTerms)}</span>
                      </div>
                    </div>

                    {/* Fulfillment Progress */}
                    <div className="pt-2 space-y-1">
                      <div className="flex justify-between text-[10px] font-bold text-slate-500">
                        <span>{t("filled")}: {buyer.fulfilledQtyQuintals}/{buyer.requiredQtyQuintals} Qtl</span>
                        <span className="text-emerald-700">{Math.max(0, buyer.requiredQtyQuintals - buyer.fulfilledQtyQuintals)} Qtl {t("open")}</span>
                      </div>
                      <TractorProgressBar pct={pct} />
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="space-y-2 pt-1">
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    <button
                      onClick={() => handleOpenAccept(buyer)}
                      className="col-span-2 sm:col-span-1 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black transition flex items-center justify-center gap-1.5 active:scale-95"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{activeDeal ? t("addMore") : t("acceptQuote")}</span>
                    </button>
                    {activeCounter ? (
                      <button
                        onClick={() => cancelCounterQuote(activeCounter.id, "Seller (Farmer)")}
                        className="py-2.5 px-3 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-black transition flex items-center justify-center gap-1"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>{t("cancelBid")}</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => handleOpenCounterQuote(buyer)}
                        className="py-2.5 px-3 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-800 text-xs font-black transition flex items-center justify-center gap-1.5 active:scale-95"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>{t("counterBid")}</span>
                      </button>
                    )}
                    <a
                      href={`tel:${buyer.phone}`}
                      className="py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition flex items-center justify-center gap-1.5"
                    >
                      <PhoneCall className="w-3.5 h-3.5" />
                      <span>{t("callBtn")}</span>
                    </a>
                  </div>

                  {/* Inline Cancel Order directly on the card after accepting! */}
                  {activeDeal && (
                    <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                      <span className="font-bold text-emerald-900">
                        ✓ {activeDeal.contractNo} ({activeDeal.qtyQtl} Qtl)
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => markDealReceived(activeDeal.id)}
                          className="px-2 py-1 rounded-lg bg-emerald-600 text-white font-black text-[10px]"
                        >
                          {t("received")}
                        </button>
                        <button
                          onClick={() =>
                            setCancelTarget({
                              id: activeDeal.id,
                              title: activeDeal.contractNo,
                              role: "Seller (Farmer)",
                            })
                          }
                          className="px-2 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-black text-[10px]"
                        >
                          {t("cancelOrder")}
                        </button>
                      </div>
                    </div>
                  )}
                  {!activeDeal && receivedDeal && (
                    <div className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2.5 py-1.5 rounded-lg text-center">
                      Order {receivedDeal.contractNo} received — finalized
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* OPEN REVERSE MARKETING LOTS FROM FARMERS */}
      <div className="ks-card rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-black text-slate-900 text-base sm:text-lg">
              {t("liveFarmerLots")}
            </h3>
            <p className="text-xs text-slate-500">
              {t("liveFarmerLotsSub")}
            </p>
          </div>
          <span className="text-xs font-black px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
            {reverseListings.length} {t("activeLots")}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {reverseListings.map((lot) => {
            const crop = CROPS.find((c) => c.id === lot.cropId);
            return (
              <div key={lot.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold text-slate-500">{lot.lotCode}</span>
                  <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${lot.status === "Cancelled" ? "bg-rose-100 text-rose-700" : "bg-emerald-100 text-emerald-800"}`}>
                    {tr(lot.status)}
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="text-2xl">{crop?.emoji || "🌾"}</span>
                  <div>
                    <div className="font-black text-slate-900 text-sm">
                      {trCrop(lot.cropId || lot.cropName)} • {lot.qtyQtl} Qtl
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {lot.farmerName} • {lot.village}
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-slate-200 text-xs">
                  <span className="text-slate-500 font-medium">Target: <strong className="text-emerald-700">₹{lot.expectedPrice}/qtl</strong></span>
                  {lot.status !== "Cancelled" ? (
                    <button
                      onClick={() => cancelReverseListing(lot.id, "Seller (Farmer)", "Withdrawn before sale")}
                      className="text-[10px] font-black text-rose-600 hover:underline"
                    >
                      {t("cancelLot")}
                    </button>
                  ) : (
                    <span className="text-[10px] font-bold text-rose-500">Cancelled</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* RECENT DEALS SUMMARY WITH TWO-WAY CANCEL BEFORE RECEIVED */}
      {deals.length > 0 && (
        <div className="ks-card rounded-3xl p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-black text-slate-900 text-sm uppercase tracking-wider">
              {t("ordersDealStatus")} ({deals.length})
            </h3>
            <span className="text-[11px] font-semibold text-slate-500">
              {t("cancelHint")}
            </span>
          </div>
          <div className="space-y-2.5">
            {deals.map((d) => {
              const isFinal = d.status === "Received";
              const isCancelled = d.status === "Cancelled";
              return (
                <div
                  key={d.id}
                  className={`p-3.5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs ${
                    isCancelled
                      ? "bg-rose-50/70 border-rose-200"
                      : isFinal
                      ? "bg-slate-50 border-slate-200"
                      : "bg-emerald-50/80 border-emerald-200"
                  }`}
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <strong className="text-slate-900">{d.contractNo}</strong>
                      <span
                        className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                          isCancelled
                            ? "bg-rose-200 text-rose-900"
                            : isFinal
                            ? "bg-emerald-600 text-white"
                            : "bg-amber-100 text-amber-900"
                        }`}
                      >
                        {tr(d.status)}
                      </span>
                      <span className="font-black text-emerald-800">₹{d.totalAmount.toLocaleString()}</span>
                    </div>
                    <div className="text-slate-600">
                      {d.qtyQtl} Qtl ({d.cropName}) • {d.farmerName} → <strong>{d.buyerName}</strong>
                    </div>
                    {isCancelled && (
                      <div className="text-[11px] font-bold text-rose-700">
                        Cancelled by {d.cancelledBy}: {d.cancelReason}
                      </div>
                    )}
                    {isFinal && (
                      <div className="text-[11px] font-bold text-slate-500">
                        Order received — cancellation locked
                      </div>
                    )}
                  </div>

                  {!isFinal && !isCancelled && (
                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => markDealReceived(d.id)}
                        className="px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-black"
                      >
                        {t("markReceived")}
                      </button>
                      <button
                        onClick={() =>
                          setCancelTarget({ id: d.id, title: d.contractNo, role: "Seller (Farmer)" })
                        }
                        className="px-2.5 py-1.5 rounded-xl bg-white border border-rose-300 text-rose-700 hover:bg-rose-50 text-[11px] font-black"
                      >
                        {t("sellerCancel")}
                      </button>
                      <button
                        onClick={() =>
                          setCancelTarget({ id: d.id, title: d.contractNo, role: "Buyer" })
                        }
                        className="px-2.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-black"
                      >
                        {t("buyerCancel")}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* CANCEL ORDER MODAL (BOTH SELLER & BUYER) */}
      {cancelTarget && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full sm:max-w-md bg-white rounded-t-[28px] sm:rounded-3xl p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-black text-slate-900 text-lg">
                Cancel Order ({cancelTarget.role})
              </h3>
              <button type="button" onClick={() => setCancelTarget(null)} className="p-1.5 rounded-xl bg-slate-100">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-600">
              Cancelling <strong>{cancelTarget.title}</strong> as <strong>{cancelTarget.role}</strong> before it is received will restore the buyer's open quantity.
            </p>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Reason for Cancellation</label>
              <select
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold"
              >
                <option>Price or schedule changed</option>
                <option>Transport unavailable / delayed</option>
                <option>Quality mismatch before dispatch</option>
                <option>Duplicate or accidental order</option>
                <option>Buyer/Seller mutually agreed</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setCancelTarget(null)}
                className="py-2.5 rounded-xl bg-slate-100 text-slate-700 font-bold text-xs"
              >
                Keep Order
              </button>
              <button
                type="button"
                onClick={() => {
                  cancelDeal(cancelTarget.id, cancelTarget.role, cancelReason);
                  setCancelTarget(null);
                }}
                className="py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-black text-xs"
              >
                Confirm Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ACCEPT QUOTATION MODAL */}
      {activeDealBuyer && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <form
            onSubmit={handleConfirmDeal}
            className="w-full sm:max-w-md bg-white rounded-t-[28px] sm:rounded-3xl p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-black text-slate-900 text-lg">Confirm Quotation</h3>
              <button type="button" onClick={() => setActiveDealBuyer(null)} className="p-1.5 rounded-xl bg-slate-100">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-1">
              <div className="font-black text-slate-900 text-sm">{activeDealBuyer.company}</div>
              <div className="text-slate-600">{activeDealBuyer.cropName}</div>
              <div className="font-black text-emerald-700 text-base">
                ₹{activeDealBuyer.offeredRatePerQtl.toLocaleString()} / Quintal
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Quantity to Sell (Quintals)</label>
              <input
                type="number"
                min="1"
                max={activeDealBuyer.requiredQtyQuintals}
                value={dealQty}
                onChange={(e) => setDealQty(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-black focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-900">Estimated Payout</span>
              <span className="text-xl font-black text-emerald-700">
                ₹{(Number(dealQty || 0) * activeDealBuyer.offeredRatePerQtl).toLocaleString()}
              </span>
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm shadow-lg"
            >
              Lock Deal & Generate Contract
            </button>
          </form>
        </div>
      )}

      {/* COUNTER QUOTE MODAL */}
      {quoteBuyer && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <form
            onSubmit={handleSendCounterQuote}
            className="w-full sm:max-w-md bg-white rounded-t-[28px] sm:rounded-3xl p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-black text-slate-900 text-lg">Send Your Counter-Quote</h3>
              <button type="button" onClick={() => setQuoteBuyer(null)} className="p-1.5 rounded-xl bg-slate-100">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-600">
              Buyer <strong>{quoteBuyer.company}</strong> offered ₹{quoteBuyer.offeredRatePerQtl}/qtl. Enter your expected price:
            </p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Your Rate (₹/Qtl)</label>
                <input
                  type="number"
                  required
                  value={counterRate}
                  onChange={(e) => setCounterRate(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-black"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Quantity (Qtl)</label>
                <input
                  type="number"
                  required
                  value={counterQty}
                  onChange={(e) => setCounterQty(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-black"
                />
              </div>
            </div>
            {counterSentMsg ? (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-black text-center">
                ✓ Counter-quote submitted to {quoteBuyer.company}!
              </div>
            ) : (
              <button
                type="submit"
                className="w-full py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-sm shadow-lg"
              >
                Submit Counter-Quotation
              </button>
            )}
          </form>
        </div>
      )}

      {/* POST PRODUCE MODAL */}
      {showPostModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <form
            onSubmit={handlePostLot}
            className="w-full sm:max-w-md bg-white rounded-t-[28px] sm:rounded-3xl p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-black text-slate-900 text-lg">Post Harvest Lot</h3>
              <button type="button" onClick={() => setShowPostModal(false)} className="p-1.5 rounded-xl bg-slate-100">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Select Produce</label>
              <select
                value={postCropId}
                onChange={(e) => {
                  setPostCropId(e.target.value);
                  const found = CROPS.find((c) => c.id === e.target.value);
                  if (found) setPostPrice(found.avgPrice + 200);
                }}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold"
              >
                {CROPS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.emoji} {c.name} ({c.variety})
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Qty (Qtl)</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={postQty}
                  onChange={(e) => setPostQty(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-black"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Expected ₹</label>
                <input
                  type="number"
                  required
                  value={postPrice}
                  onChange={(e) => setPostPrice(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-black"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Grade</label>
                <select
                  value={postGrade}
                  onChange={(e) => setPostGrade(e.target.value)}
                  className="w-full px-2 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold"
                >
                  <option>Grade A</option>
                  <option>Grade B</option>
                  <option>Grade C</option>
                </select>
              </div>
            </div>
            {postSuccess ? (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-black text-center">
                ✓ Lot listed live for Vegetable Shops, Hotels, Functions, Blinkit & JioMart!
              </div>
            ) : (
              <button
                type="submit"
                className="w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm shadow-lg"
              >
                Publish Lot for Quotations
              </button>
            )}
          </form>
        </div>
      )}
    </div>
  );
}
