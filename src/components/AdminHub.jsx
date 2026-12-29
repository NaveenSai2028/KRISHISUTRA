import React, { useState } from "react";
import {
  ShieldCheck,
  Search,
  Trash2,
  CheckCircle2,
  RotateCcw,
  Users,
  Handshake,
  Truck,
  Building2,
  FileText,
} from "lucide-react";
import { useAppData } from "../context/AppDataContext";
import { useLanguage } from "../context/LanguageContext";

export default function AdminHub() {
  const { t, tr } = useLanguage();
  const {
    farmers,
    buyers,
    reverseListings,
    vehicleOwners,
    deals,
    vehicleBookings,
    counterQuotes,
    cancelDeal,
    markDealReceived,
    cancelVehicleBooking,
    markVehicleReceived,
    cancelCounterQuote,
    toggleStatus,
    deleteItem,
    resetDemoData,
  } = useAppData();

  const [section, setSection] = useState("farmers");
  const [query, setQuery] = useState("");

  const q = query.trim().toLowerCase();

  const tabs = [
    { id: "farmers", label: "Farmers", count: farmers.length, icon: Users },
    { id: "buyers", label: "Buyers & Quotes", count: buyers.length, icon: Building2 },
    { id: "reverse", label: "Reverse Marketing", count: reverseListings.length, icon: Handshake },
    { id: "vehicles", label: "Rental Vehicles", count: vehicleOwners.length, icon: Truck },
    { id: "activity", label: "Deals & Bookings", count: deals.length + vehicleBookings.length + counterQuotes.length, icon: FileText },
  ];

  return (
    <div className="space-y-6 animate-fade-up">
      {/* ADMIN HEADER */}
      <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 rounded-[28px] p-5 sm:p-8 text-white shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 bg-emerald-400/20 border border-emerald-400/30 px-3 py-1 rounded-full text-[11px] font-bold text-emerald-300 uppercase tracking-wider">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Platform Admin Console</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
            {t("adminHeading")}
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
            {t("adminSub")}
          </p>
        </div>

        <button
          onClick={resetDemoData}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{t("resetDemoData")}</span>
        </button>
      </div>

      {/* KPI COUNTERS */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = section === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setSection(t.id)}
              className={`p-4 rounded-2xl border text-left transition ${
                active
                  ? "bg-emerald-600 text-white border-emerald-600 shadow-lg"
                  : "ks-card text-slate-900 border-slate-200 hover:border-emerald-300"
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <Icon className={`w-4 h-4 ${active ? "text-emerald-100" : "text-emerald-600"}`} />
                <span className="text-2xl font-black">{t.count}</span>
              </div>
              <div className={`text-xs font-bold ${active ? "text-emerald-50" : "text-slate-600"}`}>
                {t.label}
              </div>
            </button>
          );
        })}
      </div>

      {/* SEARCH + CONTENT CARD */}
      <div className="ks-card rounded-3xl p-4 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="font-black text-slate-900 text-base sm:text-lg">
            {tabs.find((t) => t.id === section)?.label} Directory
          </h3>
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("searchPlaceholder")}
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>

        {/* FARMERS TABLE / CARDS */}
        {section === "farmers" && (
          <div className="space-y-2.5">
            {farmers
              .filter((f) => `${f.name} ${f.phone} ${f.village} ${(f.crops || []).join(" ")}`.toLowerCase().includes(q))
              .map((f) => (
                <div key={f.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <strong className="text-sm text-slate-900">{f.name}</strong>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${f.status === "Verified" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>
                        {tr(f.status)}
                      </span>
                    </div>
                    <div className="text-slate-600">{f.phone} • {f.village} • {f.acres} Acres • UPI: {f.upiId}</div>
                    <div className="text-slate-500">Crops: {(f.crops || []).join(", ")}</div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button onClick={() => toggleStatus("farmers", f.id)} className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 font-bold hover:bg-emerald-50 text-emerald-700 inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {f.status === "Verified" ? "Mark Pending" : "Verify"}
                    </button>
                    <button onClick={() => deleteItem("farmers", f.id)} className="p-1.5 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100" title="Remove">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
          </div>
        )}

        {/* BUYERS TABLE / CARDS */}
        {section === "buyers" && (
          <div className="space-y-2.5">
            {buyers
              .filter((b) => `${b.company} ${b.categoryLabel} ${b.cropName} ${b.location} ${b.phone}`.toLowerCase().includes(q))
              .map((b) => (
                <div key={b.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <strong className="text-sm text-slate-900">{b.company}</strong>
                      <span className="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 text-[10px] font-black">{tr(b.categoryLabel)}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${b.verified ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>
                        {b.verified ? tr("Verified") : tr("Pending")}
                      </span>
                    </div>
                    <div className="text-slate-700 font-semibold">
                      {b.cropName} • Quoted: <span className="text-emerald-700 font-black">₹{b.offeredRatePerQtl}/qtl</span> • Need: {b.requiredQtyQuintals} Qtl (Filled: {b.fulfilledQtyQuintals})
                    </div>
                    <div className="text-slate-500">{b.contactPerson} • {b.phone} • {b.location} • {b.paymentTerms}</div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button onClick={() => toggleStatus("buyers", b.id, "verified")} className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 font-bold text-emerald-700 hover:bg-emerald-50">
                      {b.verified ? "Unverify" : "Verify"}
                    </button>
                    <button onClick={() => deleteItem("buyers", b.id)} className="p-1.5 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
          </div>
        )}

        {/* REVERSE MARKETING LOTS */}
        {section === "reverse" && (
          <div className="space-y-2.5">
            {reverseListings
              .filter((r) => `${r.farmerName} ${r.cropName} ${r.village} ${r.lotCode}`.toLowerCase().includes(q))
              .map((r) => (
                <div key={r.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <strong className="text-sm text-slate-900">{r.cropName} • {r.qtyQtl} Qtl ({r.grade})</strong>
                      <span className="font-mono text-[10px] bg-white px-2 py-0.5 rounded border border-slate-200">{r.lotCode}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${r.status === "Open for Quotes" ? "bg-emerald-100 text-emerald-800" : "bg-slate-200 text-slate-700"}`}>
                        {tr(r.status)}
                      </span>
                    </div>
                    <div className="text-slate-600">{r.farmerName} • {r.phone} • {r.village} • Expected: <strong className="text-emerald-700">₹{r.expectedPrice}/qtl</strong></div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button onClick={() => toggleStatus("reverseListings", r.id, "status", "Open for Quotes", "Closed")} className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 font-bold text-slate-700 hover:bg-slate-100">
                      Toggle Status
                    </button>
                    <button onClick={() => deleteItem("reverseListings", r.id)} className="p-1.5 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
          </div>
        )}

        {/* RENTAL VEHICLES */}
        {section === "vehicles" && (
          <div className="space-y-2.5">
            {vehicleOwners
              .filter((v) => `${v.ownerName} ${v.vehicleType} ${v.vehiclePlate} ${v.hub} ${v.phone}`.toLowerCase().includes(q))
              .map((v) => (
                <div key={v.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <strong className="text-sm text-slate-900">{v.ownerName} — {v.vehicleType}</strong>
                      <span className="font-mono text-[10px] bg-white px-2 py-0.5 rounded border border-slate-200">{v.vehiclePlate}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${v.verified ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>
                        {v.verified ? tr("Verified") : tr("Pending")}
                      </span>
                    </div>
                    <div className="text-slate-600">{v.phone} • Hub: {v.hub} • Capacity: {v.capacityQtl} Qtl • ₹{v.baseFare} base + ₹{v.perKmRate}/km</div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button onClick={() => toggleStatus("vehicleOwners", v.id, "verified")} className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 font-bold text-emerald-700 hover:bg-emerald-50">
                      {v.verified ? "Unverify" : "Verify"}
                    </button>
                    <button onClick={() => deleteItem("vehicleOwners", v.id)} className="p-1.5 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
          </div>
        )}

        {/* LIVE DEALS, COUNTER-QUOTES & VEHICLE BOOKINGS */}
        {section === "activity" && (
          <div className="space-y-4">
            {deals.length === 0 && vehicleBookings.length === 0 && counterQuotes.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500">
                No deals, counter-quotes, or vehicle bookings yet. Try accepting a quote or booking a vehicle!
              </div>
            ) : (
              <>
                {deals.map((d) => (
                  <div key={d.id} className={`p-4 rounded-2xl border text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${d.status === "Cancelled" ? "bg-rose-50 border-rose-200" : "bg-emerald-50 border-emerald-200"}`}>
                    <div>
                      <strong className="text-slate-900">DEAL {d.contractNo}</strong> ({d.status}) — {d.farmerName} → <strong>{d.buyerName}</strong> ({d.qtyQtl} Qtl {d.cropName})
                      {d.status === "Cancelled" && (
                        <div className="text-rose-700 font-bold mt-0.5">Cancelled by {d.cancelledBy}: {d.cancelReason}</div>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <strong className="text-emerald-800">₹{d.totalAmount.toLocaleString()}</strong>
                      {d.status !== "Received" && d.status !== "Cancelled" && (
                        <>
                          <button onClick={() => markDealReceived(d.id)} className="px-2 py-1 rounded-lg bg-emerald-600 text-white font-bold">Received</button>
                          <button onClick={() => cancelDeal(d.id, "Admin", "Cancelled from Admin Console")} className="px-2 py-1 rounded-lg bg-rose-600 text-white font-bold">Cancel</button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
                {counterQuotes.map((cq) => (
                  <div key={cq.id} className={`p-4 rounded-2xl border text-xs flex flex-wrap items-center justify-between gap-2 ${cq.status === "Cancelled" ? "bg-rose-50 border-rose-200" : "bg-indigo-50 border-indigo-200"}`}>
                    <div>
                      <strong className="text-indigo-900">COUNTER-QUOTE</strong> ({cq.status}) — {cq.farmerName} offered <strong>₹{cq.quotedRate}/qtl</strong> for {cq.qtyQtl} Qtl to {cq.buyerName}
                    </div>
                    {cq.status !== "Cancelled" ? (
                      <button
                        onClick={() => cancelCounterQuote(cq.id, "Admin")}
                        className="px-2.5 py-1 rounded-lg bg-rose-600 text-white font-bold"
                      >
                        Cancel Bid
                      </button>
                    ) : (
                      <span className="font-bold text-rose-700">Cancelled</span>
                    )}
                  </div>
                ))}
                {vehicleBookings.map((b) => (
                  <div key={b.id} className={`p-4 rounded-2xl border text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${b.status === "Cancelled" ? "bg-rose-50 border-rose-200" : "bg-amber-50 border-amber-200"}`}>
                    <div>
                      <strong className="text-slate-900">TRIP {b.bookingCode}</strong> ({b.status}) — {b.vehicleType} ({b.qtyQtl} Qtl {b.cropName}) → {b.destination} • Driver: {b.driverName}
                      {b.status === "Cancelled" && (
                        <div className="text-rose-700 font-bold mt-0.5">Cancelled by {b.cancelledBy}: {b.cancelReason}</div>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <strong className="text-amber-900">₹{b.fare.toLocaleString()}</strong>
                      {b.status !== "Received" && b.status !== "Cancelled" && (
                        <>
                          <button onClick={() => markVehicleReceived(b.id)} className="px-2 py-1 rounded-lg bg-emerald-600 text-white font-bold">Delivered</button>
                          <button onClick={() => cancelVehicleBooking(b.id, "Admin", "Cancelled from Admin Console")} className="px-2 py-1 rounded-lg bg-rose-600 text-white font-bold">Cancel</button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
