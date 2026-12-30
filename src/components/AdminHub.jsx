import React, { useState, useMemo } from "react";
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
  IndianRupee,
  TrendingUp,
  Percent,
  Receipt,
  FileDown,
} from "lucide-react";
import { useAppData } from "../context/AppDataContext";
import { useLanguage } from "../context/LanguageContext";
import { downloadInvoicePdf } from "../utils/invoicePdf";

const ADMIN_PROFIT_RATE = 0.05; // 5% platform profit on every transaction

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

  const [section, setSection] = useState("transactions");
  const [query, setQuery] = useState("");

  const q = query.trim().toLowerCase();

  // Build unified transaction ledger with 5% admin profit calculation
  const { allTransactions, summary } = useMemo(() => {
    const dealTx = deals.map((d) => {
      const gross = Number(d.totalAmount) || 0;
      const isCancelled = d.status === "Cancelled";
      const adminProfit = isCancelled ? 0 : Math.round(gross * ADMIN_PROFIT_RATE);
      return {
        id: d.id,
        ref: d.contractNo,
        type: "deal",
        typeLabel: "Produce Deal",
        parties: `${d.farmerName} → ${d.buyerName}`,
        detail: `${d.qtyQtl} Qtl • ${d.cropName}`,
        gross,
        adminProfit,
        netPayout: isCancelled ? 0 : gross - adminProfit,
        status: d.status,
        cancelledBy: d.cancelledBy,
        cancelReason: d.cancelReason,
        createdAt: d.createdAt || "Today",
      };
    });

    const vehicleTx = vehicleBookings.map((b) => {
      const gross = Number(b.fare) || 0;
      const isCancelled = b.status === "Cancelled";
      const adminProfit = isCancelled ? 0 : Math.round(gross * ADMIN_PROFIT_RATE);
      return {
        id: b.id,
        ref: b.bookingCode,
        type: "vehicle",
        typeLabel: "Vehicle Rental",
        parties: `${b.farmerName} ↔ ${b.driverName}`,
        detail: `${b.vehicleType} • ${b.qtyQtl} Qtl ${b.cropName} → ${b.destination}`,
        gross,
        adminProfit,
        netPayout: isCancelled ? 0 : gross - adminProfit,
        status: b.status,
        cancelledBy: b.cancelledBy,
        cancelReason: b.cancelReason,
        createdAt: b.createdAt || "Today",
      };
    });

    const all = [...dealTx, ...vehicleTx];

    const activeDeals = dealTx.filter((x) => x.status !== "Cancelled");
    const activeVehicles = vehicleTx.filter((x) => x.status !== "Cancelled");

    const dealVolume = activeDeals.reduce((s, x) => s + x.gross, 0);
    const vehicleVolume = activeVehicles.reduce((s, x) => s + x.gross, 0);
    const dealProfit = activeDeals.reduce((s, x) => s + x.adminProfit, 0);
    const vehicleProfit = activeVehicles.reduce((s, x) => s + x.adminProfit, 0);

    return {
      allTransactions: all,
      summary: {
        totalVolume: dealVolume + vehicleVolume,
        totalProfit: dealProfit + vehicleProfit,
        dealProfit,
        vehicleProfit,
        activeCount: activeDeals.length + activeVehicles.length,
        cancelledCount: all.filter((x) => x.status === "Cancelled").length,
      },
    };
  }, [deals, vehicleBookings]);

  const tabs = [
    { id: "transactions", label: "All Transactions (5%)", count: allTransactions.length, icon: Receipt },
    { id: "farmers", label: "Farmers", count: farmers.length, icon: Users },
    { id: "buyers", label: "Buyers & Quotes", count: buyers.length, icon: Building2 },
    { id: "reverse", label: "Reverse Marketing", count: reverseListings.length, icon: Handshake },
    { id: "vehicles", label: "Rental Vehicles", count: vehicleOwners.length, icon: Truck },
    { id: "activity", label: "Counter-Bids & Deals", count: deals.length + vehicleBookings.length + counterQuotes.length, icon: FileText },
  ];

  return (
    <div className="space-y-6 animate-fade-up">
      {/* ADMIN HEADER */}
      <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 rounded-[28px] p-5 sm:p-8 text-white shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 bg-emerald-400/20 border border-emerald-400/30 px-3 py-1 rounded-full text-[11px] font-bold text-emerald-300 uppercase tracking-wider">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Platform Admin Console • 5% Profit Model</span>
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

      {/* ADMIN 5% PROFIT & TOTAL REVENUE SUMMARY */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-3xl p-5 bg-gradient-to-br from-emerald-600 to-teal-700 text-white shadow-lg border border-emerald-400/40">
          <div className="flex items-center justify-between text-[11px] font-black uppercase tracking-wider text-emerald-100">
            <span>{t("totalAdminRevenue")}</span>
            <Percent className="w-4 h-4 text-amber-300" />
          </div>
          <div className="text-3xl font-black mt-1.5 tracking-tight">
            ₹{summary.totalProfit.toLocaleString()}
          </div>
          <div className="text-[11px] font-semibold text-emerald-100/90 mt-1">
            5% profit on {summary.activeCount} active transaction(s)
          </div>
        </div>

        <div className="ks-card rounded-3xl p-5">
          <div className="flex items-center justify-between text-[11px] font-black uppercase tracking-wider text-slate-500">
            <span>{t("totalVolume")}</span>
            <IndianRupee className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900 mt-1.5">
            ₹{summary.totalVolume.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Farmer/Driver net (95%): ₹{(summary.totalVolume - summary.totalProfit).toLocaleString()}
          </div>
        </div>

        <div className="ks-card rounded-3xl p-5">
          <div className="flex items-center justify-between text-[11px] font-black uppercase tracking-wider text-slate-500">
            <span>Deals Profit (5%)</span>
            <TrendingUp className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-indigo-700 mt-1.5">
            ₹{summary.dealProfit.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            From {deals.filter((d) => d.status !== "Cancelled").length} active produce sales
          </div>
        </div>

        <div className="ks-card rounded-3xl p-5">
          <div className="flex items-center justify-between text-[11px] font-black uppercase tracking-wider text-slate-500">
            <span>Rentals Profit (5%)</span>
            <Truck className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-amber-700 mt-1.5">
            ₹{summary.vehicleProfit.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            From {vehicleBookings.filter((b) => b.status !== "Cancelled").length} active trips ({summary.cancelledCount} cancelled)
          </div>
        </div>
      </div>

      {/* SECTION TABS */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {tabs.map((tabItem) => {
          const Icon = tabItem.icon;
          const active = section === tabItem.id;
          return (
            <button
              key={tabItem.id}
              onClick={() => setSection(tabItem.id)}
              className={`p-3.5 rounded-2xl border text-left transition ${
                active
                  ? "bg-emerald-600 text-white border-emerald-600 shadow-lg"
                  : "ks-card text-slate-900 border-slate-200 hover:border-emerald-300"
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <Icon className={`w-4 h-4 ${active ? "text-emerald-100" : "text-emerald-600"}`} />
                <span className="text-xl font-black">{tabItem.count}</span>
              </div>
              <div className={`text-[11px] font-bold leading-tight ${active ? "text-emerald-50" : "text-slate-600"}`}>
                {tabItem.label}
              </div>
            </button>
          );
        })}
      </div>

      {/* UNIFIED AVAILABLE LISTS SNAPSHOT (Farmers • Vehicles • Buyers • Reverse Market) */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3.5">
        {/* Available Farmers */}
        <div className="ks-card rounded-3xl p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <h4 className="font-black text-slate-900 text-xs uppercase tracking-wider flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-emerald-600" />
              Available Farmers
            </h4>
            <button onClick={() => setSection("farmers")} className="text-[11px] font-bold text-emerald-700 hover:underline">
              {farmers.length} Total →
            </button>
          </div>
          <div className="space-y-1.5 max-h-48 overflow-y-auto ks-scroll pr-1">
            {farmers.map((f) => (
              <div key={f.id} className="p-2 rounded-xl bg-slate-50 border border-slate-100 text-[11px] flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-bold text-slate-900 truncate">{f.name}</div>
                  <div className="text-slate-500 truncate">{f.village}</div>
                </div>
                <span className="text-[9px] font-black px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 shrink-0">
                  {f.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Available Rental Vehicles */}
        <div className="ks-card rounded-3xl p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <h4 className="font-black text-slate-900 text-xs uppercase tracking-wider flex items-center gap-1.5">
              <Truck className="w-3.5 h-3.5 text-amber-600" />
              Rental Vehicles
            </h4>
            <button onClick={() => setSection("vehicles")} className="text-[11px] font-bold text-emerald-700 hover:underline">
              {vehicleOwners.length} Total →
            </button>
          </div>
          <div className="space-y-1.5 max-h-48 overflow-y-auto ks-scroll pr-1">
            {vehicleOwners.map((v) => {
              const onTrip = vehicleBookings.some(
                (b) =>
                  (b.plate === v.vehiclePlate || b.driverPhone === v.phone) &&
                  b.status !== "Requested" &&
                  b.status !== "Received" &&
                  b.status !== "Cancelled"
              );
              return (
                <div key={v.id} className="p-2 rounded-xl bg-slate-50 border border-slate-100 text-[11px] flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-bold text-slate-900 truncate">{v.ownerName}</div>
                    <div className="text-slate-500 truncate">{v.vehicleType} • {v.vehiclePlate}</div>
                  </div>
                  <span className={`text-[9px] font-black px-1.5 py-0.5 rounded-full shrink-0 ${onTrip ? "bg-emerald-600 text-white" : "bg-amber-100 text-amber-900"}`}>
                    {onTrip ? "On Trip" : v.status}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Buyers & Quotes */}
        <div className="ks-card rounded-3xl p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <h4 className="font-black text-slate-900 text-xs uppercase tracking-wider flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-indigo-600" />
              Buyers
            </h4>
            <button onClick={() => setSection("buyers")} className="text-[11px] font-bold text-emerald-700 hover:underline">
              {buyers.length} Total →
            </button>
          </div>
          <div className="space-y-1.5 max-h-48 overflow-y-auto ks-scroll pr-1">
            {buyers.map((b) => (
              <div key={b.id} className="p-2 rounded-xl bg-slate-50 border border-slate-100 text-[11px] flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-bold text-slate-900 truncate">{b.company}</div>
                  <div className="text-slate-500 truncate">{b.cropName}</div>
                </div>
                <span className="font-black text-emerald-700 shrink-0">₹{Number(b.offeredRatePerQtl).toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Reverse Market Lots */}
        <div className="ks-card rounded-3xl p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <h4 className="font-black text-slate-900 text-xs uppercase tracking-wider flex items-center gap-1.5">
              <Handshake className="w-3.5 h-3.5 text-rose-600" />
              Reverse Market
            </h4>
            <button onClick={() => setSection("reverse")} className="text-[11px] font-bold text-emerald-700 hover:underline">
              {reverseListings.length} Total →
            </button>
          </div>
          <div className="space-y-1.5 max-h-48 overflow-y-auto ks-scroll pr-1">
            {reverseListings.map((r) => (
              <div key={r.id} className="p-2 rounded-xl bg-slate-50 border border-slate-100 text-[11px] flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-bold text-slate-900 truncate">{r.cropName} ({r.qtyQtl} Qtl)</div>
                  <div className="text-slate-500 truncate">{r.farmerName}</div>
                </div>
                <span className="font-black text-amber-700 shrink-0">₹{Number(r.expectedPrice).toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* SEARCH + CONTENT CARD */}
      <div className="ks-card rounded-3xl p-4 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="font-black text-slate-900 text-base sm:text-lg">
            {tabs.find((x) => x.id === section)?.label} Directory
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

        {/* ALL TRANSACTIONS LEDGER (5% ADMIN PROFIT) */}
        {section === "transactions" && (
          allTransactions.length === 0 ? (
            <div className="p-8 text-center space-y-1.5 text-xs text-slate-500">
              <Receipt className="w-8 h-8 text-slate-300 mx-auto" />
              <div className="font-bold text-slate-700">No transactions yet</div>
              <div>Accept a buyer quote or book a vehicle — every transaction and its 5% admin profit will appear here live!</div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs min-w-[700px]">
                <thead>
                  <tr className="border-b border-slate-200 text-[10px] font-black uppercase tracking-wider text-slate-500">
                    <th className="py-2.5 px-2">Ref / Type</th>
                    <th className="py-2.5 px-2">Parties & Item</th>
                    <th className="py-2.5 px-2">Gross</th>
                    <th className="py-2.5 px-2 text-emerald-700">Admin Profit (5%)</th>
                    <th className="py-2.5 px-2">Net Payout (95%)</th>
                    <th className="py-2.5 px-2">Status</th>
                    <th className="py-2.5 px-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {allTransactions
                    .filter((tx) => `${tx.ref} ${tx.typeLabel} ${tx.parties} ${tx.detail} ${tx.status}`.toLowerCase().includes(q))
                    .map((tx) => {
                      const isCancelled = tx.status === "Cancelled";
                      const isDone = tx.status === "Received";
                      return (
                        <tr key={`${tx.type}-${tx.id}`} className={isCancelled ? "bg-rose-50/50" : "hover:bg-slate-50"}>
                          <td className="py-3 px-2">
                            <div className="font-mono font-black text-slate-900">{tx.ref}</div>
                            <span className={`inline-block mt-0.5 text-[9px] font-black px-1.5 py-0.5 rounded-full ${tx.type === "deal" ? "bg-indigo-100 text-indigo-800" : "bg-amber-100 text-amber-900"}`}>
                              {tx.typeLabel}
                            </span>
                          </td>
                          <td className="py-3 px-2">
                            <div className="font-bold text-slate-900">{tx.parties}</div>
                            <div className="text-[11px] text-slate-500">{tx.detail}</div>
                            <div className="text-[10px] text-slate-400">{tx.createdAt}</div>
                            {isCancelled && (
                              <div className="text-[10px] font-bold text-rose-600 mt-0.5">
                                Cancelled by {tx.cancelledBy}: {tx.cancelReason}
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-2 font-black text-slate-900">
                            ₹{tx.gross.toLocaleString()}
                          </td>
                          <td className="py-3 px-2 font-black text-emerald-700">
                            {isCancelled ? (
                              <span className="text-slate-400 line-through">₹0</span>
                            ) : (
                              `+₹${tx.adminProfit.toLocaleString()}`
                            )}
                          </td>
                          <td className="py-3 px-2 font-bold text-slate-700">
                            ₹{tx.netPayout.toLocaleString()}
                          </td>
                          <td className="py-3 px-2">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${isCancelled ? "bg-rose-200 text-rose-900" : isDone ? "bg-emerald-600 text-white" : "bg-amber-100 text-amber-900"}`}>
                              {tr(tx.status)}
                            </span>
                          </td>
                          <td className="py-3 px-2 text-right">
                            <div className="inline-flex items-center gap-1 justify-end">
                              <button
                                onClick={() =>
                                  downloadInvoicePdf({
                                    ref: tx.ref,
                                    title: "Admin Ledger Invoice",
                                    type: tx.typeLabel,
                                    date: tx.createdAt,
                                    fromParty: tx.parties.split(/→|↔/)[0]?.trim() || "Seller",
                                    toParty: tx.parties.split(/→|↔/)[1]?.trim() || "Buyer",
                                    description: tx.detail,
                                    qtyLabel: tx.typeLabel,
                                    gross: tx.gross,
                                    feeRate: ADMIN_PROFIT_RATE,
                                    status: tx.status,
                                    notes: isCancelled ? `Cancelled by ${tx.cancelledBy}: ${tx.cancelReason}` : "",
                                  })
                                }
                                className="px-2 py-1 rounded-lg bg-white hover:bg-emerald-50 border border-emerald-300 text-emerald-800 text-[10px] font-bold inline-flex items-center gap-1"
                                title="Download PDF Invoice"
                              >
                                <FileDown className="w-3 h-3" /> PDF
                              </button>
                              {!isCancelled && !isDone && (
                                <>
                                  <button
                                    onClick={() => (tx.type === "deal" ? markDealReceived(tx.id) : markVehicleReceived(tx.id))}
                                    className="px-2 py-1 rounded-lg bg-emerald-600 text-white text-[10px] font-bold"
                                  >
                                    {tx.type === "deal" ? "Received" : "Delivered"}
                                  </button>
                                  <button
                                    onClick={() =>
                                      tx.type === "deal"
                                        ? cancelDeal(tx.id, "Admin", "Cancelled from Admin Console")
                                        : cancelVehicleBooking(tx.id, "Admin", "Cancelled from Admin Console")
                                    }
                                    className="px-2 py-1 rounded-lg bg-rose-600 text-white text-[10px] font-bold"
                                  >
                                    Cancel
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          )
        )}

        {/* FARMERS TABLE / CARDS */}
        {section === "farmers" && (
          <div className="space-y-2.5">
            {farmers
              .filter((f) => `${f.name} ${f.phone} ${f.village} ${(f.crops || []).join(" ")}`.toLowerCase().includes(q))
              .map((f) => {
                const fSales = deals
                  .filter((d) => d.status !== "Cancelled" && d.farmerName === f.name)
                  .reduce((s, d) => s + (Number(d.totalAmount) || 0), 0);
                return (
                  <div key={f.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <strong className="text-sm text-slate-900">{f.name}</strong>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${f.status === "Verified" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>
                          {tr(f.status)}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-800 text-[10px] font-black">
                          Sales: ₹{fSales.toLocaleString()}
                        </span>
                      </div>
                      <div className="text-slate-600">{f.phone} • {f.village} • UPI: {f.upiId}</div>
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
                );
              })}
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

        {/* COUNTER-BIDS, DEALS & BOOKINGS */}
        {section === "activity" && (
          <div className="space-y-3">
            {deals.length === 0 && vehicleBookings.length === 0 && counterQuotes.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500">
                No deals, counter-quotes, or vehicle bookings yet.
              </div>
            ) : (
              <>
                {deals.map((d) => {
                  const p5 = d.status === "Cancelled" ? 0 : Math.round((Number(d.totalAmount) || 0) * ADMIN_PROFIT_RATE);
                  return (
                    <div key={d.id} className={`p-4 rounded-2xl border text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${d.status === "Cancelled" ? "bg-rose-50 border-rose-200" : "bg-emerald-50 border-emerald-200"}`}>
                      <div>
                        <strong className="text-slate-900">DEAL {d.contractNo}</strong> ({tr(d.status)}) — {d.farmerName} → <strong>{d.buyerName}</strong> ({d.qtyQtl} Qtl {d.cropName})
                        <div className="text-[11px] font-bold text-emerald-800 mt-0.5">
                          Admin 5% Profit: ₹{p5.toLocaleString()}
                        </div>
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
                  );
                })}
                {counterQuotes.map((cq) => (
                  <div key={cq.id} className={`p-4 rounded-2xl border text-xs flex flex-wrap items-center justify-between gap-2 ${cq.status === "Cancelled" ? "bg-rose-50 border-rose-200" : "bg-indigo-50 border-indigo-200"}`}>
                    <div>
                      <strong className="text-indigo-900">COUNTER-QUOTE</strong> ({tr(cq.status)}) — {cq.farmerName} offered <strong>₹{cq.quotedRate}/qtl</strong> for {cq.qtyQtl} Qtl to {cq.buyerName}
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
                {vehicleBookings.map((b) => {
                  const p5 = b.status === "Cancelled" ? 0 : Math.round((Number(b.fare) || 0) * ADMIN_PROFIT_RATE);
                  return (
                    <div key={b.id} className={`p-4 rounded-2xl border text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${b.status === "Cancelled" ? "bg-rose-50 border-rose-200" : "bg-amber-50 border-amber-200"}`}>
                      <div>
                        <strong className="text-slate-900">TRIP {b.bookingCode}</strong> ({tr(b.status)}) — {b.vehicleType} ({b.qtyQtl} Qtl {b.cropName}) → {b.destination} • Driver: {b.driverName}
                        <div className="text-[11px] font-bold text-amber-900 mt-0.5">
                          Admin 5% Profit: ₹{p5.toLocaleString()}
                        </div>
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
                  );
                })}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
