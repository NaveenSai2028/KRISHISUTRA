import React, { useMemo, useState } from "react";
import {
  MapPin,
  Package,
  Truck,
  CheckCircle2,
  Receipt,
  Navigation,
  PhoneCall,
  IndianRupee,
  ShieldCheck,
  FileDown,
} from "lucide-react";
import { useAppData } from "../context/AppDataContext";
import LiveVehicleTracker from "./LiveVehicleTracker";
import { downloadInvoicePdf } from "../utils/invoicePdf";

const FEE_RATE = 0.05;

export default function VehicleOwnerHub({ activeSection = "veh_live", onNavigate }) {
  const {
    authUser,
    farmers,
    vehicleOwners,
    vehicleBookings,
    updateVehicleTracking,
    markVehicleReceived,
    cancelVehicleBooking,
  } = useAppData();

  const [selectedTripId, setSelectedTripId] = useState(null);

  const availableOrders = useMemo(
    () => vehicleBookings.filter((b) => b.status === "Requested"),
    [vehicleBookings]
  );
  const runningOrders = useMemo(
    () =>
      vehicleBookings.filter(
        (b) =>
          b.status !== "Requested" &&
          b.status !== "Received" &&
          b.status !== "Cancelled"
      ),
    [vehicleBookings]
  );
  const completedOrders = useMemo(
    () => vehicleBookings.filter((b) => b.status === "Received"),
    [vehicleBookings]
  );

  const totalGross = useMemo(
    () =>
      vehicleBookings
        .filter((b) => b.status !== "Cancelled")
        .reduce((s, b) => s + (Number(b.fare) || 0), 0),
    [vehicleBookings]
  );
  const platformFee = Math.round(totalGross * FEE_RATE);
  const netEarnings = totalGross - platformFee;

  // Only show genuinely active/accepted running trips in Live Location
  const activeTrip =
    runningOrders.find((b) => b.id === selectedTripId) ||
    runningOrders[0] ||
    null;

  const handleAcceptOrder = (booking) => {
    const myVeh =
      vehicleOwners.find((v) => v.phone === authUser?.phone) || vehicleOwners[0];
    updateVehicleTracking(booking.id, {
      status: "Driver Assigned",
      trackingProgress: 15,
      driverName: authUser?.name || myVeh?.ownerName || "Assigned Driver",
      driverPhone: authUser?.phone || myVeh?.phone || "+91 94409 12384",
      plate: myVeh?.vehiclePlate || "AP 39 TK 2214",
    });
    setSelectedTripId(booking.id);
    onNavigate?.("veh_running");
  };

  const handleRejectOrder = (booking) => {
    cancelVehicleBooking(booking.id, "Driver", "Rejected by driver");
  };

  return (
    <div className="space-y-6 animate-fade-up">
      {/* CLEAN VEHICLE OWNER HERO */}
      <div className="ks-hero-mesh rounded-[28px] p-5 sm:p-7 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 bg-amber-400/20 border border-amber-300/30 px-3 py-1 rounded-full text-[11px] font-bold text-amber-200 uppercase tracking-wider">
            <Truck className="w-3.5 h-3.5" />
            <span>Vehicle Owner Workspace</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
            {activeSection === "veh_live" && "Live Location — Farmer Pickups"}
            {activeSection === "veh_available" && "Available Transport Orders"}
            {activeSection === "veh_running" && "Running Orders & Tracking"}
            {activeSection === "veh_completed" && "Completed Deliveries"}
            {activeSection === "veh_transactions" && "Transaction History & Earnings"}
          </h2>
          <p className="text-xs sm:text-sm text-emerald-50/85">
            Track farmer pickup points, accept nearby loads, and monitor trip payouts.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2 shrink-0">
          <div className="rounded-2xl bg-white/10 border border-white/15 px-3.5 py-2.5 text-center">
            <div className="text-[10px] font-bold text-amber-200 uppercase">Open</div>
            <div className="text-xl font-black">{availableOrders.length}</div>
          </div>
          <div className="rounded-2xl bg-white/10 border border-white/15 px-3.5 py-2.5 text-center">
            <div className="text-[10px] font-bold text-emerald-200 uppercase">Running</div>
            <div className="text-xl font-black">{runningOrders.length}</div>
          </div>
          <div className="rounded-2xl bg-white/10 border border-white/15 px-3.5 py-2.5 text-center">
            <div className="text-[10px] font-bold text-white/80 uppercase">Net (95%)</div>
            <div className="text-lg font-black text-amber-300">₹{netEarnings.toLocaleString()}</div>
          </div>
        </div>
      </div>

      {/* LIVE LOCATION — FARMER PICKUP LOCATIONS + MAP */}
      {activeSection === "veh_live" && (
        <div className="space-y-5">
          {activeTrip ? (
            <LiveVehicleTracker
              booking={activeTrip}
              onUpdateTracking={updateVehicleTracking}
              onMarkDelivered={markVehicleReceived}
              onCancel={(id) => cancelVehicleBooking(id, "Driver", "Cancelled before pickup")}
            />
          ) : (
            <div className="ks-card rounded-3xl p-8 text-center space-y-3">
              <MapPin className="w-10 h-10 text-emerald-600 mx-auto" />
              <h3 className="font-black text-slate-900 text-lg">No Running Trip Right Now</h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                {availableOrders.length > 0
                  ? `You have ${availableOrders.length} pending transport request(s) waiting in Available Orders. Accept one to move it to Running Orders & start live tracking!`
                  : "When a farmer books or broadcasts a transport request, it appears in Available Orders for you to Accept or Reject."}
              </p>
              {availableOrders.length > 0 && (
                <button
                  onClick={() => onNavigate?.("veh_available")}
                  className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 text-xs font-black transition shadow"
                >
                  Open Available Orders ({availableOrders.length}) →
                </button>
              )}
            </div>
          )}

          {/* LIVE FARMER PICKUP LOCATIONS */}
          <div className="ks-card rounded-3xl p-5 sm:p-6 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-black text-slate-900 text-base flex items-center gap-2">
                <MapPin className="w-4 h-4 text-emerald-600" />
                Farmer Locations Nearby ({farmers.length})
              </h3>
              <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                Pickup Ready
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {farmers.map((f) => (
                <div key={f.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-black text-slate-900 text-sm flex items-center gap-1.5">
                      <span>{f.name}</span>
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                      {f.status}
                    </span>
                  </div>
                  <div className="text-xs text-slate-600 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                    <span>{f.village}</span>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[11px] text-slate-500 font-semibold">
                      {(f.crops || []).slice(0, 3).join(", ")}
                    </span>
                    <a
                      href={`tel:${f.phone}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-bold"
                    >
                      <PhoneCall className="w-3 h-3" /> Call
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* AVAILABLE ORDERS */}
      {activeSection === "veh_available" && (
        <div className="ks-card rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-black text-slate-900 text-base flex items-center gap-2">
              <Package className="w-4 h-4 text-amber-600" />
              Available Pickup Requests ({availableOrders.length})
            </h3>
          </div>
          {availableOrders.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              No open transport requests right now. New farmer requests appear here automatically in real time!
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {availableOrders.map((b) => (
                <div key={b.id} className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-400 text-slate-950">
                        {b.bookingCode} • New Request
                      </span>
                      <div className="font-black text-slate-900 text-base mt-1">
                        {b.qtyQtl} Qtl {b.cropName} ({b.vehicleType})
                      </div>
                      <div className="text-xs text-slate-600">Farmer: <strong>{b.farmerName}</strong></div>
                    </div>
                    <div className="text-right">
                      <div className="text-[10px] font-bold text-slate-500 uppercase">Fare</div>
                      <div className="text-lg font-black text-emerald-700">₹{Number(b.fare).toLocaleString()}</div>
                    </div>
                  </div>
                  <div className="text-xs text-slate-700 bg-white rounded-xl p-2.5 border border-amber-100">
                    <strong>Route:</strong> {b.pickupLocation || "Farm Gate"} → {b.destination} ({b.distanceKm} km)
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleAcceptOrder(b)}
                      className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black transition"
                    >
                      ✓ Accept Order
                    </button>
                    <button
                      onClick={() => handleRejectOrder(b)}
                      className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black transition"
                    >
                      ✕ Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* RUNNING ORDERS */}
      {activeSection === "veh_running" && (
        <div className="space-y-4">
          {runningOrders.length === 0 ? (
            <div className="ks-card rounded-3xl p-8 text-center text-sm text-slate-500">
              No running trips right now. Accept an order from Available Orders to start!
            </div>
          ) : (
            runningOrders.map((b) => (
              <div key={b.id} className="ks-card rounded-3xl p-5 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <strong className="text-slate-900">{b.bookingCode}</strong>
                      <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-100 text-amber-900">
                        {b.status}
                      </span>
                      <span className="text-xs font-black text-emerald-700">₹{Number(b.fare).toLocaleString()}</span>
                    </div>
                    <div className="text-sm font-bold text-slate-800 mt-1">
                      {b.pickupLocation || "Farm Gate"} → {b.destination}
                    </div>
                    <div className="text-xs text-slate-500">
                      {b.farmerName} • {b.qtyQtl} Qtl {b.cropName} • {b.trackingProgress || 15}% complete
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => setSelectedTripId(b.id)}
                      className="px-3 py-2 rounded-xl bg-slate-900 text-amber-300 text-xs font-black inline-flex items-center gap-1"
                    >
                      <Navigation className="w-3.5 h-3.5" /> Track
                    </button>
                    <button
                      onClick={() => markVehicleReceived(b.id)}
                      className="px-3 py-2 rounded-xl bg-emerald-600 text-white text-xs font-black"
                    >
                      Mark Delivered
                    </button>
                    <button
                      onClick={() => cancelVehicleBooking(b.id, "Driver", "Cancelled before delivery")}
                      className="px-3 py-2 rounded-xl bg-white border border-rose-300 text-rose-700 text-xs font-black"
                    >
                      Cancel
                    </button>
                  </div>
                </div>

                {selectedTripId === b.id && (
                  <LiveVehicleTracker
                    booking={b}
                    onUpdateTracking={updateVehicleTracking}
                    onMarkDelivered={markVehicleReceived}
                    onCancel={(id) => cancelVehicleBooking(id, "Driver", "Cancelled before delivery")}
                    onClose={() => setSelectedTripId(null)}
                  />
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* COMPLETED ORDERS */}
      {activeSection === "veh_completed" && (
        <div className="ks-card rounded-3xl p-5 sm:p-6 space-y-3">
          <h3 className="font-black text-slate-900 text-base flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            Completed Orders ({completedOrders.length})
          </h3>
          {completedOrders.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              Completed deliveries will appear here with net earnings.
            </div>
          ) : (
            completedOrders.map((b) => {
              const fee = Math.round(Number(b.fare) * FEE_RATE);
              return (
                <div key={b.id} className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div>
                    <div className="flex items-center gap-2">
                      <strong className="text-slate-900">{b.bookingCode}</strong>
                      <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-600 text-white">Delivered</span>
                    </div>
                    <div className="text-slate-700 font-semibold mt-0.5">
                      {b.pickupLocation || "Farm Gate"} → {b.destination} • {b.qtyQtl} Qtl {b.cropName}
                    </div>
                    <div className="text-slate-500">{b.receivedAt || b.createdAt}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-base font-black text-emerald-800">₹{(Number(b.fare) - fee).toLocaleString()}</div>
                    <div className="text-[10px] text-slate-500">Gross ₹{Number(b.fare).toLocaleString()} • 5% Fee ₹{fee}</div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TRANSACTION HISTORY */}
      {activeSection === "veh_transactions" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="ks-card rounded-3xl p-5">
              <div className="text-[11px] font-black uppercase text-slate-500 flex items-center justify-between">
                <span>Gross Trip Fare</span>
                <IndianRupee className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="text-2xl font-black text-slate-900 mt-1">₹{totalGross.toLocaleString()}</div>
            </div>
            <div className="ks-card rounded-3xl p-5">
              <div className="text-[11px] font-black uppercase text-slate-500">Platform Fee (5%)</div>
              <div className="text-2xl font-black text-amber-700 mt-1">₹{platformFee.toLocaleString()}</div>
            </div>
            <div className="rounded-3xl p-5 bg-gradient-to-br from-emerald-700 to-teal-700 text-white shadow-lg">
              <div className="text-[11px] font-black uppercase text-emerald-100">Your Net Earnings (95%)</div>
              <div className="text-2xl font-black mt-1">₹{netEarnings.toLocaleString()}</div>
            </div>
          </div>

          <div className="ks-card rounded-3xl p-5 sm:p-6 space-y-2.5">
            <h3 className="font-black text-slate-900 text-base flex items-center gap-2">
              <Receipt className="w-4 h-4 text-emerald-600" />
              All Trip Transactions ({vehicleBookings.length})
            </h3>
            {vehicleBookings.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500">No trip transactions yet.</div>
            ) : (
              vehicleBookings.map((b) => {
                const cancelled = b.status === "Cancelled";
                const fee = cancelled ? 0 : Math.round(Number(b.fare) * FEE_RATE);
                return (
                  <div key={b.id} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div>
                      <div className="flex items-center gap-2">
                        <strong>{b.bookingCode}</strong>
                        <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${cancelled ? "bg-rose-100 text-rose-800" : b.status === "Received" ? "bg-emerald-600 text-white" : "bg-amber-100 text-amber-900"}`}>
                          {b.status}
                        </span>
                      </div>
                      <div className="text-slate-600">{b.farmerName} • {b.pickupLocation || "Farm Gate"} → {b.destination}</div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <div className="text-right">
                        <div className="font-black text-slate-900">
                          {cancelled ? "₹0" : `Net ₹${(Number(b.fare) - fee).toLocaleString()}`}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {cancelled ? "Cancelled" : `Fare ₹${Number(b.fare).toLocaleString()} • 5% Fee ₹${fee}`}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          downloadInvoicePdf({
                            ref: b.bookingCode,
                            title: "Transport Receipt",
                            type: "Vehicle Rental",
                            date: b.receivedAt || b.createdAt || "Today",
                            fromParty: `${b.farmerName} (${b.pickupLocation || "Farm Gate"})`,
                            toParty: `${b.driverName} (${b.vehicleType} • ${b.plate})`,
                            description: `${b.cropName} Transport → ${b.destination}`,
                            qtyLabel: `${b.qtyQtl} Qtl • ${b.distanceKm} km`,
                            gross: b.fare,
                            feeRate: FEE_RATE,
                            status: b.status,
                            otp: b.otp,
                          })
                        }
                        className="px-2.5 py-1.5 rounded-xl bg-white hover:bg-emerald-50 border border-emerald-300 text-emerald-800 text-[11px] font-black inline-flex items-center gap-1"
                        title="Download PDF Invoice"
                      >
                        <FileDown className="w-3.5 h-3.5" />
                        <span>PDF</span>
                      </button>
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
