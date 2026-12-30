import React, { useState, useMemo } from "react";
import {
  Truck,
  Users,
  CheckCircle2,
  Sparkles,
  PhoneCall,
  Star,
  MapPin,
  ShieldCheck,
  Award,
  Gauge,
  Navigation,
} from "lucide-react";
import confetti from "canvas-confetti";
import {
  VEHICLES,
  CROPS,
  MANDIS,
  NEIGHBOR_POOLS,
  recommendVehicleForQty,
} from "../data/mockData";
import { useAppData } from "../context/AppDataContext";
import { useLanguage } from "../context/LanguageContext";
import TractorSlider from "./TractorSlider";
import LiveVehicleTracker from "./LiveVehicleTracker";

export default function AgriRideLogistics({ preselectedMandi }) {
  const { t, tr, trCrop } = useLanguage();
  const {
    vehicleOwners,
    vehicleBookings,
    authUser,
    addVehicleBooking,
    cancelVehicleBooking,
    markVehicleReceived,
    updateVehicleTracking,
  } = useAppData();

  const [mode, setMode] = useState("rent"); // "rent" | "pool"
  const [selectedCropId, setSelectedCropId] = useState("tomato");
  const [quantityQtl, setQuantityQtl] = useState(20);
  const [pickupLocation, setPickupLocation] = useState(authUser?.village || "Palamaner Farm Gate");
  const [selectedMandiId, setSelectedMandiId] = useState(preselectedMandi?.id || "madanapalle");
  const [manualVehicleId, setManualVehicleId] = useState(null);
  const [joinedPoolId, setJoinedPoolId] = useState(null);
  const [activeBooking, setActiveBooking] = useState(null);
  const [trackingId, setTrackingId] = useState(null);

  const trackedBooking = useMemo(
    () => vehicleBookings.find((b) => b.id === trackingId) || null,
    [vehicleBookings, trackingId]
  );

  const chosenMandi = MANDIS.find((m) => m.id === selectedMandiId) || MANDIS[1];
  const chosenCrop = CROPS.find((c) => c.id === selectedCropId) || CROPS[0];
  const recommended = useMemo(() => recommendVehicleForQty(quantityQtl), [quantityQtl]);
  const selectedVehicle =
    VEHICLES.find((v) => v.id === (manualVehicleId || recommended.id)) || recommended;

  const estimatedFare = Math.round(
    selectedVehicle.baseFare + chosenMandi.distanceKm * selectedVehicle.perKmRate
  );
  const costPerQtl = Math.round(estimatedFare / Math.max(1, quantityQtl));
  const loadPct = Math.min(100, Math.round((quantityQtl / selectedVehicle.capacityQtl) * 100));

  const matchingOwners = useMemo(() => {
    const exact = vehicleOwners.filter((v) => v.vehicleType === selectedVehicle.name);
    return exact.length > 0 ? exact : vehicleOwners;
  }, [vehicleOwners, selectedVehicle]);

  const handleBookVehicle = (owner, status = "Requested") => {
    const driver = owner || matchingOwners[0];
    const booking = addVehicleBooking({
      farmerName: authUser?.name || "Sivaiah Naidu",
      cropName: chosenCrop.name,
      qtyQtl: quantityQtl,
      vehicleType: selectedVehicle.name,
      driverName: owner ? driver?.ownerName || "Requested Driver" : "Awaiting Nearby Driver",
      driverPhone: driver?.phone || "+91 94409 12384",
      plate: owner ? driver?.vehiclePlate || "PENDING" : "OPEN REQUEST",
      pickupLocation: pickupLocation.trim() || authUser?.village || "Palamaner Farm Gate",
      destination: chosenMandi.name,
      distanceKm: chosenMandi.distanceKm,
      fare: estimatedFare,
      status,
      trackingProgress: status === "Requested" ? 0 : 15,
    });
    setActiveBooking(booking);
    if (status !== "Requested") {
      setTrackingId(booking.id);
    }
    confetti({ particleCount: 85, spread: 70, origin: { y: 0.6 } });
  };

  const handleJoinPool = (pool) => {
    setJoinedPoolId(pool.id);
    const booking = addVehicleBooking({
      farmerName: authUser?.name || "Sivaiah Naidu",
      cropName: pool.crop,
      qtyQtl: pool.availableSpaceQtl,
      vehicleType: pool.vehicleBooked,
      driverName: `${pool.farmerName} (Shared Pool)`,
      driverPhone: "+91 94402 99001",
      plate: "SHARED POOL",
      pickupLocation: pool.village,
      destination: pool.targetMandi,
      distanceKm: 28,
      fare: pool.pooledFareEach,
      trackingProgress: 18,
    });
    setTrackingId(booking.id);
    confetti({ particleCount: 70, spread: 65, origin: { y: 0.6 } });
  };

  return (
    <div className="space-y-6 animate-fade-up">
      {/* HERO HEADER WITH QUANTITY RECOMMENDER */}
      <div className="ks-hero-mesh rounded-[28px] p-5 sm:p-8 text-white shadow-xl space-y-5">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-amber-400/20 border border-amber-300/30 px-3 py-1 rounded-full text-[11px] font-bold text-amber-200 uppercase tracking-wider">
              <Truck className="w-3.5 h-3.5" />
              <span>{t("vehicleBadge")}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
              {t("vehicleHeading")}
            </h2>
            <p className="text-emerald-50/85 text-xs sm:text-sm">
              {t("vehicleSub")}
            </p>
          </div>

          <div className="grid grid-cols-2 bg-black/30 p-1 rounded-2xl border border-white/10 shrink-0 w-full md:w-auto">
            <button
              onClick={() => setMode("rent")}
              className={`px-4 py-2 rounded-xl text-xs font-black transition flex items-center justify-center gap-1.5 ${
                mode === "rent" ? "bg-amber-400 text-slate-950 shadow" : "text-white/80 hover:text-white"
              }`}
            >
              <Truck className="w-3.5 h-3.5" />
              {t("rentTab")}
            </button>
            <button
              onClick={() => setMode("pool")}
              className={`px-4 py-2 rounded-xl text-xs font-black transition flex items-center justify-center gap-1.5 ${
                mode === "pool" ? "bg-amber-400 text-slate-950 shadow" : "text-white/80 hover:text-white"
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              {t("shareTab")}
            </button>
          </div>
        </div>

        {/* INTERACTIVE PICKUP + QUANTITY + CROP + DESTINATION BAR */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/15">
          <div>
            <label className="block text-[10px] font-bold text-emerald-200 uppercase tracking-wider mb-1.5">
              Pickup Location (Farm Gate)
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-emerald-300 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={pickupLocation}
                onChange={(e) => setPickupLocation(e.target.value)}
                placeholder="Enter farm / village pickup"
                className="w-full bg-slate-950/80 text-white font-bold text-sm rounded-xl pl-9 pr-3 py-2.5 border border-white/20 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-emerald-200 uppercase tracking-wider mb-1.5">
              {t("produceLabel")}
            </label>
            <select
              value={selectedCropId}
              onChange={(e) => {
                setSelectedCropId(e.target.value);
                const c = CROPS.find((cr) => cr.id === e.target.value);
                if (c) {
                  setQuantityQtl(c.defaultQty);
                  setManualVehicleId(null);
                }
              }}
              className="w-full bg-slate-950/80 text-white font-bold text-sm rounded-xl px-3.5 py-2.5 border border-white/20 focus:outline-none focus:ring-2 focus:ring-amber-400"
            >
              {CROPS.map((c) => (
                <option key={c.id} value={c.id} className="bg-slate-900">
                  {c.emoji} {trCrop(c.id)} ({c.variety})
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-[10px] font-bold text-emerald-200 uppercase tracking-wider">
                {t("qtyToLoad")}
              </label>
              <span className="text-xs font-black text-amber-300">
                {quantityQtl} Qtl ({quantityQtl * 100} kg)
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <div className="flex-1 min-w-0">
                <TractorSlider
                  min={1}
                  max={90}
                  step={1}
                  value={quantityQtl}
                  ariaLabel="Quantity to Load in Quintals"
                  onChange={(val) => {
                    setQuantityQtl(val);
                    setManualVehicleId(null);
                  }}
                />
              </div>
              <input
                type="number"
                min="1"
                max="90"
                value={quantityQtl}
                onChange={(e) => {
                  setQuantityQtl(Math.max(1, Math.min(90, Number(e.target.value) || 1)));
                  setManualVehicleId(null);
                }}
                className="w-16 bg-slate-950/80 text-center text-white font-black text-sm rounded-xl py-2 border border-white/20 shrink-0"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-emerald-200 uppercase tracking-wider mb-1.5">
              {t("destinationLabel")}
            </label>
            <select
              value={selectedMandiId}
              onChange={(e) => setSelectedMandiId(e.target.value)}
              className="w-full bg-slate-950/80 text-white font-bold text-sm rounded-xl px-3.5 py-2.5 border border-white/20 focus:outline-none focus:ring-2 focus:ring-amber-400"
            >
              {MANDIS.filter((m) => m.distanceKm > 0).map((m) => (
                <option key={m.id} value={m.id} className="bg-slate-900">
                  {m.name} ({m.distanceKm} km)
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* BOOKING CONFIRMATION SLIP */}
      {activeBooking && (
        <div className="rounded-3xl bg-gradient-to-r from-emerald-900 to-teal-900 text-white p-5 sm:p-6 border-2 border-emerald-400 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-2xl bg-emerald-400/20 flex items-center justify-center text-emerald-300 shrink-0">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <div className="text-[11px] font-black uppercase tracking-wider text-emerald-300">
                {activeBooking.status === "Requested"
                  ? "Request Sent • Waiting in Driver's Available Orders"
                  : t("bookingConfirmed")}{" "}
                • {activeBooking.bookingCode} • OTP: {activeBooking.otp}
              </div>
              <div className="text-base sm:text-lg font-black">
                {activeBooking.vehicleType} — {activeBooking.driverName} ({activeBooking.plate})
              </div>
              <div className="text-xs text-emerald-100/85">
                {activeBooking.qtyQtl} Qtl {activeBooking.cropName} → {activeBooking.destination} • Fare: <strong className="text-amber-300">₹{activeBooking.fare.toLocaleString()}</strong>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 self-start sm:self-center shrink-0">
            <button
              onClick={() => setTrackingId(activeBooking.id)}
              className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 text-xs font-black inline-flex items-center gap-1.5"
            >
              <Navigation className="w-3.5 h-3.5" />
              <span>Track Live</span>
            </button>
            <button
              onClick={() => {
                cancelVehicleBooking(activeBooking.id, "Farmer", "Cancelled right after booking");
                setActiveBooking(null);
              }}
              className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black"
            >
              {t("cancelBooking")}
            </button>
            <button
              onClick={() => setActiveBooking(null)}
              className="px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-bold"
            >
              {t("done")}
            </button>
          </div>
        </div>
      )}

      {/* RAPIDO-STYLE LIVE VEHICLE LOCATION TRACKING */}
      {trackedBooking && (
        <LiveVehicleTracker
          booking={trackedBooking}
          onUpdateTracking={updateVehicleTracking}
          onMarkDelivered={(id) => markVehicleReceived(id)}
          onCancel={(id) => {
            cancelVehicleBooking(id, authUser?.role === "vehicle" ? "Driver" : "Farmer", "Cancelled before delivery");
            setTrackingId(null);
          }}
          onClose={() => setTrackingId(null)}
        />
      )}

      {mode === "rent" ? (
        <>
          {/* RECOMMENDED VEHICLE SPOTLIGHT */}
          <div className="ks-card rounded-3xl p-5 sm:p-6 border-2 border-amber-300 bg-gradient-to-r from-amber-50/80 via-white to-emerald-50/70 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="flex items-start gap-4">
              <div className={`w-16 h-16 rounded-3xl bg-gradient-to-br ${recommended.color} text-white text-3xl flex items-center justify-center shadow-lg shrink-0`}>
                {recommended.emoji}
              </div>
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider bg-amber-400 text-slate-950 px-2.5 py-0.5 rounded-full">
                  <Award className="w-3 h-3" />
                  <span>{t("aiRecFor")} {quantityQtl} Qtl</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-black text-slate-900">
                  {tr(recommended.name)} — {tr(recommended.subtitle)}
                </h3>
                <p className="text-xs text-slate-600">{recommended.bestFor}</p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 sm:gap-3 lg:min-w-[330px]">
              <div className="p-3 rounded-2xl bg-white border border-slate-200 text-center">
                <div className="text-[10px] font-bold text-slate-500 uppercase">{t("estRent")}</div>
                <div className="text-lg font-black text-emerald-700">₹{estimatedFare.toLocaleString()}</div>
              </div>
              <div className="p-3 rounded-2xl bg-white border border-slate-200 text-center">
                <div className="text-[10px] font-bold text-slate-500 uppercase">{t("costPerQtl")}</div>
                <div className="text-lg font-black text-slate-900">₹{costPerQtl}</div>
              </div>
              <div className="p-3 rounded-2xl bg-white border border-slate-200 text-center">
                <div className="text-[10px] font-bold text-slate-500 uppercase">{t("loadFit")}</div>
                <div className={`text-lg font-black ${quantityQtl > selectedVehicle.capacityQtl ? "text-rose-600" : "text-indigo-700"}`}>
                  {loadPct}%
                </div>
              </div>
            </div>
          </div>

          {/* EXACT 4 VEHICLE CARDS: TATA ACE, BOLERO, TRACTOR, EICHER */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {VEHICLES.map((veh) => {
              const isRec = veh.id === recommended.id;
              const isSelected = veh.id === selectedVehicle.id;
              const vehFare = Math.round(veh.baseFare + chosenMandi.distanceKm * veh.perKmRate);
              const fits = quantityQtl <= veh.capacityQtl;

              return (
                <button
                  key={veh.id}
                  onClick={() => setManualVehicleId(veh.id)}
                  className={`text-left rounded-3xl p-5 transition relative flex flex-col justify-between gap-4 border-2 ${
                    isSelected
                      ? "bg-white border-emerald-500 shadow-lg ring-2 ring-emerald-500/20"
                      : "ks-card border-transparent"
                  }`}
                >
                  {isRec && (
                    <span className="absolute -top-2.5 right-4 inline-flex items-center gap-1 bg-amber-400 text-slate-950 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full shadow">
                      <Sparkles className="w-3 h-3" />
                      {t("bestFit")}
                    </span>
                  )}

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${veh.color} text-white text-2xl flex items-center justify-center shadow-sm`}>
                        {veh.emoji}
                      </div>
                      <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${fits ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"}`}>
                        {fits ? `✓ ${quantityQtl} Qtl` : t("overload")}
                      </span>
                    </div>

                    <div>
                      <h4 className="font-black text-slate-900 text-lg">{tr(veh.name)}</h4>
                      <p className="text-xs text-slate-500">{tr(veh.subtitle)}</p>
                    </div>

                    <div className="space-y-1.5 text-xs text-slate-600 pt-1">
                      <div className="flex justify-between">
                        <span>Max Capacity</span>
                        <strong className="text-slate-900">{veh.capacityQtl} Qtl ({veh.capacityKg} kg)</strong>
                      </div>
                      <div className="flex justify-between">
                        <span>Base / Per km</span>
                        <strong className="text-slate-900">₹{veh.baseFare} + ₹{veh.perKmRate}/km</strong>
                      </div>
                      <div className="flex justify-between items-center pt-1.5 border-t border-slate-100">
                        <span className="font-bold text-slate-700">Trip Estimate</span>
                        <strong className="text-emerald-700 text-base font-black">₹{vehFare.toLocaleString()}</strong>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] font-bold text-slate-500">
                    <span className="flex items-center gap-1">
                      <Gauge className="w-3.5 h-3.5 text-emerald-600" />
                      {veh.minQtl}–{veh.maxQtl} Qtl range
                    </span>
                    <span className="text-emerald-700">{veh.availableCount} free</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* REGISTERED VEHICLE OWNERS */}
          <div className="ks-card rounded-3xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-black text-slate-900 text-base sm:text-lg">
                  Available {selectedVehicle.name} Drivers & Owners
                </h3>
                <p className="text-xs text-slate-500">
                  Live list synced with Vehicle Registrations. Tap to book instantly.
                </p>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  onClick={() => handleBookVehicle(null, "Requested")}
                  className="text-xs font-black px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 transition shadow-sm"
                >
                  Broadcast Request to Nearby Drivers
                </button>
                <span className="text-xs font-black px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  {matchingOwners.filter((o) => o.status !== "On Trip").length} Available
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {matchingOwners.map((owner) => (
                <div
                  key={owner.id}
                  className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-black text-slate-900 text-sm">{owner.ownerName}</span>
                      {owner.verified && <ShieldCheck className="w-4 h-4 text-emerald-600" />}
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-200 text-slate-700">
                        {owner.vehicleType}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-600 flex items-center gap-2 flex-wrap">
                      <span className="font-mono font-bold">{owner.vehiclePlate}</span>
                      <span>•</span>
                      <span className="inline-flex items-center gap-0.5">
                        <MapPin className="w-3 h-3 text-slate-400" />
                        {owner.hub}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 flex items-center gap-2">
                      <span className="inline-flex items-center gap-0.5 font-bold text-amber-600">
                        <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                        {owner.rating}
                      </span>
                      <span>•</span>
                      <span>{owner.trips} trips</span>
                      <span>•</span>
                      <span className="text-emerald-700 font-bold">ETA {owner.etaMins} min</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <a
                      href={`tel:${owner.phone}`}
                      className="p-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-100"
                      title="Call driver"
                    >
                      <PhoneCall className="w-4 h-4" />
                    </a>
                    <button
                      onClick={() => handleBookVehicle(owner)}
                      className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black transition active:scale-95"
                    >
                      {t("bookNow")} • ₹{estimatedFare.toLocaleString()}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      ) : (
        /* SHARED POOLING MODE */
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {NEIGHBOR_POOLS.map((pool) => {
            const joined = joinedPoolId === pool.id;
            return (
              <div key={pool.id} className="ks-card rounded-3xl p-5 flex flex-col justify-between gap-4">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900">
                      {tr(pool.savingsPct)}
                    </span>
                    <span className="text-[10px] font-bold text-emerald-700">{tr(pool.status)}</span>
                  </div>
                  <h4 className="font-black text-slate-900 text-base">{pool.farmerName}</h4>
                  <p className="text-xs text-slate-500">{pool.village}</p>
                  <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100 text-xs space-y-1">
                    <div><strong>Vehicle:</strong> {pool.vehicleBooked}</div>
                    <div><strong>Space Free:</strong> {pool.availableSpaceQtl} Qtl</div>
                    <div><strong>Route:</strong> {pool.targetMandi}</div>
                    <div><strong>Leaves:</strong> {pool.departureTime}</div>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-baseline justify-between">
                    <span className="text-xs text-slate-400 line-through">₹{pool.originalFare}</span>
                    <span className="text-xl font-black text-emerald-700">₹{pool.pooledFareEach} each</span>
                  </div>
                  {joined ? (
                    <div className="grid grid-cols-2 gap-1.5">
                      <div className="py-2.5 rounded-xl bg-emerald-100 text-emerald-800 text-xs font-black text-center">
                        ✓ Joined
                      </div>
                      <button
                        onClick={() => setJoinedPoolId(null)}
                        className="py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black transition"
                      >
                        Cancel Pool
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => handleJoinPool(pool)}
                      className="w-full py-2.5 rounded-xl text-xs font-black transition bg-slate-900 hover:bg-emerald-600 text-white"
                    >
                      Join Shared Vehicle
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* RECENT VEHICLE BOOKINGS WITH TWO-WAY CANCEL BEFORE DELIVERED */}
      {vehicleBookings.length > 0 && (
        <div className="ks-card rounded-3xl p-5 space-y-2.5">
          <h3 className="font-black text-slate-900 text-sm uppercase tracking-wider">
            Your Recent Vehicle Bookings ({vehicleBookings.length})
          </h3>
          {vehicleBookings.map((b) => {
            const isCancelled = b.status === "Cancelled";
            const isDone = b.status === "Received";
            return (
              <div
                key={b.id}
                className={`p-3.5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs ${
                  isCancelled ? "bg-rose-50 border-rose-200" : isDone ? "bg-emerald-50 border-emerald-200" : "bg-slate-50 border-slate-200"
                }`}
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <strong>{b.bookingCode}</strong>
                    <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${isCancelled ? "bg-rose-200 text-rose-900" : isDone ? "bg-emerald-600 text-white" : "bg-amber-100 text-amber-900"}`}>
                      {tr(b.status)}
                    </span>
                    <span className="font-black text-emerald-700">₹{b.fare.toLocaleString()}</span>
                  </div>
                  <div className="text-slate-600">
                    {b.vehicleType} ({b.qtyQtl} Qtl {b.cropName}) → {b.destination}
                  </div>
                  {isCancelled && (
                    <div className="text-[11px] font-bold text-rose-700">
                      Cancelled by {b.cancelledBy}: {b.cancelReason}
                    </div>
                  )}
                </div>
                {!isCancelled && (
                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => setTrackingId(b.id)}
                      className="px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-emerald-700 text-amber-300 text-[11px] font-black inline-flex items-center gap-1"
                    >
                      <Navigation className="w-3 h-3" />
                      <span>{isDone ? "View Trip" : "Track Live"}</span>
                    </button>
                    {!isDone && b.status === "Requested" && (
                      <button
                        onClick={() => {
                          const assigned = matchingOwners[0];
                          updateVehicleTracking(b.id, {
                            status: "Driver Assigned",
                            trackingProgress: 15,
                            driverName: assigned?.ownerName || authUser?.name || "Venkatesh Naidu",
                            driverPhone: assigned?.phone || "+91 94409 12384",
                            plate: assigned?.vehiclePlate || "AP 39 TK 2214",
                          });
                          setTrackingId(b.id);
                        }}
                        className="px-2.5 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 text-[11px] font-black"
                      >
                        Driver Accept
                      </button>
                    )}
                    {!isDone && (
                      <>
                        <button
                          onClick={() => markVehicleReceived(b.id)}
                          className="px-2.5 py-1.5 rounded-xl bg-emerald-600 text-white text-[11px] font-black"
                        >
                          Mark Delivered
                        </button>
                        <button
                          onClick={() => cancelVehicleBooking(b.id, "Farmer", "Cancelled before pickup")}
                          className="px-2.5 py-1.5 rounded-xl bg-white border border-rose-300 text-rose-700 text-[11px] font-black"
                        >
                          Farmer Cancel
                        </button>
                        <button
                          onClick={() => cancelVehicleBooking(b.id, "Driver", "Driver unavailable")}
                          className="px-2.5 py-1.5 rounded-xl bg-rose-600 text-white text-[11px] font-black"
                        >
                          Driver Cancel
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
