import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from "react";
import {
  INITIAL_FARMERS,
  INITIAL_BUYERS,
  INITIAL_REVERSE_LISTINGS,
  INITIAL_VEHICLE_OWNERS,
} from "../data/mockData";
import { supabase, isSupabaseConfigured } from "../lib/supabaseClient";
import {
  hashPassword,
  fetchAllFromSupabase,
  mapUserToDb,
  mapUserFromDb,
  mapFarmerToDb,
  mapBuyerToDb,
  mapReverseToDb,
  mapVehicleToDb,
  mapDealToDb,
  mapBookingToDb,
  mapQuoteToDb,
  COLLECTION_TABLE_MAP,
} from "../lib/supabaseSync";

const normalizePhone = (p = "") => {
  const digits = String(p).replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1);
  return digits || String(p).trim().toLowerCase();
};

const STORAGE_KEY = "krishisutra_v3_state";

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        farmers: parsed.farmers?.length ? parsed.farmers : INITIAL_FARMERS,
        buyers: parsed.buyers?.length ? parsed.buyers : INITIAL_BUYERS,
        reverseListings: parsed.reverseListings?.length ? parsed.reverseListings : INITIAL_REVERSE_LISTINGS,
        vehicleOwners: parsed.vehicleOwners?.length ? parsed.vehicleOwners : INITIAL_VEHICLE_OWNERS,
        deals: parsed.deals || [],
        vehicleBookings: parsed.vehicleBookings || [],
        counterQuotes: parsed.counterQuotes || [],
        users: parsed.users || [],
        authUser: parsed.authUser || null,
      };
    }
  } catch {
    // ignore storage errors
  }
  return {
    farmers: INITIAL_FARMERS,
    buyers: INITIAL_BUYERS,
    reverseListings: INITIAL_REVERSE_LISTINGS,
    vehicleOwners: INITIAL_VEHICLE_OWNERS,
    deals: [],
    vehicleBookings: [],
    counterQuotes: [],
    users: [],
    authUser: null,
  };
}

const logDbError = (op, error) => {
  if (error) console.warn(`[KrishiSutra Supabase] ${op}:`, error.message || error);
};

const AppDataContext = createContext();

