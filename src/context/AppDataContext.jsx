import React, { createContext, useContext, useState, useEffect } from "react";
import {
  INITIAL_FARMERS,
  INITIAL_BUYERS,
  INITIAL_REVERSE_LISTINGS,
  INITIAL_VEHICLE_OWNERS,
} from "../data/mockData";

const normalizePhone = (p = "") => {
  const digits = String(p).replace(/\D/g, "");
  return digits.length === 12 && digits.startsWith("91") ? digits.slice(2) : digits || String(p).trim().toLowerCase();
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

const AppDataContext = createContext();

export function AppDataProvider({ children }) {
  const [state, setState] = useState(loadInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  const loginUser = (user) => {
    setState((prev) => ({ ...prev, authUser: user }));
  };

  const registerAccount = (account) => {
    const cleanPhone = (account.phone || "").trim();
    const norm = normalizePhone(cleanPhone);
    const record = {
      id: `usr-${Date.now()}`,
      name: account.name || "",
      phone: cleanPhone,
      phoneKey: norm,
      password: account.password || "",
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
    return record;
  };

  const authenticateAccount = (phone, password) => {
    const norm = normalizePhone(phone);
    const found = (state.users || []).find((u) => normalizePhone(u.phone) === norm);
    if (!found) return { ok: false, notFound: true };
    if (found.password !== password) {
      return { ok: false, notFound: false, error: "Incorrect password. Please try again." };
    }
    return { ok: true, user: found };
  };

  const logoutUser = () => {
    setState((prev) => ({ ...prev, authUser: null }));
  };

  const updateProfile = (updates) => {
    setState((prev) => {
      const oldUser = prev.authUser || {};
      const nextUser = { ...oldUser, ...updates };
      const oldPhone = oldUser.phone;
      return {
        ...prev,
        authUser: nextUser,
        users: (prev.users || []).map((u) =>
          u.phone === oldPhone ? { ...u, ...updates } : u
        ),
        farmers: prev.farmers.map((f) =>
          f.phone === oldPhone
            ? { ...f, name: nextUser.name || f.name, phone: nextUser.phone || f.phone, village: nextUser.village || f.village, upiId: nextUser.upiId || f.upiId, avatar: nextUser.avatar ?? f.avatar }
            : f
        ),
        vehicleOwners: prev.vehicleOwners.map((v) =>
          v.phone === oldPhone
            ? { ...v, ownerName: nextUser.name || v.ownerName, phone: nextUser.phone || v.phone, hub: nextUser.village || v.hub, avatar: nextUser.avatar ?? v.avatar }
            : v
        ),
        buyers: prev.buyers.map((b) =>
          b.phone === oldPhone
            ? { ...b, contactPerson: nextUser.name || b.contactPerson, phone: nextUser.phone || b.phone, location: nextUser.village || b.location, avatar: nextUser.avatar ?? b.avatar }
            : b
        ),
      };
    });
  };

  const registerFarmer = (farmer) => {
    const newEntry = {
      id: `frm-${Date.now()}`,
      status: "Verified",
      joinedAt: new Date().toISOString().slice(0, 10),
      ...farmer,
    };
    setState((prev) => ({ ...prev, farmers: [newEntry, ...prev.farmers] }));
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
    };
    const labelByCategory = {
      quick_commerce: "Quick Commerce App",
      veg_shop: "Vegetable Shop",
      hotel: "Hotel & Restaurant",
      function: "Functions & Events",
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
    return entry;
  };

  const cancelDeal = (dealId, cancelledBy = "Seller", reason = "Order cancelled before delivery") => {
    setState((prev) => {
      const target = prev.deals.find((d) => d.id === dealId);
      if (!target || target.status === "Received" || target.status === "Cancelled") {
        return prev;
      }
      return {
        ...prev,
        deals: prev.deals.map((d) =>
          d.id === dealId
            ? {
                ...d,
                status: "Cancelled",
                cancelledBy,
                cancelReason: reason,
                cancelledAt: new Date().toLocaleString(),
              }
            : d
        ),
        buyers: prev.buyers.map((b) =>
          b.id === target.buyerId
            ? {
                ...b,
                fulfilledQtyQuintals: Math.max(
                  0,
                  b.fulfilledQtyQuintals - (Number(target.qtyQtl) || 0)
                ),
              }
            : b
        ),
      };
    });
  };

  const markDealReceived = (dealId) => {
    setState((prev) => ({
      ...prev,
      deals: prev.deals.map((d) =>
        d.id === dealId && d.status !== "Cancelled"
          ? { ...d, status: "Received", receivedAt: new Date().toLocaleString() }
          : d
      ),
    }));
  };

  const cancelVehicleBooking = (bookingId, cancelledBy = "Farmer", reason = "Trip cancelled before pickup") => {
    setState((prev) => ({
      ...prev,
      vehicleBookings: prev.vehicleBookings.map((b) =>
        b.id === bookingId && b.status !== "Received" && b.status !== "Cancelled"
          ? {
              ...b,
              status: "Cancelled",
              cancelledBy,
              cancelReason: reason,
              cancelledAt: new Date().toLocaleString(),
            }
          : b
      ),
    }));
  };

  const markVehicleReceived = (bookingId) => {
    setState((prev) => ({
      ...prev,
      vehicleBookings: prev.vehicleBookings.map((b) =>
        b.id === bookingId && b.status !== "Cancelled"
          ? { ...b, status: "Received", receivedAt: new Date().toLocaleString() }
          : b
      ),
    }));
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
  };

  const cancelCounterQuote = (quoteId, cancelledBy = "Seller") => {
    setState((prev) => ({
      ...prev,
      counterQuotes: prev.counterQuotes.map((q) =>
        q.id === quoteId && q.status !== "Cancelled"
          ? { ...q, status: "Cancelled", cancelledBy, cancelledAt: new Date().toLocaleString() }
          : q
      ),
    }));
  };

  const toggleStatus = (collection, id, statusField = "status", a = "Verified", b = "Pending") => {
    setState((prev) => ({
      ...prev,
      [collection]: prev[collection].map((item) => {
        if (item.id !== id) return item;
        if (statusField === "verified") return { ...item, verified: !item.verified };
        return { ...item, [statusField]: item[statusField] === a ? b : a };
      }),
    }));
  };

  const deleteItem = (collection, id) => {
    setState((prev) => ({
      ...prev,
      [collection]: prev[collection].filter((item) => item.id !== id),
    }));
  };

  const resetDemoData = () => {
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
  };

  return (
    <AppDataContext.Provider
      value={{
        ...state,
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
        cancelReverseListing,
        toggleStatus,
        deleteItem,
        resetDemoData,
      }}
    >
      {children}
    </AppDataContext.Provider>
  );
}

export const useAppData = () => useContext(AppDataContext);
