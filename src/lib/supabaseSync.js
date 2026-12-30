import { supabase, isSupabaseConfigured } from "./supabaseClient";

// Deterministic pure-JS SHA-256 so password hashes match identically across
// https://, http://localhost, and http://192.168.x.x LAN browsers.
function sha256Hex(ascii) {
  const rightRotate = (value, amount) => (value >>> amount) | (value << (32 - amount));
  const maxWord = Math.pow(2, 32);
  let i, j;
  let result = "";
  const words = [];
  const bytes = new TextEncoder().encode(ascii);
  const asciiBitLength = bytes.length * 8;
  const hash = (sha256Hex.h = sha256Hex.h || []);
  const k = (sha256Hex.k = sha256Hex.k || []);
  let primeCounter = k.length;
  const isComposite = {};
  for (let candidate = 2; primeCounter < 64; candidate++) {
    if (!isComposite[candidate]) {
      for (i = 0; i < 313; i += candidate) isComposite[i] = candidate;
      hash[primeCounter] = (Math.pow(candidate, 0.5) * maxWord) | 0;
      k[primeCounter++] = (Math.pow(candidate, 1 / 3) * maxWord) | 0;
    }
  }
  const padded = Array.from(bytes);
  padded.push(0x80);
  while ((padded.length % 64) - 56) padded.push(0);
  for (i = 0; i < padded.length; i++) {
    j = padded[i];
    words[i >> 2] |= j << (((3 - i) % 4) * 8);
  }
  words[words.length] = (asciiBitLength / maxWord) | 0;
  words[words.length] = asciiBitLength;
  const h = hash.slice(0, 8);
  for (j = 0; j < words.length; ) {
    const w = words.slice(j, (j += 16));
    const oldHash = h.slice(0);
    for (i = 0; i < 64; i++) {
      const w15 = w[i - 15], w2 = w[i - 2];
      const a = h[0], e = h[4];
      const temp1 =
        h[7] +
        (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
        ((e & h[5]) ^ (~e & h[6])) +
        k[i] +
        (w[i] =
          i < 16
            ? w[i]
            : (w[i - 16] +
                (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) +
                w[i - 7] +
                (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) |
              0);
      const temp2 =
        (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
        ((a & h[1]) ^ (a & h[2]) ^ (h[1] & h[2]));
      h.unshift((temp1 + temp2) | 0);
      h.pop();
      h[4] = (h[4] + temp1) | 0;
    }
    for (i = 0; i < 8; i++) h[i] = (h[i] + oldHash[i]) | 0;
  }
  for (i = 0; i < 8; i++) {
    for (j = 3; j + 1; j--) {
      const b = (h[i] >> (j * 8)) & 255;
      result += (b < 16 ? "0" : "") + b.toString(16);
    }
  }
  return result;
}

export const hashPassword = async (password = "", phoneKey = "") => {
  return sha256Hex(`ks_v3:${phoneKey}:${password}`);
};

// Mappers: DB row (snake_case) <-> UI object (camelCase)
export const mapUserFromDb = (r) => ({
  id: r.id,
  name: r.name,
  phone: r.phone,
  phoneKey: r.phone_key,
  passwordHash: r.password_hash,
  village: r.village,
  role: r.role,
  upiId: r.upi_id || "",
  avatar: r.avatar || "",
});

export const mapUserToDb = (u) => ({
  id: u.id,
  name: u.name || "",
  phone: u.phone || "",
  phone_key: u.phoneKey || "",
  password_hash: u.passwordHash || "",
  village: u.village || "Palamaner",
  role: u.role || "farmer",
  upi_id: u.upiId || "",
  avatar: u.avatar || "",
});

export const mapFarmerFromDb = (r) => ({
  id: r.id,
  name: r.name,
  phone: r.phone,
  village: r.village,
  acres: Number(r.acres) || 0,
  crops: Array.isArray(r.crops) ? r.crops : [],
  upiId: r.upi_id || "",
  status: r.status || "Verified",
  avatar: r.avatar || "",
  joinedAt: r.joined_at || "",
});

export const mapFarmerToDb = (f) => ({
  id: f.id,
  name: f.name || "",
  phone: f.phone || "",
  village: f.village || "Palamaner Rural",
  acres: Number(f.acres) || 0,
  crops: Array.isArray(f.crops) ? f.crops : [],
  upi_id: f.upiId || "",
  status: f.status || "Verified",
  avatar: f.avatar || "",
  joined_at: f.joinedAt || new Date().toISOString().slice(0, 10),
});

export const mapBuyerFromDb = (r) => ({
  id: r.id,
  company: r.company,
  category: r.category,
  categoryLabel: r.category_label,
  logoText: r.logo_text,
  brandColor: r.brand_color,
  badge: r.badge,
  verified: Boolean(r.verified),
  rating: Number(r.rating) || 4.8,
  dealsClosed: Number(r.deals_closed) || 0,
  targetCrop: r.target_crop,
  cropName: r.crop_name,
  requiredQtyQuintals: Number(r.required_qty_quintals) || 0,
  fulfilledQtyQuintals: Number(r.fulfilled_qty_quintals) || 0,
  offeredRatePerQtl: Number(r.offered_rate_per_qtl) || 0,
  mandiBenchmark: Number(r.mandi_benchmark) || 0,
  deliveryWindow: r.delivery_window,
  pickupType: r.pickup_type,
  paymentTerms: r.payment_terms,
  minQuality: r.min_quality,
  contactPerson: r.contact_person,
  phone: r.phone,
  location: r.location,
  distanceKm: Number(r.distance_km) || 0,
  urgency: r.urgency,
  quoteRef: r.quote_ref,
  avatar: r.avatar || "",
});

export const mapBuyerToDb = (b) => ({
  id: b.id,
  company: b.company || "",
  category: b.category || "veg_shop",
  category_label: b.categoryLabel || "Verified Buyer",
  logo_text: b.logoText || "BY",
  brand_color: b.brandColor || "bg-emerald-600 text-white",
  badge: b.badge || "Live Quotation",
  verified: Boolean(b.verified),
  rating: Number(b.rating) || 4.8,
  deals_closed: Number(b.dealsClosed) || 0,
  target_crop: b.targetCrop || "tomato",
  crop_name: b.cropName || "Tomato",
  required_qty_quintals: Number(b.requiredQtyQuintals) || 20,
  fulfilled_qty_quintals: Number(b.fulfilledQtyQuintals) || 0,
  offered_rate_per_qtl: Number(b.offeredRatePerQtl) || 2000,
  mandi_benchmark: Number(b.mandiBenchmark) || 1850,
  delivery_window: b.deliveryWindow || "Within 24 Hours",
  pickup_type: b.pickupType || "Direct Farm Pickup",
  payment_terms: b.paymentTerms || "Instant UPI on Weighment",
  min_quality: b.minQuality || "Fresh Grade-A produce",
  contact_person: b.contactPerson || "",
  phone: b.phone || "",
  location: b.location || "Palamaner",
  distance_km: Number(b.distanceKm) || 12,
  urgency: b.urgency || "Live Quotation",
  quote_ref: b.quoteRef || "",
  avatar: b.avatar || "",
});

export const mapReverseFromDb = (r) => ({
  id: r.id,
  lotCode: r.lot_code,
  farmerName: r.farmer_name,
  phone: r.phone,
  cropId: r.crop_id,
  cropName: r.crop_name,
  qtyQtl: Number(r.qty_qtl) || 0,
  grade: r.grade,
  expectedPrice: Number(r.expected_price) || 0,
  village: r.village,
  harvestDate: r.harvest_date,
  quotesCount: Number(r.quotes_count) || 0,
  status: r.status,
  cancelledBy: r.cancelled_by || undefined,
  cancelReason: r.cancel_reason || undefined,
});

export const mapReverseToDb = (l) => ({
  id: l.id,
  lot_code: l.lotCode || "",
  farmer_name: l.farmerName || "",
  phone: l.phone || "",
  crop_id: l.cropId || "tomato",
  crop_name: l.cropName || "Tomato",
  qty_qtl: Number(l.qtyQtl) || 10,
  grade: l.grade || "Grade A",
  expected_price: Number(l.expectedPrice) || 2000,
  village: l.village || "Palamaner Rural",
  harvest_date: l.harvestDate || "Ready Now",
  quotes_count: Number(l.quotesCount) || 0,
  status: l.status || "Open for Quotes",
  cancelled_by: l.cancelledBy || null,
  cancel_reason: l.cancelReason || null,
});

export const mapVehicleFromDb = (r) => ({
  id: r.id,
  ownerName: r.owner_name,
  phone: r.phone,
  vehicleType: r.vehicle_type,
  vehicleId: r.vehicle_id,
  vehiclePlate: r.vehicle_plate,
  capacityQtl: Number(r.capacity_qtl) || 13,
  baseFare: Number(r.base_fare) || 420,
  perKmRate: Number(r.per_km_rate) || 18,
  hub: r.hub,
  rating: Number(r.rating) || 4.9,
  trips: Number(r.trips) || 0,
  etaMins: Number(r.eta_mins) || 12,
  status: r.status,
  verified: Boolean(r.verified),
  avatar: r.avatar || "",
});

export const mapVehicleToDb = (v) => ({
  id: v.id,
  owner_name: v.ownerName || "",
  phone: v.phone || "",
  vehicle_type: v.vehicleType || "Tata Ace",
  vehicle_id: v.vehicleId || "tata_ace",
  vehicle_plate: v.vehiclePlate || "",
  capacity_qtl: Number(v.capacityQtl) || 13,
  base_fare: Number(v.baseFare) || 420,
  per_km_rate: Number(v.perKmRate) || 18,
  hub: v.hub || "Palamaner Bypass",
  rating: Number(v.rating) || 4.9,
  trips: Number(v.trips) || 0,
  eta_mins: Number(v.etaMins) || 12,
  status: v.status || "Available",
  verified: Boolean(v.verified),
  avatar: v.avatar || "",
});

export const mapDealFromDb = (r) => ({
  id: r.id,
  contractNo: r.contract_no,
  buyerId: r.buyer_id,
  buyerName: r.buyer_name,
  categoryLabel: r.category_label,
  farmerName: r.farmer_name,
  cropName: r.crop_name,
  qtyQtl: Number(r.qty_qtl) || 0,
  ratePerQtl: Number(r.rate_per_qtl) || 0,
  totalAmount: Number(r.total_amount) || 0,
  paymentTerms: r.payment_terms,
  status: r.status,
  cancelledBy: r.cancelled_by || undefined,
  cancelReason: r.cancel_reason || undefined,
  cancelledAt: r.cancelled_at || undefined,
  receivedAt: r.received_at || undefined,
  createdAt: r.created_at_label || r.created_at,
});

export const mapDealToDb = (d) => ({
  id: d.id,
  contract_no: d.contractNo || "",
  buyer_id: d.buyerId || null,
  buyer_name: d.buyerName || "",
  category_label: d.categoryLabel || "",
  farmer_name: d.farmerName || "",
  crop_name: d.cropName || "",
  qty_qtl: Number(d.qtyQtl) || 0,
  rate_per_qtl: Number(d.ratePerQtl) || 0,
  total_amount: Number(d.totalAmount) || 0,
  payment_terms: d.paymentTerms || "",
  status: d.status || "Confirmed",
  cancelled_by: d.cancelledBy || null,
  cancel_reason: d.cancelReason || null,
  cancelled_at: d.cancelledAt || null,
  received_at: d.receivedAt || null,
  created_at_label: d.createdAt || new Date().toLocaleString(),
});

export const mapBookingFromDb = (r) => ({
  id: r.id,
  bookingCode: r.booking_code,
  otp: r.otp,
  farmerName: r.farmer_name,
  cropName: r.crop_name,
  qtyQtl: Number(r.qty_qtl) || 0,
  vehicleType: r.vehicle_type,
  driverName: r.driver_name,
  driverPhone: r.driver_phone,
  plate: r.plate,
  destination: r.destination,
  pickupLocation: r.pickup_location || "",
  trackingProgress: Number(r.tracking_progress) || 0,
  distanceKm: Number(r.distance_km) || 0,
  fare: Number(r.fare) || 0,
  status: r.status,
  cancelledBy: r.cancelled_by || undefined,
  cancelReason: r.cancel_reason || undefined,
  cancelledAt: r.cancelled_at || undefined,
  receivedAt: r.received_at || undefined,
  createdAt: r.created_at_label || r.created_at,
});

export const mapBookingToDb = (b) => ({
  id: b.id,
  booking_code: b.bookingCode || "",
  otp: b.otp || "",
  farmer_name: b.farmerName || "",
  crop_name: b.cropName || "",
  qty_qtl: Number(b.qtyQtl) || 0,
  vehicle_type: b.vehicleType || "",
  driver_name: b.driverName || "",
  driver_phone: b.driverPhone || "",
  plate: b.plate || "",
  destination: b.destination || "",
  pickup_location: b.pickupLocation || "",
  tracking_progress: Number(b.trackingProgress) || 0,
  distance_km: Number(b.distanceKm) || 0,
  fare: Number(b.fare) || 0,
  status: b.status || "Driver Assigned",
  cancelled_by: b.cancelledBy || null,
  cancel_reason: b.cancelReason || null,
  cancelled_at: b.cancelledAt || null,
  received_at: b.receivedAt || null,
  created_at_label: b.createdAt || new Date().toLocaleString(),
});

export const mapQuoteFromDb = (r) => ({
  id: r.id,
  buyerId: r.buyer_id,
  buyerName: r.buyer_name,
  farmerName: r.farmer_name,
  cropName: r.crop_name,
  quotedRate: Number(r.quoted_rate) || 0,
  qtyQtl: Number(r.qty_qtl) || 0,
  status: r.status,
  cancelledBy: r.cancelled_by || undefined,
  cancelledAt: r.cancelled_at || undefined,
  createdAt: r.created_at_label || r.created_at,
});

export const mapQuoteToDb = (q) => ({
  id: q.id,
  buyer_id: q.buyerId || null,
  buyer_name: q.buyerName || "",
  farmer_name: q.farmerName || "",
  crop_name: q.cropName || "",
  quoted_rate: Number(q.quotedRate) || 0,
  qty_qtl: Number(q.qtyQtl) || 0,
  status: q.status || "Submitted",
  cancelled_by: q.cancelledBy || null,
  cancelled_at: q.cancelledAt || null,
  created_at_label: q.createdAt || new Date().toLocaleString(),
});

export const fetchAllFromSupabase = async () => {
  if (!isSupabaseConfigured || !supabase) return null;
  const [
    farmersRes,
    buyersRes,
    reverseRes,
    vehiclesRes,
    dealsRes,
    bookingsRes,
    quotesRes,
    usersRes,
  ] = await Promise.all([
    supabase.from("ks_farmers").select("*").order("created_at", { ascending: false }),
    supabase.from("ks_buyers").select("*").order("created_at", { ascending: false }),
    supabase.from("ks_reverse_listings").select("*").order("created_at", { ascending: false }),
    supabase.from("ks_vehicle_owners").select("*").order("created_at", { ascending: false }),
    supabase.from("ks_deals").select("*").order("created_at", { ascending: false }),
    supabase.from("ks_vehicle_bookings").select("*").order("created_at", { ascending: false }),
    supabase.from("ks_counter_quotes").select("*").order("created_at", { ascending: false }),
    supabase.from("ks_users").select("id,name,phone,phone_key,password_hash,village,role,upi_id,avatar").order("created_at", { ascending: false }),
  ]);

  const firstErr = [farmersRes, buyersRes, reverseRes, vehiclesRes, dealsRes, bookingsRes, quotesRes, usersRes].find((r) => r.error)?.error;
  if (firstErr) throw firstErr;

  return {
    farmers: (farmersRes.data || []).map(mapFarmerFromDb),
    buyers: (buyersRes.data || []).map(mapBuyerFromDb),
    reverseListings: (reverseRes.data || []).map(mapReverseFromDb),
    vehicleOwners: (vehiclesRes.data || []).map(mapVehicleFromDb),
    deals: (dealsRes.data || []).map(mapDealFromDb),
    vehicleBookings: (bookingsRes.data || []).map(mapBookingFromDb),
    counterQuotes: (quotesRes.data || []).map(mapQuoteFromDb),
    users: (usersRes.data || []).map(mapUserFromDb),
  };
};

export const COLLECTION_TABLE_MAP = {
  farmers: { table: "ks_farmers", toDb: mapFarmerToDb },
  buyers: { table: "ks_buyers", toDb: mapBuyerToDb },
  reverseListings: { table: "ks_reverse_listings", toDb: mapReverseToDb },
  vehicleOwners: { table: "ks_vehicle_owners", toDb: mapVehicleToDb },
  deals: { table: "ks_deals", toDb: mapDealToDb },
  vehicleBookings: { table: "ks_vehicle_bookings", toDb: mapBookingToDb },
  counterQuotes: { table: "ks_counter_quotes", toDb: mapQuoteToDb },
};