export function AppDataProvider({ children }) {
  const [state, setState] = useState(loadInitialState);
  const [dbStatus, setDbStatus] = useState(isSupabaseConfigured ? "connecting" : "local");
  const refreshTimerRef = useRef(null);
  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  // Persist local cache immediately (also serves offline fallback & authUser session)
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  const hydrateFromSupabase = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) {
      setDbStatus("local");
      return;
    }
    try {
      const remote = await fetchAllFromSupabase();
      if (!remote) return;

      // Also push any legacy local-only users to Supabase once connected so they work cross-device
      const remotePhoneKeys = new Set(remote.users.map((u) => u.phoneKey || normalizePhone(u.phone)));
      const localOnlyUsers = [];
      for (const localUser of stateRef.current.users || []) {
        const key = localUser.phoneKey || normalizePhone(localUser.phone);
        if (key && !remotePhoneKeys.has(key)) {
          const passwordHash =
            localUser.passwordHash ||
            (localUser.password ? await hashPassword(localUser.password, key) : "");
          if (passwordHash) {
            const migrated = {
              id: localUser.id || `usr-${Date.now()}-${Math.floor(Math.random() * 999)}`,
              name: localUser.name || "",
              phone: localUser.phone || "",
              phoneKey: key,
              passwordHash,
              village: localUser.village || "Palamaner",
              role: localUser.role || "farmer",
              upiId: localUser.upiId || "",
              avatar: localUser.avatar || "",
            };
            localOnlyUsers.push(migrated);
            remotePhoneKeys.add(key);
          }
        }
      }
      if (localOnlyUsers.length > 0) {
        const { error: migErr } = await supabase
          .from("ks_users")
          .upsert(localOnlyUsers.map(mapUserToDb), { onConflict: "phone_key" });
        if (migErr) logDbError("migrate local users", migErr);
      }

      setState((prev) => ({
        ...prev,
        farmers: remote.farmers.length ? remote.farmers : prev.farmers,
        buyers: remote.buyers.length ? remote.buyers : prev.buyers,
        reverseListings: remote.reverseListings.length ? remote.reverseListings : prev.reverseListings,
        vehicleOwners: remote.vehicleOwners.length ? remote.vehicleOwners : prev.vehicleOwners,
        deals: remote.deals,
        vehicleBookings: remote.vehicleBookings,
        counterQuotes: remote.counterQuotes,
        users: [...localOnlyUsers, ...remote.users],
      }));
      setDbStatus("synced");
    } catch (err) {
      logDbError("initial fetch", err);
      setDbStatus("error");
    }
  }, []);

  // Initial Supabase load + live Realtime multi-device subscription
  useEffect(() => {
    hydrateFromSupabase();
    if (!isSupabaseConfigured || !supabase) return;

    const scheduleRefresh = () => {
      clearTimeout(refreshTimerRef.current);
      refreshTimerRef.current = setTimeout(() => {
        hydrateFromSupabase();
      }, 250);
    };

    const channel = supabase
      .channel("krishisutra-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "ks_farmers" }, scheduleRefresh)
      .on("postgres_changes", { event: "*", schema: "public", table: "ks_buyers" }, scheduleRefresh)
      .on("postgres_changes", { event: "*", schema: "public", table: "ks_reverse_listings" }, scheduleRefresh)
      .on("postgres_changes", { event: "*", schema: "public", table: "ks_vehicle_owners" }, scheduleRefresh)
      .on("postgres_changes", { event: "*", schema: "public", table: "ks_deals" }, scheduleRefresh)
      .on("postgres_changes", { event: "*", schema: "public", table: "ks_vehicle_bookings" }, scheduleRefresh)
      .on("postgres_changes", { event: "*", schema: "public", table: "ks_counter_quotes" }, scheduleRefresh)
      .subscribe();

    return () => {
      clearTimeout(refreshTimerRef.current);
      supabase.removeChannel(channel);
    };
  }, [hydrateFromSupabase]);

  const loginUser = (user) => {
    const safeUser = { ...user };
    delete safeUser.password;
    delete safeUser.passwordHash;
    setState((prev) => ({ ...prev, authUser: safeUser }));
  };

  const registerAccount = async (account) => {
    const cleanPhone = (account.phone || "").trim();
    const norm = normalizePhone(cleanPhone);
    const passwordHash = await hashPassword(account.password || "", norm);
    const record = {
      id: `usr-${Date.now()}`,
      name: account.name || "",
      phone: cleanPhone,
      phoneKey: norm,
      passwordHash,
      village: account.village || "Palamaner",
      role: account.role || "farmer",
      upiId: account.upiId || "",
      avatar: account.avatar || "",
    };

    setState((prev) => {
      const exists = (prev.users || []).some((u) => normalizePhone(u.phone) === norm);
      const nextUsers = exists
        ? prev.users.map((u) => (normalizePhone(u.phone) === norm ? { ...u, ...record } : u))
        : [record, ...(prev.users || [])];
      const nextState = { ...prev, users: nextUsers };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
      } catch {
        // ignore quota errors
      }
      return nextState;
    });

    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase
        .from("ks_users")
        .upsert(mapUserToDb(record), { onConflict: "phone_key" });
      if (error) {
        logDbError("registerAccount", error);
        return { ...record, synced: false, syncError: error.message || "Cloud save failed" };
      }
      setDbStatus("synced");
    }

    return { ...record, synced: true };
  };

  const authenticateAccount = async (phone, password) => {
    const norm = normalizePhone(phone);
    const inputHash = await hashPassword(password || "", norm);

    // Check Supabase first so accounts created on other devices work immediately
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from("ks_users")
        .select("id,name,phone,phone_key,password_hash,village,role,upi_id,avatar")
        .eq("phone_key", norm)
        .maybeSingle();

      if (error) {
        logDbError("authenticateAccount", error);
      } else if (data) {
        const user = mapUserFromDb(data);
        if (user.passwordHash && user.passwordHash !== inputHash) {
          return { ok: false, notFound: false, error: "Incorrect password. Please try again." };
        }
        return { ok: true, user };
      }
    }

    // Fallback to local cache (e.g., offline or legacy pre-hashed accounts)
    const found = (state.users || []).find((u) => normalizePhone(u.phone) === norm);
    if (!found) return { ok: false, notFound: true };
    const matchesHash = found.passwordHash && found.passwordHash === inputHash;
    const matchesLegacy = found.password && found.password === password;
    if (!matchesHash && !matchesLegacy) {
      return { ok: false, notFound: false, error: "Incorrect password. Please try again." };
    }
    return { ok: true, user: found };
  };

  const logoutUser = () => {
    setState((prev) => ({ ...prev, authUser: null }));
  };

  const updateProfile = (updates) => {
    const oldUser = state.authUser || {};
    const oldPhone = oldUser.phone;
    const oldNorm = normalizePhone(oldPhone);
    const nextUser = { ...oldUser, ...updates };

    setState((prev) => ({
      ...prev,
      authUser: nextUser,
      users: (prev.users || []).map((u) =>
        normalizePhone(u.phone) === oldNorm ? { ...u, ...updates } : u
      ),
      farmers: prev.farmers.map((f) =>
        normalizePhone(f.phone) === oldNorm
          ? { ...f, name: nextUser.name || f.name, phone: nextUser.phone || f.phone, village: nextUser.village || f.village, upiId: nextUser.upiId || f.upiId, avatar: nextUser.avatar ?? f.avatar }
          : f
      ),
      vehicleOwners: prev.vehicleOwners.map((v) =>
        normalizePhone(v.phone) === oldNorm
          ? { ...v, ownerName: nextUser.name || v.ownerName, phone: nextUser.phone || v.phone, hub: nextUser.village || v.hub, avatar: nextUser.avatar ?? v.avatar }
          : v
      ),
      buyers: prev.buyers.map((b) =>
        normalizePhone(b.phone) === oldNorm
          ? { ...b, contactPerson: nextUser.name || b.contactPerson, phone: nextUser.phone || b.phone, location: nextUser.village || b.location, avatar: nextUser.avatar ?? b.avatar }
          : b
      ),
    }));

    if (isSupabaseConfigured && supabase && oldPhone) {
      const nextNorm = normalizePhone(nextUser.phone || oldPhone);
      supabase
        .from("ks_users")
        .update({
          name: nextUser.name || "",
          phone: nextUser.phone || oldPhone,
          phone_key: nextNorm,
          village: nextUser.village || "",
          upi_id: nextUser.upiId || "",
          avatar: nextUser.avatar ?? "",
        })
        .eq("phone_key", oldNorm)
        .then(({ error }) => logDbError("updateProfile user", error));

      supabase
        .from("ks_farmers")
        .update({
          name: nextUser.name || undefined,
          phone: nextUser.phone || undefined,
          village: nextUser.village || undefined,
          upi_id: nextUser.upiId || undefined,
          avatar: nextUser.avatar ?? undefined,
        })
        .eq("phone", oldPhone)
        .then(({ error }) => logDbError("updateProfile farmer", error));

      supabase
        .from("ks_vehicle_owners")
        .update({
          owner_name: nextUser.name || undefined,
          phone: nextUser.phone || undefined,
          hub: nextUser.village || undefined,
          avatar: nextUser.avatar ?? undefined,
        })
        .eq("phone", oldPhone)
        .then(({ error }) => logDbError("updateProfile vehicle", error));

      supabase
        .from("ks_buyers")
        .update({
          contact_person: nextUser.name || undefined,
          phone: nextUser.phone || undefined,
          location: nextUser.village || undefined,
          avatar: nextUser.avatar ?? undefined,
        })
        .eq("phone", oldPhone)
        .then(({ error }) => logDbError("updateProfile buyer", error));
    }
  };

  const registerFarmer = (farmer) => {
    const newEntry = {
      id: `frm-${Date.now()}`,
      status: "Verified",
      joinedAt: new Date().toISOString().slice(0, 10),
      ...farmer,
    };
    setState((prev) => ({ ...prev, farmers: [newEntry, ...prev.farmers] }));
    if (isSupabaseConfigured && supabase) {
      supabase
        .from("ks_farmers")
        .upsert(mapFarmerToDb(newEntry))
        .then(({ error }) => logDbError("registerFarmer", error));
    }
    return newEntry;
  };

  const registerBuyer = (buyer) => {
    const initials = (buyer.company || "BY")
      .split(" ")
      .slice(0, 2)
      .map((w) => w[0])
      .join("")
      .toUpperCase();
    const colorByCategory = {
      quick_commerce: "bg-yellow-400 text-slate-950",
      veg_shop: "bg-emerald-600 text-white",
      hotel: "bg-indigo-700 text-white",
      function: "bg-pink-600 text-white",
      other: "bg-slate-800 text-white",
    };
    const labelByCategory = {
      quick_commerce: "Quick Commerce App",
      veg_shop: "Vegetable Shop",
      hotel: "Hotel & Restaurant",
      function: "Functions & Events",
      other: "Bulk Trader / Others",
    };
    const newEntry = {
      id: `buyer-${Date.now()}`,
      logoText: initials || "BY",
      brandColor: colorByCategory[buyer.category] || "bg-emerald-700 text-white",
      categoryLabel: labelByCategory[buyer.category] || "Verified Buyer",
      badge: "New Quotation",
      verified: true,
      rating: 4.8,
      dealsClosed: 1,
      fulfilledQtyQuintals: 0,
      mandiBenchmark: Math.max(500, Math.round((Number(buyer.offeredRatePerQtl) || 2000) * 0.92)),
      quoteRef: `KS-Q-${Math.floor(1000 + Math.random() * 9000)}`,
      deliveryWindow: buyer.deliveryWindow || "Within 24 Hours",
      pickupType: buyer.pickupType || "Direct Farm Pickup",
      paymentTerms: buyer.paymentTerms || "Instant UPI on Weighment",
      minQuality: buyer.minQuality || "Fresh Grade-A produce",
      urgency: "Live Quotation",
      distanceKm: Number(buyer.distanceKm) || 12,
      ...buyer,
      requiredQtyQuintals: Number(buyer.requiredQtyQuintals) || 20,
      offeredRatePerQtl: Number(buyer.offeredRatePerQtl) || 2000,
    };
    setState((prev) => ({ ...prev, buyers: [newEntry, ...prev.buyers] }));
    if (isSupabaseConfigured && supabase) {
      supabase
        .from("ks_buyers")
        .upsert(mapBuyerToDb(newEntry))
        .then(({ error }) => logDbError("registerBuyer", error));
    }
    return newEntry;
  };

  const registerReverseListing = (listing) => {
    const newEntry = {
      id: `rm-${Date.now()}`,
      lotCode: `KS-LOT-${Math.floor(200 + Math.random() * 799)}`,
      quotesCount: 0,
      status: "Open for Quotes",
      ...listing,
      qtyQtl: Number(listing.qtyQtl) || 10,
      expectedPrice: Number(listing.expectedPrice) || 2000,
    };
    setState((prev) => ({ ...prev, reverseListings: [newEntry, ...prev.reverseListings] }));
    if (isSupabaseConfigured && supabase) {
      supabase
        .from("ks_reverse_listings")
        .upsert(mapReverseToDb(newEntry))
        .then(({ error }) => logDbError("registerReverseListing", error));
    }
    return newEntry;
  };

  const registerVehicleOwner = (owner) => {
    const idMap = {
      "Tata Ace": { id: "tata_ace", cap: 13, base: 420, km: 18 },
      Bolero: { id: "bolero", cap: 25, base: 650, km: 24 },
      Tractor: { id: "tractor", cap: 45, base: 880, km: 29 },
      Eicher: { id: "eicher", cap: 90, base: 1350, km: 36 },
    };
    const meta = idMap[owner.vehicleType] || idMap["Tata Ace"];
    const newEntry = {
      id: `drv-${Date.now()}`,
      vehicleId: meta.id,
      capacityQtl: Number(owner.capacityQtl) || meta.cap,
      baseFare: Number(owner.baseFare) || meta.base,
      perKmRate: Number(owner.perKmRate) || meta.km,
      rating: 4.9,
      trips: 0,
      etaMins: 12,
      status: "Available",
      verified: true,
      ...owner,
    };
    setState((prev) => ({ ...prev, vehicleOwners: [newEntry, ...prev.vehicleOwners] }));
    if (isSupabaseConfigured && supabase) {
      supabase
        .from("ks_vehicle_owners")
        .upsert(mapVehicleToDb(newEntry))
        .then(({ error }) => logDbError("registerVehicleOwner", error));
    }
    return newEntry;
  };

  const submitCounterQuote = (buyerId, quoteData) => {
    const entry = {
      id: `cq-${Date.now()}`,
      buyerId,
      createdAt: new Date().toLocaleString(),
      status: "Submitted",
      ...quoteData,
    };
    setState((prev) => ({ ...prev, counterQuotes: [entry, ...prev.counterQuotes] }));
    if (isSupabaseConfigured && supabase) {
      supabase
        .from("ks_counter_quotes")
        .upsert(mapQuoteToDb(entry))
        .then(({ error }) => logDbError("submitCounterQuote", error));
    }
    return entry;
  };

  const confirmDeal = (deal) => {
    const entry = {
      id: `deal-${Date.now()}`,
      contractNo: `KS-CN-${Math.floor(10000 + Math.random() * 89999)}`,
      createdAt: new Date().toLocaleString(),
      status: "Confirmed",
      ...deal,
    };
    const targetBuyer = state.buyers.find((b) => b.id === deal.buyerId);
    const nextFulfilled = targetBuyer
      ? Math.min(targetBuyer.requiredQtyQuintals, targetBuyer.fulfilledQtyQuintals + (Number(deal.qtyQtl) || 0))
      : null;

    setState((prev) => ({
      ...prev,
      deals: [entry, ...prev.deals],
      buyers: prev.buyers.map((b) =>
        b.id === deal.buyerId
          ? {
              ...b,
              fulfilledQtyQuintals: Math.min(
                b.requiredQtyQuintals,
                b.fulfilledQtyQuintals + (Number(deal.qtyQtl) || 0)
              ),
            }
          : b
      ),
    }));

    if (isSupabaseConfigured && supabase) {
      supabase
        .from("ks_deals")
        .upsert(mapDealToDb(entry))
        .then(({ error }) => logDbError("confirmDeal", error));
      if (targetBuyer && nextFulfilled !== null) {
        supabase
          .from("ks_buyers")
          .update({ fulfilled_qty_quintals: nextFulfilled })
          .eq("id", deal.buyerId)
          .then(({ error }) => logDbError("confirmDeal buyer qty", error));
      }
    }
    return entry;
  };

  const addVehicleBooking = (booking) => {
    const entry = {
      id: `bk-${Date.now()}`,
      bookingCode: `KS-VEH-${Math.floor(1000 + Math.random() * 8999)}`,
      otp: String(Math.floor(1000 + Math.random() * 8999)),
      createdAt: new Date().toLocaleString(),
      status: "Driver Assigned",
      ...booking,
    };
    setState((prev) => ({ ...prev, vehicleBookings: [entry, ...prev.vehicleBookings] }));
    if (isSupabaseConfigured && supabase) {
      supabase
        .from("ks_vehicle_bookings")
        .upsert(mapBookingToDb(entry))
        .then(({ error }) => logDbError("addVehicleBooking", error));
    }
    return entry;
  };

  const cancelDeal = (dealId, cancelledBy = "Seller", reason = "Order cancelled before delivery") => {
    const target = state.deals.find((d) => d.id === dealId);
    if (!target || target.status === "Received" || target.status === "Cancelled") return;
    const cancelledAt = new Date().toLocaleString();
    const targetBuyer = state.buyers.find((b) => b.id === target.buyerId);
    const restoredFulfilled = targetBuyer
      ? Math.max(0, targetBuyer.fulfilledQtyQuintals - (Number(target.qtyQtl) || 0))
      : null;

    setState((prev) => ({
      ...prev,
      deals: prev.deals.map((d) =>
        d.id === dealId
          ? { ...d, status: "Cancelled", cancelledBy, cancelReason: reason, cancelledAt }
          : d
      ),
      buyers: prev.buyers.map((b) =>
        b.id === target.buyerId
          ? { ...b, fulfilledQtyQuintals: Math.max(0, b.fulfilledQtyQuintals - (Number(target.qtyQtl) || 0)) }
          : b
      ),
    }));

    if (isSupabaseConfigured && supabase) {
      supabase
        .from("ks_deals")
        .update({ status: "Cancelled", cancelled_by: cancelledBy, cancel_reason: reason, cancelled_at: cancelledAt })
        .eq("id", dealId)
        .then(({ error }) => logDbError("cancelDeal", error));
      if (targetBuyer && restoredFulfilled !== null) {
        supabase
          .from("ks_buyers")
          .update({ fulfilled_qty_quintals: restoredFulfilled })
          .eq("id", target.buyerId)
          .then(({ error }) => logDbError("cancelDeal buyer qty", error));
      }
    }
  };

  const markDealReceived = (dealId) => {
    const receivedAt = new Date().toLocaleString();
    setState((prev) => ({
      ...prev,
      deals: prev.deals.map((d) =>
        d.id === dealId && d.status !== "Cancelled"
          ? { ...d, status: "Received", receivedAt }
          : d
      ),
    }));
    if (isSupabaseConfigured && supabase) {
      supabase
        .from("ks_deals")
        .update({ status: "Received", received_at: receivedAt })
        .eq("id", dealId)
        .neq("status", "Cancelled")
        .then(({ error }) => logDbError("markDealReceived", error));
    }
  };

  const cancelVehicleBooking = (bookingId, cancelledBy = "Farmer", reason = "Trip cancelled before pickup") => {
    const cancelledAt = new Date().toLocaleString();
    setState((prev) => ({
      ...prev,
      vehicleBookings: prev.vehicleBookings.map((b) =>
        b.id === bookingId && b.status !== "Received" && b.status !== "Cancelled"
          ? { ...b, status: "Cancelled", cancelledBy, cancelReason: reason, cancelledAt }
          : b
      ),
    }));
    if (isSupabaseConfigured && supabase) {
      supabase
        .from("ks_vehicle_bookings")
        .update({ status: "Cancelled", cancelled_by: cancelledBy, cancel_reason: reason, cancelled_at: cancelledAt })
        .eq("id", bookingId)
        .neq("status", "Received")
        .neq("status", "Cancelled")
        .then(({ error }) => logDbError("cancelVehicleBooking", error));
    }
  };

  const markVehicleReceived = (bookingId) => {
    const receivedAt = new Date().toLocaleString();
    setState((prev) => ({
      ...prev,
      vehicleBookings: prev.vehicleBookings.map((b) =>
        b.id === bookingId && b.status !== "Cancelled"
          ? { ...b, status: "Received", trackingProgress: 100, receivedAt }
          : b
      ),
    }));
    if (isSupabaseConfigured && supabase) {
      supabase
        .from("ks_vehicle_bookings")
        .update({ status: "Received", tracking_progress: 100, received_at: receivedAt })
        .eq("id", bookingId)
        .neq("status", "Cancelled")
        .then(({ error }) => logDbError("markVehicleReceived", error));
    }
  };

  const updateVehicleTracking = (bookingId, patch = {}) => {
    setState((prev) => ({
      ...prev,
      vehicleBookings: prev.vehicleBookings.map((b) =>
        b.id === bookingId && b.status !== "Cancelled" ? { ...b, ...patch } : b
      ),
    }));
    if (isSupabaseConfigured && supabase) {
      const dbPatch = {};
      if (patch.status !== undefined) dbPatch.status = patch.status;
      if (patch.trackingProgress !== undefined) dbPatch.tracking_progress = Math.round(patch.trackingProgress);
      if (patch.driverName !== undefined) dbPatch.driver_name = patch.driverName;
      if (patch.driverPhone !== undefined) dbPatch.driver_phone = patch.driverPhone;
      if (patch.plate !== undefined) dbPatch.plate = patch.plate;
      if (Object.keys(dbPatch).length > 0) {
        supabase
          .from("ks_vehicle_bookings")
          .update(dbPatch)
          .eq("id", bookingId)
          .neq("status", "Cancelled")
          .then(({ error }) => logDbError("updateVehicleTracking", error));
      }
    }
  };

  const cancelReverseListing = (listingId, cancelledBy = "Seller", reason = "Listing withdrawn before sale") => {
    setState((prev) => ({
      ...prev,
      reverseListings: prev.reverseListings.map((l) =>
        l.id === listingId && l.status !== "Received" && l.status !== "Cancelled"
          ? { ...l, status: "Cancelled", cancelledBy, cancelReason: reason }
          : l
      ),
    }));
    if (isSupabaseConfigured && supabase) {
      supabase
        .from("ks_reverse_listings")
        .update({ status: "Cancelled", cancelled_by: cancelledBy, cancel_reason: reason })
        .eq("id", listingId)
        .neq("status", "Received")
        .neq("status", "Cancelled")
        .then(({ error }) => logDbError("cancelReverseListing", error));
    }
  };

  const updateReverseListingStatus = (listingId, status) => {
    setState((prev) => ({
      ...prev,
      reverseListings: prev.reverseListings.map((l) =>
        l.id === listingId ? { ...l, status } : l
      ),
    }));
    if (isSupabaseConfigured && supabase) {
      supabase
        .from("ks_reverse_listings")
        .update({ status })
        .eq("id", listingId)
        .then(({ error }) => logDbError("updateReverseListingStatus", error));
    }
  };

  const cancelCounterQuote = (quoteId, cancelledBy = "Seller") => {
    const cancelledAt = new Date().toLocaleString();
    setState((prev) => ({
      ...prev,
      counterQuotes: prev.counterQuotes.map((q) =>
        q.id === quoteId && q.status !== "Cancelled"
          ? { ...q, status: "Cancelled", cancelledBy, cancelledAt }
          : q
      ),
    }));
    if (isSupabaseConfigured && supabase) {
      supabase
        .from("ks_counter_quotes")
        .update({ status: "Cancelled", cancelled_by: cancelledBy, cancelled_at: cancelledAt })
        .eq("id", quoteId)
        .neq("status", "Cancelled")
        .then(({ error }) => logDbError("cancelCounterQuote", error));
    }
  };

  const toggleStatus = (collection, id, statusField = "status", a = "Verified", b = "Pending") => {
    const existing = (state[collection] || []).find((item) => item.id === id);
    if (!existing) return;
    const updated =
      statusField === "verified"
        ? { ...existing, verified: !existing.verified }
        : { ...existing, [statusField]: existing[statusField] === a ? b : a };

    setState((prev) => ({
      ...prev,
      [collection]: prev[collection].map((item) => (item.id === id ? updated : item)),
    }));

    const meta = COLLECTION_TABLE_MAP[collection];
    if (isSupabaseConfigured && supabase && meta) {
      supabase
        .from(meta.table)
        .upsert(meta.toDb(updated))
        .then(({ error }) => logDbError(`toggleStatus ${collection}`, error));
    }
  };

  const deleteItem = (collection, id) => {
    setState((prev) => ({
      ...prev,
      [collection]: prev[collection].filter((item) => item.id !== id),
    }));
    const meta = COLLECTION_TABLE_MAP[collection];
    if (isSupabaseConfigured && supabase && meta) {
      supabase
        .from(meta.table)
        .delete()
        .eq("id", id)
        .then(({ error }) => logDbError(`deleteItem ${collection}`, error));
    }
  };

  const resetDemoData = async () => {
    localStorage.removeItem(STORAGE_KEY);
    setState({
      farmers: INITIAL_FARMERS,
      buyers: INITIAL_BUYERS,
      reverseListings: INITIAL_REVERSE_LISTINGS,
      vehicleOwners: INITIAL_VEHICLE_OWNERS,
      deals: [],
      vehicleBookings: [],
      counterQuotes: [],
      users: state.users || [],
      authUser: state.authUser,
    });

    if (isSupabaseConfigured && supabase) {
      try {
        await Promise.all([
          supabase.from("ks_deals").delete().neq("id", ""),
          supabase.from("ks_vehicle_bookings").delete().neq("id", ""),
          supabase.from("ks_counter_quotes").delete().neq("id", ""),
        ]);
        await Promise.all([
          supabase.from("ks_farmers").upsert(INITIAL_FARMERS.map(mapFarmerToDb)),
          supabase.from("ks_buyers").upsert(INITIAL_BUYERS.map(mapBuyerToDb)),
          supabase.from("ks_reverse_listings").upsert(INITIAL_REVERSE_LISTINGS.map(mapReverseToDb)),
          supabase.from("ks_vehicle_owners").upsert(INITIAL_VEHICLE_OWNERS.map(mapVehicleToDb)),
        ]);
      } catch (err) {
        logDbError("resetDemoData", err);
      }
    }
  };

  return (
    <AppDataContext.Provider
      value={{
        ...state,
        dbStatus,
        isSupabaseConfigured,
        loginUser,
        logoutUser,
        registerAccount,
        authenticateAccount,
        updateProfile,
        registerFarmer,
        registerBuyer,
        registerReverseListing,
        registerVehicleOwner,
        submitCounterQuote,
        cancelCounterQuote,
        confirmDeal,
        cancelDeal,
        markDealReceived,
        addVehicleBooking,
        cancelVehicleBooking,
        markVehicleReceived,
        updateVehicleTracking,
        cancelReverseListing,
        updateReverseListingStatus,
        toggleStatus,
        deleteItem,
        resetDemoData,
        refreshFromDb: hydrateFromSupabase,
      }}
    >
      {children}
    </AppDataContext.Provider>
  );
}

export const useAppData = () => useContext(AppDataContext);
