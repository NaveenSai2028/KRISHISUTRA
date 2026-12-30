import React, { useMemo, useState } from "react";
import {
  MapPin,
  Package,
  Truck,
  CheckCircle2,
  Receipt,
  PhoneCall,
  IndianRupee,
  PlusCircle,
  Handshake,
  Trash2,
  CalendarClock,
} from "lucide-react";
import confetti from "canvas-confetti";
import { CROPS } from "../data/mockData";
import { useAppData } from "../context/AppDataContext";
import LiveVehicleTracker from "./LiveVehicleTracker";

const FEE_RATE = 0.05;

const BUYER_TYPES = [
  { id: "all", label: "All Buyers", emoji: "🌐" },
  { id: "quick_commerce", label: "Blinkit / JioMart", emoji: "⚡" },
  { id: "function", label: "Functions & Events", emoji: "🎉" },
  { id: "hotel", label: "Hotels & Dining", emoji: "🏨" },
  { id: "veg_shop", label: "Vegetable Shops", emoji: "🥦" },
  { id: "other", label: "Others / Bulk", emoji: "📦" },
];

function inferBuyerCategory(name = "") {
  const s = name.toLowerCase();
  if (s.includes("blinkit") || s.includes("jiomart") || s.includes("jio")) return "quick_commerce";
  if (s.includes("hotel") || s.includes("regency") || s.includes("bhavan") || s.includes("kitchen")) return "hotel";
  if (s.includes("kalyana") || s.includes("wedding") || s.includes("event") || s.includes("function") || s.includes("cater")) return "function";
  if (s.includes("veg") || s.includes("mart") || s.includes("shop") || s.includes("fresh")) return "veg_shop";
  return "other";
}

export default function BuyerReverseHub({ role = "buyer", activeSection = "ord_live" }) {
  const {
    authUser,
    farmers,
    buyers,
    reverseListings,
    deals,
    counterQuotes,
    vehicleBookings,
    confirmDeal,
    markDealReceived,
    cancelDeal,
    registerBuyer,
    registerReverseListing,
    cancelReverseListing,
    cancelCounterQuote,
    updateVehicleTracking,
    markVehicleReceived,
    cancelVehicleBooking,
    deleteItem,
  } = useAppData();

  const isReverse = role === "reverse";

  const [lotCropId, setLotCropId] = useState("tomato");
  const [lotQty, setLotQty] = useState("25");
  const [lotPrice, setLotPrice] = useState("2250");
  const [lotPosted, setLotPosted] = useState(false);

  // Buyer Bulk Order / Requirement state
  const [buyerTypeFilter, setBuyerTypeFilter] = useState("all");
  const [bulkCategory, setBulkCategory] = useState(() => inferBuyerCategory(authUser?.name));
  const [bulkCropId, setBulkCropId] = useState("tomato");
  const [bulkQty, setBulkQty] = useState("50");
  const [bulkRate, setBulkRate] = useState("2300");
  const [bulkWindow, setBulkWindow] = useState("Daily, 06:00 AM");
  const [bulkFrequency, setBulkFrequency] = useState("Daily");
  const [bulkQuality, setBulkQuality] = useState("Fresh Grade-A produce");
  const [bulkPosted, setBulkPosted] = useState(false);

  const myDailyBids = useMemo(() => {
    const myName = (authUser?.name || "").toLowerCase();
    const myPhone = authUser?.phone || "";
    return buyers.filter(
      (b) =>
        (myPhone && b.phone === myPhone) ||
        (myName && b.company.toLowerCase().includes(myName.split(" ")[0]))
    );
  }, [buyers, authUser]);

  const filteredBuyers = useMemo(() => {
    if (buyerTypeFilter === "all") return buyers;
    return buyers.filter((b) => b.category === buyerTypeFilter);
  }, [buyers, buyerTypeFilter]);

  const runningDeals = useMemo(
    () => deals.filter((d) => d.status !== "Received" && d.status !== "Cancelled"),
    [deals]
  );
  const completedDeals = useMemo(
    () => deals.filter((d) => d.status === "Received"),
    [deals]
  );
  const activeTransport = useMemo(
    () =>
      vehicleBookings.find(
        (b) => b.status !== "Cancelled" && b.status !== "Received"
      ) || vehicleBookings[0] || null,
    [vehicleBookings]
  );

  const totalGross = useMemo(
    () =>
      deals
        .filter((d) => d.status !== "Cancelled")
        .reduce((s, d) => s + (Number(d.totalAmount) || 0), 0),
    [deals]
  );
  const platformFee = Math.round(totalGross * FEE_RATE);
  const netAmount = totalGross - platformFee;

  const handleBuyLot = (lot) => {
    const qty = Number(lot.qtyQtl) || 10;
    const rate = Number(lot.expectedPrice) || 2000;
    const catLabel =
      BUYER_TYPES.find((t) => t.id === bulkCategory)?.label || "Bulk Buyer Order";
    confirmDeal({
      buyerId: authUser?.id || "buyer-live",
      buyerName: authUser?.name || "Verified Buyer",
      categoryLabel: catLabel,
      farmerName: lot.farmerName,
      cropName: lot.cropName,
      qtyQtl: qty,
      ratePerQtl: rate,
      totalAmount: qty * rate,
      paymentTerms: "Instant UPI on Weighment",
    });
    confetti({ particleCount: 75, spread: 65, origin: { y: 0.6 } });
  };

  const handlePostBulkRequirement = (e) => {
    e.preventDefault();
    const crop = CROPS.find((c) => c.id === bulkCropId) || CROPS[0];
    registerBuyer({
      company: authUser?.name || "Verified Bulk Buyer",
      contactPerson: authUser?.name || "Purchase Manager",
      phone: authUser?.phone || "+91 98490 21401",
      location: authUser?.village || "Palamaner Market Hub",
      category: bulkCategory,
      targetCrop: crop.id,
      cropName: `${crop.name} (${crop.variety})`,
      requiredQtyQuintals: Number(bulkQty) || 50,
      offeredRatePerQtl: Number(bulkRate) || crop.avgPrice + 150,
      deliveryWindow: `${bulkFrequency} • ${bulkWindow}`,
      minQuality: bulkQuality || "Fresh Grade-A produce",
      paymentTerms:
        bulkCategory === "quick_commerce"
          ? "Instant UPI within 2 hrs of QC"
          : bulkCategory === "function"
          ? "50% Advance UPI + 50% on Delivery"
          : "Instant UPI / Bank Transfer on Delivery",
      urgency: `${bulkFrequency} ${BUYER_TYPES.find((t) => t.id === bulkCategory)?.label || "Order"}`,
    });
    setBulkPosted(true);
    confetti({ particleCount: 80, spread: 65, origin: { y: 0.6 } });
    setTimeout(() => setBulkPosted(false), 2600);
  };

  const handlePostLot = (e) => {
    e.preventDefault();
    const crop = CROPS.find((c) => c.id === lotCropId) || CROPS[0];
    registerReverseListing({
      farmerName: authUser?.name || "Farmer Seller",
      phone: authUser?.phone || "+91 94402 10821",
      village: authUser?.village || "Palamaner Rural",
      cropId: crop.id,
      cropName: crop.name,
      qtyQtl: Number(lotQty) || 20,
      grade: "Grade A",
      expectedPrice: Number(lotPrice) || crop.avgPrice,
      harvestDate: "Ready Now",
    });
    setLotPosted(true);
    confetti({ particleCount: 65, spread: 60, origin: { y: 0.6 } });
    setTimeout(() => setLotPosted(false), 2500);
  };

  return (
    <div className="space-y-6 animate-fade-up">
      {/* CLEAN ROLE HERO */}
      <div className="ks-hero-mesh rounded-[28px] p-5 sm:p-7 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 bg-amber-400/20 border border-amber-300/30 px-3 py-1 rounded-full text-[11px] font-bold text-amber-200 uppercase tracking-wider">
            <Handshake className="w-3.5 h-3.5" />
            <span>{isReverse ? "Reverse Market Workspace" : "Buyer Orders Workspace"}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
            {activeSection === "ord_daily" && "My Daily Requirement & Bid Settings"}
            {activeSection === "ord_live" && "Live Location — Delivery Tracking"}
            {activeSection === "ord_available" && (isReverse ? "Available Lots & Buyer Quotes" : "Bulk Orders — Shops, Hotels, Functions, Blinkit & JioMart")}
            {activeSection === "ord_running" && "Running Orders & Quotes"}
            {activeSection === "ord_completed" && "Completed Orders"}
            {activeSection === "ord_transactions" && "Transaction History"}
          </h2>
          <p className="text-xs sm:text-sm text-emerald-50/85">
            {isReverse
              ? "Manage your harvest lots, track live vehicles, and monitor payouts."
              : "Browse farmer produce lots, track deliveries in real time, and review transactions."}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2 shrink-0">
          <div className="rounded-2xl bg-white/10 border border-white/15 px-3.5 py-2.5 text-center">
            <div className="text-[10px] font-bold text-amber-200 uppercase">Available</div>
            <div className="text-xl font-black">
              {isReverse ? buyers.length : reverseListings.filter((l) => l.status !== "Cancelled").length}
            </div>
          </div>
          <div className="rounded-2xl bg-white/10 border border-white/15 px-3.5 py-2.5 text-center">
            <div className="text-[10px] font-bold text-emerald-200 uppercase">Running</div>
            <div className="text-xl font-black">{runningDeals.length}</div>
          </div>
          <div className="rounded-2xl bg-white/10 border border-white/15 px-3.5 py-2.5 text-center">
            <div className="text-[10px] font-bold text-white/80 uppercase">Completed</div>
            <div className="text-xl font-black text-amber-300">{completedDeals.length}</div>
          </div>
        </div>
      </div>

      {/* DEDICATED TAB: MY DAILY REQUIREMENT & BID SETTINGS */}
      {activeSection === "ord_daily" && !isReverse && (
        <div className="space-y-5">
          <form onSubmit={handlePostBulkRequirement} className="ks-card rounded-3xl p-5 sm:p-6 space-y-4 border-2 border-emerald-300/80">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-black text-slate-900 text-base sm:text-lg flex items-center gap-2">
                    <CalendarClock className="w-5 h-5 text-emerald-600" />
                    My Daily Requirement & Bid Settings
                  </h3>
                  <p className="text-xs text-slate-500">
                    Signed in as <strong className="text-slate-800">{authUser?.name}</strong> — set your daily crop type, required quantity & bid price. Published live to all farmers!
                  </p>
                </div>
                <span className="text-[11px] font-black px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  {myDailyBids.length} Active Bid{myDailyBids.length === 1 ? "" : "s"}
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {BUYER_TYPES.filter((bt) => bt.id !== "all").map((bt) => (
                  <button
                    type="button"
                    key={bt.id}
                    onClick={() => setBulkCategory(bt.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-black border transition flex items-center gap-1 ${
                      bulkCategory === bt.id
                        ? "bg-slate-900 text-amber-300 border-slate-900 shadow"
                        : "bg-slate-50 text-slate-700 border-slate-200 hover:border-emerald-400"
                    }`}
                  >
                    <span>{bt.emoji}</span>
                    <span>{bt.label}</span>
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5">
                <select
                  value={bulkCropId}
                  onChange={(e) => setBulkCropId(e.target.value)}
                  className="px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold"
                >
                  {CROPS.map((c) => (
                    <option key={c.id} value={c.id}>{c.emoji} {c.name}</option>
                  ))}
                </select>
                <input
                  type="number"
                  min="1"
                  value={bulkQty}
                  onChange={(e) => setBulkQty(e.target.value)}
                  placeholder="Required Qty (Qtl)"
                  className="px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold"
                />
                <input
                  type="number"
                  min="100"
                  value={bulkRate}
                  onChange={(e) => setBulkRate(e.target.value)}
                  placeholder="Bid ₹ / Qtl"
                  className="px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold"
                />
                <select
                  value={bulkFrequency}
                  onChange={(e) => setBulkFrequency(e.target.value)}
                  className="px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold"
                >
                  <option value="Daily">Every Day (Daily)</option>
                  <option value="Every 2 Days">Every 2 Days</option>
                  <option value="Weekly">Weekly Standing</option>
                  <option value="One-Time Bulk">One-Time Bulk Event</option>
                </select>
                <input
                  type="text"
                  value={bulkWindow}
                  onChange={(e) => setBulkWindow(e.target.value)}
                  placeholder="Time e.g. 06:00 AM"
                  className="px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold"
                />
                <button
                  type="submit"
                  className="py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black transition shadow"
                >
                  {bulkPosted ? "✓ Saved Live!" : "Save Daily Bid"}
                </button>
              </div>

              <input
                type="text"
                value={bulkQuality}
                onChange={(e) => setBulkQuality(e.target.value)}
                placeholder="Quality requirement (e.g., Fresh Grade-A, 60mm firm red, packed in 20kg crates)"
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium"
              />

              {myDailyBids.length > 0 && (
                <div className="pt-2 border-t border-slate-100 space-y-2">
                  <div className="text-[10px] font-black uppercase tracking-wider text-slate-500">
                    My Active Requirements & Bids ({myDailyBids.length})
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {myDailyBids.map((b) => (
                      <div key={b.id} className="p-3 rounded-2xl bg-emerald-50/70 border border-emerald-200 flex items-center justify-between gap-2 text-xs">
                        <div className="min-w-0">
                          <div className="font-black text-slate-900 truncate">{b.cropName}</div>
                          <div className="text-slate-600 truncate">
                            Need <strong>{b.requiredQtyQuintals} Qtl</strong> • {b.deliveryWindow}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="font-black text-emerald-800 text-sm">₹{Number(b.offeredRatePerQtl).toLocaleString()}</span>
                          <button
                            type="button"
                            onClick={() => deleteItem("buyers", b.id)}
                            className="p-1.5 rounded-lg bg-white hover:bg-rose-50 text-rose-600 border border-rose-200"
                            title="Remove daily bid"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </form>
        </div>
      )}

      {/* LIVE LOCATION TRACKING ONLY */}
      {activeSection === "ord_live" && (
        <div className="space-y-5">
          {activeTransport ? (
            <LiveVehicleTracker
              booking={activeTransport}
              onUpdateTracking={updateVehicleTracking}
              onMarkDelivered={markVehicleReceived}
              onCancel={(id) => cancelVehicleBooking(id, isReverse ? "Seller" : "Buyer", "Cancelled before delivery")}
            />
          ) : (
            <div className="ks-card rounded-3xl p-8 text-center space-y-2">
              <Truck className="w-10 h-10 text-emerald-600 mx-auto" />
              <h3 className="font-black text-slate-900 text-lg">No Active Shipment to Track</h3>
              <p className="text-xs text-slate-500">
                Once a vehicle is booked for your order, its live location, speed, and ETA appear here.
              </p>
            </div>
          )}

          {/* FARMER PICKUP DIRECTORY */}
          <div className="ks-card rounded-3xl p-5 sm:p-6 space-y-3">
            <h3 className="font-black text-slate-900 text-base flex items-center gap-2">
              <MapPin className="w-4 h-4 text-emerald-600" />
              Active Farmer Locations ({farmers.length})
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {farmers.map((f) => (
                <div key={f.id} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5 text-xs">
                  <div className="font-black text-slate-900 text-sm">{f.name}</div>
                  <div className="text-slate-600 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                    <span>{f.village}</span>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[11px] text-slate-500">{(f.crops || []).join(", ")}</span>
                    <a href={`tel:${f.phone}`} className="text-emerald-700 font-bold inline-flex items-center gap-1">
                      <PhoneCall className="w-3 h-3" /> Call
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* AVAILABLE ORDERS / LOTS */}
      {activeSection === "ord_available" && (
        <div className="space-y-5">
          {!isReverse && (
            <form onSubmit={handlePostBulkRequirement} className="ks-card rounded-3xl p-5 sm:p-6 space-y-4 border-2 border-emerald-200/80">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-black text-slate-900 text-base flex items-center gap-2">
                    <PlusCircle className="w-4 h-4 text-emerald-600" />
                    Post Bulk Purchase Quote (Live to All Farmers)
                  </h3>
                  <p className="text-xs text-slate-500">
                    For Functions, Hotels, Vegetable Shopkeepers, Blinkit, JioMart & Bulk Traders.
                  </p>
                </div>
              </div>

              {/* Buyer Type Pills */}
              <div className="flex flex-wrap gap-2">
                {BUYER_TYPES.filter((bt) => bt.id !== "all").map((bt) => {
                  const active = bulkCategory === bt.id;
                  return (
                    <button
                      type="button"
                      key={bt.id}
                      onClick={() => setBulkCategory(bt.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-black border transition flex items-center gap-1.5 ${
                        active
                          ? "bg-slate-900 text-amber-300 border-slate-900 shadow"
                          : "bg-slate-50 text-slate-700 border-slate-200 hover:border-emerald-400"
                      }`}
                    >
                      <span>{bt.emoji}</span>
                      <span>{bt.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
                <select
                  value={bulkCropId}
                  onChange={(e) => setBulkCropId(e.target.value)}
                  className="px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold"
                >
                  {CROPS.map((c) => (
                    <option key={c.id} value={c.id}>{c.emoji} {c.name}</option>
                  ))}
                </select>
                <input
                  type="number"
                  min="1"
                  value={bulkQty}
                  onChange={(e) => setBulkQty(e.target.value)}
                  placeholder="Bulk Qty (Qtl)"
                  className="px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold"
                />
                <input
                  type="number"
                  min="100"
                  value={bulkRate}
                  onChange={(e) => setBulkRate(e.target.value)}
                  placeholder="Offer ₹ / Qtl"
                  className="px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold"
                />
                <input
                  type="text"
                  value={bulkWindow}
                  onChange={(e) => setBulkWindow(e.target.value)}
                  placeholder="Delivery window"
                  className="px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold"
                />
                <button
                  type="submit"
                  className="py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black transition shadow"
                >
                  {bulkPosted ? "✓ Bulk Quote Live!" : "Publish Bulk Order"}
                </button>
              </div>
            </form>
          )}

          {isReverse && (
            <form onSubmit={handlePostLot} className="ks-card rounded-3xl p-5 space-y-3">
              <h3 className="font-black text-slate-900 text-base flex items-center gap-2">
                <PlusCircle className="w-4 h-4 text-emerald-600" />
                Post New Harvest Lot for Direct Quotes
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                <select
                  value={lotCropId}
                  onChange={(e) => setLotCropId(e.target.value)}
                  className="px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold"
                >
                  {CROPS.map((c) => (
                    <option key={c.id} value={c.id}>{c.emoji} {c.name}</option>
                  ))}
                </select>
                <input
                  type="number"
                  min="1"
                  value={lotQty}
                  onChange={(e) => setLotQty(e.target.value)}
                  placeholder="Qty (Qtl)"
                  className="px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold"
                />
                <input
                  type="number"
                  min="100"
                  value={lotPrice}
                  onChange={(e) => setLotPrice(e.target.value)}
                  placeholder="Expected ₹/Qtl"
                  className="px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold"
                />
                <button
                  type="submit"
                  className="py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black"
                >
                  {lotPosted ? "✓ Lot Live!" : "Publish Lot"}
                </button>
              </div>
            </form>
          )}

          <div className="ks-card rounded-3xl p-5 sm:p-6 space-y-3">
            <h3 className="font-black text-slate-900 text-base flex items-center gap-2">
              <Package className="w-4 h-4 text-emerald-600" />
              {isReverse ? `Your Reverse Market Lots (${reverseListings.length})` : `Available Farmer Lots (${reverseListings.length})`}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {reverseListings.map((lot) => {
                const isCancelled = lot.status === "Cancelled";
                return (
                  <div key={lot.id} className={`p-4 rounded-2xl border space-y-2 ${isCancelled ? "bg-rose-50 border-rose-200" : "bg-slate-50 border-slate-200"}`}>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">{lot.lotCode}</span>
                      <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${isCancelled ? "bg-rose-200 text-rose-900" : "bg-amber-100 text-amber-900"}`}>{lot.status}</span>
                    </div>
                    <div className="font-black text-slate-900">{lot.cropName} — {lot.qtyQtl} Qtl</div>
                    <div className="text-xs text-slate-600">{lot.farmerName} • {lot.village}</div>
                    <div className="text-base font-black text-emerald-700">₹{Number(lot.expectedPrice).toLocaleString()} / Qtl</div>
                    {!isCancelled && (
                      <div className="flex items-center gap-2 pt-1">
                        {!isReverse ? (
                          <button
                            onClick={() => handleBuyLot(lot)}
                            className="flex-1 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black"
                          >
                            Place Order
                          </button>
                        ) : (
                          <button
                            onClick={() => cancelReverseListing(lot.id, "Seller", "Lot withdrawn")}
                            className="flex-1 py-2 rounded-xl bg-white border border-rose-300 text-rose-700 text-xs font-black"
                          >
                            Withdraw Lot
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Live Bulk Buyer Quotes grouped by Channel */}
          <div className="ks-card rounded-3xl p-5 sm:p-6 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-black text-slate-900 text-base">
                Active Bulk Buyer Quotes ({filteredBuyers.length})
              </h3>
            </div>
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
              {BUYER_TYPES.map((bt) => {
                const active = buyerTypeFilter === bt.id;
                const count =
                  bt.id === "all"
                    ? buyers.length
                    : buyers.filter((b) => b.category === bt.id).length;
                return (
                  <button
                    key={bt.id}
                    type="button"
                    onClick={() => setBuyerTypeFilter(bt.id)}
                    className={`px-3 py-1.5 rounded-xl text-[11px] font-black whitespace-nowrap border transition flex items-center gap-1 ${
                      active
                        ? "bg-emerald-700 text-white border-emerald-700"
                        : "bg-slate-50 text-slate-700 border-slate-200 hover:border-emerald-300"
                    }`}
                  >
                    <span>{bt.emoji}</span>
                    <span>{bt.label}</span>
                    <span className={`px-1.5 py-0.5 rounded-full text-[9px] ${active ? "bg-white/20" : "bg-slate-200 text-slate-700"}`}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredBuyers.map((b) => (
                <div key={b.id} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-black text-slate-900 truncate">{b.company}</span>
                    <span className="text-[9px] font-black px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 shrink-0">
                      {b.categoryLabel}
                    </span>
                  </div>
                  <div className="text-slate-700 font-semibold">{b.cropName}</div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-slate-500">
                      Need: <strong>{b.requiredQtyQuintals} Qtl</strong>
                    </span>
                    <span className="font-black text-emerald-700 text-sm">
                      ₹{Number(b.offeredRatePerQtl).toLocaleString()} / Qtl
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-500">{b.deliveryWindow} • {b.paymentTerms}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* RUNNING ORDERS */}
      {activeSection === "ord_running" && (
        <div className="space-y-4">
          <div className="ks-card rounded-3xl p-5 sm:p-6 space-y-3">
            <h3 className="font-black text-slate-900 text-base">Active Orders ({runningDeals.length})</h3>
            {runningDeals.length === 0 ? (
              <div className="p-6 text-center text-sm text-slate-500">No active running orders yet.</div>
            ) : (
              runningDeals.map((d) => (
                <div key={d.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div>
                    <div className="flex items-center gap-2">
                      <strong>{d.contractNo}</strong>
                      <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-100 text-amber-900">{d.status}</span>
                      <span className="font-black text-emerald-700">₹{Number(d.totalAmount).toLocaleString()}</span>
                    </div>
                    <div className="text-slate-700 font-semibold mt-0.5">
                      {d.farmerName} → {d.buyerName} • {d.qtyQtl} Qtl {d.cropName}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => markDealReceived(d.id)}
                      className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-black"
                    >
                      Mark Received
                    </button>
                    <button
                      onClick={() => cancelDeal(d.id, isReverse ? "Seller" : "Buyer", "Cancelled before receipt")}
                      className="px-3 py-1.5 rounded-xl bg-white border border-rose-300 text-rose-700 font-black"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {counterQuotes.length > 0 && (
            <div className="ks-card rounded-3xl p-5 space-y-2.5">
              <h3 className="font-black text-slate-900 text-sm uppercase tracking-wider">Counter Quotes ({counterQuotes.length})</h3>
              {counterQuotes.map((q) => (
                <div key={q.id} className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2 text-xs">
                  <div>
                    <strong>{q.buyerName}</strong> • {q.cropName} • ₹{Number(q.quotedRate).toLocaleString()}/qtl ({q.qtyQtl} Qtl)
                  </div>
                  {q.status !== "Cancelled" ? (
                    <button
                      onClick={() => cancelCounterQuote(q.id, isReverse ? "Seller" : "Buyer")}
                      className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 font-bold"
                    >
                      Cancel
                    </button>
                  ) : (
                    <span className="text-rose-700 font-bold">Cancelled</span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* COMPLETED ORDERS */}
      {activeSection === "ord_completed" && (
        <div className="ks-card rounded-3xl p-5 sm:p-6 space-y-3">
          <h3 className="font-black text-slate-900 text-base flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            Completed Orders ({completedDeals.length})
          </h3>
          {completedDeals.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">Completed orders will appear here once marked received.</div>
          ) : (
            completedDeals.map((d) => (
              <div key={d.id} className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div>
                  <strong>{d.contractNo}</strong> • {d.farmerName} → {d.buyerName}
                  <div className="text-slate-600">{d.qtyQtl} Qtl {d.cropName}</div>
                </div>
                <div className="font-black text-emerald-800 text-sm">₹{Number(d.totalAmount).toLocaleString()}</div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TRANSACTION HISTORY */}
      {activeSection === "ord_transactions" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="ks-card rounded-3xl p-5">
              <div className="text-[11px] font-black uppercase text-slate-500 flex items-center justify-between">
                <span>Total Deal Value</span>
                <IndianRupee className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="text-2xl font-black text-slate-900 mt-1">₹{totalGross.toLocaleString()}</div>
            </div>
            <div className="ks-card rounded-3xl p-5">
              <div className="text-[11px] font-black uppercase text-slate-500">Platform Fee (5%)</div>
              <div className="text-2xl font-black text-amber-700 mt-1">₹{platformFee.toLocaleString()}</div>
            </div>
            <div className="rounded-3xl p-5 bg-gradient-to-br from-emerald-700 to-teal-700 text-white shadow-lg">
              <div className="text-[11px] font-black uppercase text-emerald-100">
                {isReverse ? "Net Payout (95%)" : "Active Order Total"}
              </div>
              <div className="text-2xl font-black mt-1">
                ₹{(isReverse ? netAmount : totalGross).toLocaleString()}
              </div>
            </div>
          </div>

          <div className="ks-card rounded-3xl p-5 sm:p-6 space-y-2.5">
            <h3 className="font-black text-slate-900 text-base flex items-center gap-2">
              <Receipt className="w-4 h-4 text-emerald-600" />
              All Transactions ({deals.length})
            </h3>
            {deals.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500">No deal transactions yet.</div>
            ) : (
              deals.map((d) => {
                const cancelled = d.status === "Cancelled";
                const fee = cancelled ? 0 : Math.round(Number(d.totalAmount) * FEE_RATE);
                return (
                  <div key={d.id} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div>
                      <div className="flex items-center gap-2">
                        <strong>{d.contractNo}</strong>
                        <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${cancelled ? "bg-rose-100 text-rose-800" : d.status === "Received" ? "bg-emerald-600 text-white" : "bg-amber-100 text-amber-900"}`}>
                          {d.status}
                        </span>
                      </div>
                      <div className="text-slate-600">{d.farmerName} → {d.buyerName} • {d.qtyQtl} Qtl {d.cropName}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-black text-slate-900">
                        {cancelled ? "₹0" : `₹${Number(d.totalAmount).toLocaleString()}`}
                      </div>
                      <div className="text-[10px] text-slate-500">
                        {cancelled ? "Cancelled" : `5% Fee ₹${fee} • Net ₹${(Number(d.totalAmount) - fee).toLocaleString()}`}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
