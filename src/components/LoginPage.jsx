import React, { useState } from "react";
import {
  Sprout,
  Phone,
  Lock,
  ArrowRight,
  UserPlus,
  LogIn,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  MapPin,
  Truck,
  Handshake,
  RefreshCcw,
  Eye,
  EyeOff,
} from "lucide-react";
import { useAppData } from "../context/AppDataContext";
import { useLanguage } from "../context/LanguageContext";
import { CROPS, LOCATIONS } from "../data/mockData";

const ROLES = [
  { id: "farmer", label: "Farmer", emoji: "👨‍🌾", desc: "Sell & get best rates", color: "from-emerald-500 to-teal-500" },
  { id: "buyer", label: "Buyer", emoji: "🏪", desc: "Shop, Hotel, Blinkit", color: "from-indigo-500 to-sky-500" },
  { id: "vehicle", label: "Vehicle", emoji: "🚜", desc: "Rent Tata Ace–Eicher", color: "from-amber-400 to-orange-500" },
  { id: "reverse", label: "Reverse Mkt", emoji: "🤝", desc: "Direct lot quotes", color: "from-pink-500 to-rose-500" },
  { id: "admin", label: "Admin", emoji: "🛡️", desc: "Manage all records", color: "from-slate-700 to-slate-900" },
];

const ROLE_PERKS = {
  farmer: "You'll see: 11 live crop rates, Smart Selling AI, Direct Buyer Quotes & all available Rental Vehicles.",
  buyer: "You'll see: Live farmer produce lots, Counter-bids & Quotation management for Shops, Hotels, Functions & Apps.",
  vehicle: "Your vehicle (Tata Ace / Bolero / Tractor / Eicher) will appear immediately to Farmers inside Vehicle Rentals.",
  reverse: "Your harvest lot will go live immediately so Buyers can send direct price quotations.",
  admin: "Full access to Registrations, Admin Console, all users & 5% Profit Transaction Ledger.",
};

export default function LoginPage() {
  const {
    farmers,
    buyers,
    vehicleOwners,
    dbStatus,
    loginUser,
    registerAccount,
    authenticateAccount,
    registerFarmer,
    registerBuyer,
    registerVehicleOwner,
    registerReverseListing,
  } = useAppData();
  const { lang, setLang, tr, trCrop } = useLanguage();

  const [mode, setMode] = useState("login"); // "login" | "register"
  const [role, setRole] = useState("farmer");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState("");
  const [village, setVillage] = useState("");
  const [extraField, setExtraField] = useState(""); // plate / qty
  const [vehicleType, setVehicleType] = useState("Tata Ace");
  const [buyerCat, setBuyerCat] = useState("veg_shop");
  const [error, setError] = useState("");

  const handleQuickDemo = (demoRole) => {
    const demoMap = {
      farmer: { name: "Sivaiah Naidu", role: "farmer", phone: "+91 94402 10821", village: "Palamaner, AP" },
      buyer: { name: "Blinkit Fresh Hub", role: "buyer", phone: "+91 98490 21401", village: "Palamaner Hub" },
      vehicle: { name: "Venkatesh Naidu", role: "vehicle", phone: "+91 94409 12384", village: "Palamaner Bypass" },
      reverse: { name: "Lakshmi Narayana", role: "reverse", phone: "+91 98480 44192", village: "Baireddipalle" },
      admin: { name: "KrishiSutra Admin", role: "admin", phone: "admin@krishisutra.in", village: "HQ Control" },
    };
    loginUser(demoMap[demoRole]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (mode === "login") {
      if (!phone.trim()) {
        setError("Please enter your phone number or ID.");
        return;
      }
      if (!password.trim()) {
        setError("Please enter your password.");
        return;
      }
      const trimmed = phone.trim();
      const authResult = await authenticateAccount(trimmed, password);
      if (authResult.ok) {
        loginUser(authResult.user);
        return;
      }
      if (!authResult.notFound) {
        setError(authResult.error);
        return;
      }
      // Fallback for pre-seeded demo phone numbers or Admin ID
      const existingFarmer = farmers.find((f) => f.phone === trimmed);
      const existingBuyer = buyers.find((b) => b.phone === trimmed);
      const existingVehicle = vehicleOwners.find((v) => v.phone === trimmed);
      const matched = existingFarmer || existingBuyer || existingVehicle;
      if (matched || role === "admin") {
        loginUser({
          name:
            role === "admin"
              ? "KrishiSutra Admin"
              : matched?.name ||
                matched?.contactPerson ||
                matched?.ownerName ||
                `${ROLES.find((r) => r.id === role)?.label} User`,
          role,
          phone: trimmed,
          village:
            matched?.village ||
            matched?.location ||
            matched?.hub ||
            "Palamaner, Chittoor",
          upiId: matched?.upiId || "",
          avatar: matched?.avatar || "",
        });
        return;
      }
      setError("Account not found. Please switch to 'Register New' or use a 1-Tap Demo button.");
      return;
    }

    // Register mode
    if (!name.trim() || !phone.trim()) {
      setError("Please enter your name and phone number.");
      return;
    }
    if (password.length < 4) {
      setError("Please set a password with at least 4 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    const accountRecord = await registerAccount({
      name: name.trim(),
      phone: phone.trim(),
      password,
      village: village.trim() || "Palamaner, Chittoor",
      role,
      upiId: `${name.trim().toLowerCase().replace(/\s+/g, "")}@upi`,
    });

    if (accountRecord && accountRecord.synced === false) {
      setError(`Could not save account to cloud DB: ${accountRecord.syncError}. Please check your internet and try again.`);
      return;
    }

    if (role === "farmer") {
      registerFarmer({
        name: name.trim(),
        phone: phone.trim(),
        village: village.trim() || "Palamaner Rural",
        crops: ["Rice", "Tomato", "Vegetables"],
        upiId: accountRecord.upiId,
      });
    } else if (role === "buyer") {
      registerBuyer({
        company: name.trim(),
        contactPerson: name.trim(),
        phone: phone.trim(),
        location: village.trim() || "Palamaner Market Area",
        category: buyerCat,
        targetCrop: "tomato",
        cropName: "Tomato (Fresh Grade-A)",
        requiredQtyQuintals: 25,
        offeredRatePerQtl: 2250,
      });
    } else if (role === "vehicle") {
      registerVehicleOwner({
        ownerName: name.trim(),
        phone: phone.trim(),
        hub: village.trim() || "Palamaner Bypass",
        vehicleType,
        vehiclePlate: extraField.trim().toUpperCase() || "AP 39 KS 2026",
      });
    } else if (role === "reverse") {
      registerReverseListing({
        farmerName: name.trim(),
        phone: phone.trim(),
        village: village.trim() || "Palamaner Rural",
        cropId: "tomato",
        cropName: "Tomato",
        qtyQtl: Number(extraField) || 20,
        grade: "Grade A",
        expectedPrice: 2250,
        harvestDate: "Ready Now",
      });
    }

    loginUser(accountRecord);
    return;
  };

  return (
    <div className="min-h-screen w-full ks-hero-mesh flex items-center justify-center p-0 sm:p-6 lg:p-10 relative overflow-x-hidden">
      {/* Decorative soft radial orbs */}
      <div className="pointer-events-none fixed -top-24 -left-24 w-72 h-72 rounded-full bg-emerald-400/20 blur-3xl" />
      <div className="pointer-events-none fixed -bottom-24 -right-16 w-80 h-80 rounded-full bg-amber-300/15 blur-3xl" />

      <div className="w-full max-w-5xl min-h-screen sm:min-h-0 grid grid-cols-1 lg:grid-cols-12 sm:rounded-[34px] overflow-hidden shadow-2xl shadow-emerald-950/50 border border-white/15 bg-white/95 backdrop-blur-xl">
        {/* TOP MOBILE / LEFT DESKTOP BRAND SHOWCASE */}
        <div className="lg:col-span-5 bg-gradient-to-br from-[#062118] via-[#0b3a2b] to-[#0f513c] text-white p-5 sm:p-8 flex flex-col justify-between relative overflow-hidden">
          <div className="space-y-3 relative z-10">
            {/* Top Brand Row + Language Pill */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-12 h-12 rounded-full bg-white overflow-hidden shadow-lg shadow-emerald-400/30 ring-2 ring-amber-300/60 shrink-0 flex items-center justify-center">
                  <img
                    src="/krishisutra-logo.webp"
                    alt="KrishiSutra Logo"
                    className="w-full h-full object-cover scale-[1.78]"
                  />
                </div>
                <div>
                  <div className="font-black text-xl tracking-tight leading-none">
                    KrishiSutra
                  </div>
                  <div className="text-[11px] text-emerald-200/80 font-medium mt-0.5">
                    Farm → Direct Market
                  </div>
                </div>
              </div>

              <select
                value={lang}
                onChange={(e) => setLang(e.target.value)}
                aria-label="Language"
                className="bg-white/10 border border-white/20 text-white text-xs font-bold rounded-xl px-2.5 py-1.5 focus:outline-none cursor-pointer"
              >
                <option value="en" className="text-slate-900">English</option>
                <option value="te" className="text-slate-900">తెలుగు</option>
                <option value="ta" className="text-slate-900">தமிழ்</option>
                <option value="kn" className="text-slate-900">ಕನ್ನಡ</option>
                <option value="hi" className="text-slate-900">हिंदी</option>
              </select>
            </div>

            <div className="space-y-2 pt-2">
              <div className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider bg-emerald-400/20 text-emerald-200 border border-emerald-300/30 px-2.5 py-1 rounded-full">
                <Sparkles className="w-3 h-3" />
                <span>Direct Quotations • Zero Middlemen</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight">
                Best Price for Every <span className="text-emerald-300">Harvest</span>
              </h1>
              <p className="text-xs sm:text-sm text-emerald-50/80 leading-relaxed">
                Sell fresh produce directly to Vegetable Shops, Hotels, Wedding Functions, Blinkit & JioMart — with instant Tractor, Bolero, Eicher & Tata Ace rentals.
              </p>
            </div>

            {/* Produce Grid — Rice, Wheat, Corn first, all 11 visible on mobile */}
            <div className="grid grid-cols-4 gap-1.5 py-0.5">
              {CROPS.map((c) => (
                <div
                  key={c.id}
                  className="flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 bg-white/10 border border-white/15 px-1.5 py-1.5 rounded-xl text-[10px] sm:text-[11px] font-bold text-center"
                >
                  <span className="text-sm sm:text-base leading-none">{c.emoji}</span>
                  <span className="truncate max-w-full">{trCrop(c.id)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Desktop Feature Checklist */}
          <div className="hidden lg:block space-y-2.5 pt-6 relative z-10 text-xs text-emerald-50/90 border-t border-white/10 mt-6">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
              <span>AI Smart Selling profit comparison across mandis</span>
            </div>
            <div className="flex items-center gap-2">
              <Handshake className="w-4 h-4 text-amber-300 shrink-0" />
              <span>Live quotes from Blinkit, JioMart, Hotels & Events</span>
            </div>
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-sky-300 shrink-0" />
              <span>Auto-recommended Tata Ace, Bolero, Tractor & Eicher</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-300 shrink-0" />
              <span>Full Admin & Registration hub with live records</span>
            </div>
          </div>
        </div>

        {/* BOTTOM MOBILE / RIGHT DESKTOP AUTH CARD */}
        <div className="lg:col-span-7 bg-white p-5 sm:p-8 lg:p-10 flex flex-col justify-between rounded-t-[28px] sm:rounded-none -mt-5 sm:mt-0 relative z-20 shadow-[0_-10px_30px_rgba(0,0,0,0.12)] sm:shadow-none">
          <div className="space-y-5">
            {/* Sign In / Register Switcher */}
            <div className="grid grid-cols-2 p-1.5 rounded-2xl bg-slate-100 border border-slate-200/80">
              <button
                type="button"
                onClick={() => { setMode("login"); setError(""); }}
                className={`py-2.5 rounded-xl text-xs sm:text-sm font-black transition flex items-center justify-center gap-1.5 ${
                  mode === "login"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <LogIn className="w-4 h-4" />
                <span>Sign In</span>
              </button>
              <button
                type="button"
                onClick={() => { setMode("register"); setError(""); }}
                className={`py-2.5 rounded-xl text-xs sm:text-sm font-black transition flex items-center justify-center gap-1.5 ${
                  mode === "register"
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <UserPlus className="w-4 h-4" />
                <span>Register New</span>
              </button>
            </div>

            {/* Role Selector Grid (Touch-friendly mobile tiles) */}
            <div>
              <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-2">
                Select Your Role
              </label>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                {ROLES.map((r) => {
                  const active = role === r.id;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setRole(r.id)}
                      className={`p-2.5 rounded-2xl border text-center transition active:scale-95 flex flex-col items-center justify-center gap-1 ${
                        active
                          ? "bg-emerald-50 border-emerald-500 ring-2 ring-emerald-500/20 shadow-sm"
                          : "bg-slate-50 border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <span className="text-xl leading-none">{r.emoji}</span>
                      <span className={`text-[11px] font-black leading-tight ${active ? "text-emerald-900" : "text-slate-700"}`}>
                        {tr(r.label)}
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="mt-2 px-3 py-2 rounded-xl bg-emerald-50/80 border border-emerald-200/80 text-[11px] font-semibold text-emerald-900">
                {ROLE_PERKS[role]}
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-3.5">
              {mode === "register" && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {role === "buyer" ? "Shop / Hotel / Function / App Name" : "Full Name"}
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter Name"
                    className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {role === "admin" && mode === "login" ? "Admin Email / ID" : "Mobile Number"}
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder={role === "admin" && mode === "login" ? "admin@krishisutra.in" : "Enter Phone Number"}
                    className="w-full pl-10 pr-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition"
                  />
                </div>
              </div>

              {mode === "login" ? (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    PIN / Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full pl-10 pr-10 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      className="p-1 text-slate-400 hover:text-slate-700 absolute right-3 top-1/2 -translate-y-1/2"
                      aria-label="Toggle password visibility"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className={role === "farmer" || role === "admin" ? "sm:col-span-2" : ""}>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Village / Location
                    </label>
                    <div className="relative">
                      <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <select
                        value={LOCATIONS.includes(village) ? village : village ? "__other__" : ""}
                        onChange={(e) => {
                          if (e.target.value === "__other__") {
                            setVillage("");
                          } else {
                            setVillage(e.target.value);
                          }
                        }}
                        className="w-full pl-9 pr-3 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white cursor-pointer"
                      >
                        <option value="">Select Location</option>
                        {LOCATIONS.map((loc) => (
                          <option key={loc} value={loc}>{loc}</option>
                        ))}
                        <option value="__other__">Other (Type Custom Location)</option>
                      </select>
                    </div>
                    {!LOCATIONS.includes(village) && (
                      <input
                        type="text"
                        value={village}
                        onChange={(e) => setVillage(e.target.value)}
                        placeholder="Or type custom village / city name"
                        className="mt-2 w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                      />
                    )}
                  </div>

                  {role === "vehicle" ? (
                    <>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Vehicle Type
                        </label>
                        <select
                          value={vehicleType}
                          onChange={(e) => setVehicleType(e.target.value)}
                          className="w-full px-3 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        >
                          <option value="Tata Ace">Tata Ace (up to 13 Qtl)</option>
                          <option value="Bolero">Bolero (up to 25 Qtl)</option>
                          <option value="Tractor">Tractor (up to 45 Qtl)</option>
                          <option value="Eicher">Eicher (up to 90 Qtl)</option>
                        </select>
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Vehicle Plate Number
                        </label>
                        <input
                          type="text"
                          value={extraField}
                          onChange={(e) => setExtraField(e.target.value)}
                          placeholder="e.g., AP 39 TK 2214"
                          className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-semibold uppercase focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                      </div>
                    </>
                  ) : role === "buyer" ? (
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Buyer Category
                      </label>
                      <select
                        value={buyerCat}
                        onChange={(e) => setBuyerCat(e.target.value)}
                        className="w-full px-3 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      >
                        <option value="veg_shop">Vegetable Shop</option>
                        <option value="hotel">Hotel & Restaurant</option>
                        <option value="function">Function / Catering</option>
                        <option value="quick_commerce">Blinkit / JioMart App</option>
                        <option value="other">Bulk Trader / Others</option>
                      </select>
                    </div>
                  ) : role === "reverse" ? (
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Lot Qty (Quintals)
                      </label>
                      <input
                        type="number"
                        value={extraField}
                        onChange={(e) => setExtraField(e.target.value)}
                        placeholder="e.g., 20"
                        className="w-full px-3 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                  ) : null}

                  {/* Password Setup during Registration */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Set Password
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Min 4 characters"
                        className="w-full pl-9 pr-9 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((s) => !s)}
                        className="p-1 text-slate-400 hover:text-slate-700 absolute right-2.5 top-1/2 -translate-y-1/2"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Confirm Password
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type={showPassword ? "text" : "password"}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter password"
                        className="w-full pl-9 pr-3 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
                      />
                    </div>
                  </div>
                </div>
              )}

              {error && (
                <div className="text-xs font-bold text-rose-700 bg-rose-50 border border-rose-200 px-3 py-2 rounded-xl">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-black text-sm shadow-lg shadow-emerald-600/25 flex items-center justify-center gap-2 transition active:scale-[0.98]"
              >
                <span>{mode === "login" ? `Enter as ${ROLES.find((r) => r.id === role)?.label}` : "Complete Registration & Enter"}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* 1-Tap Instant Demo Login Pills */}
            <div className="pt-4 border-t border-slate-100 space-y-2.5">
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <span className="flex items-center gap-1">
                  <RefreshCcw className="w-3 h-3 text-emerald-600" />
                  1-Tap Instant Demo Login
                </span>
                <span className="text-emerald-600">No password</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <button
                  type="button"
                  onClick={() => handleQuickDemo("farmer")}
                  className="px-3 py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-900 text-xs font-black transition active:scale-95"
                >
                  👨‍🌾 Farmer Demo
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickDemo("buyer")}
                  className="px-3 py-2.5 rounded-xl bg-yellow-50 hover:bg-yellow-100 border border-yellow-300 text-amber-950 text-xs font-black transition active:scale-95"
                >
                  ⚡ Blinkit Buyer
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickDemo("vehicle")}
                  className="px-3 py-2.5 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-900 text-xs font-black transition active:scale-95"
                >
                  🚜 Vehicle Owner
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickDemo("admin")}
                  className="px-3 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-black transition active:scale-95"
                >
                  🛡️ Admin View
                </button>
              </div>

              {/* 5 Sample Buyer Accounts (Functions, Hotels, Veg Shop, Blinkit/JioMart, Bulk Trader) */}
              {role === "buyer" && (
                <div className="pt-2 space-y-1.5">
                  <div className="text-[10px] font-black uppercase tracking-wider text-amber-800">
                    5 Sample Buyer Logins (Instant Demo)
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-1.5">
                    {[
                      {
                        label: "⚡ Blinkit / JioMart",
                        name: "Blinkit Fresh Darkstore Hub",
                        phone: "+91 98490 21401",
                        village: "Palamaner Hub",
                        style: "bg-yellow-50 border-yellow-300 text-amber-950",
                      },
                      {
                        label: "🏨 Hotel Owner",
                        name: "Grand Regency Hotel & Kitchens",
                        phone: "+91 98491 77230",
                        village: "NH-69 Plaza, Chittoor",
                        style: "bg-indigo-50 border-indigo-200 text-indigo-900",
                      },
                      {
                        label: "🎉 Function / Event",
                        name: "SV Kalyana Mandapam & Events",
                        phone: "+91 97044 88129",
                        village: "Palamaner Bypass",
                        style: "bg-pink-50 border-pink-200 text-pink-900",
                      },
                      {
                        label: "🥦 Veg Shopkeeper",
                        name: "Sri Lakshmi Fresh Vegetable Mart",
                        phone: "+91 98482 11904",
                        village: "Gandhi Road, Palamaner",
                        style: "bg-emerald-50 border-emerald-200 text-emerald-900",
                      },
                      {
                        label: "📦 Bulk Trader",
                        name: "Chittoor Bulk Agri Traders",
                        phone: "+91 94401 66712",
                        village: "Chittoor Market Yard",
                        style: "bg-slate-100 border-slate-300 text-slate-900",
                      },
                    ].map((sb) => (
                      <button
                        key={sb.phone}
                        type="button"
                        onClick={() =>
                          loginUser({
                            name: sb.name,
                            role: "buyer",
                            phone: sb.phone,
                            village: sb.village,
                          })
                        }
                        className={`px-2 py-2 rounded-xl border text-[10px] font-black transition active:scale-95 hover:shadow-sm ${sb.style}`}
                      >
                        {sb.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <p className="text-[11px] text-slate-400 text-center pt-5 flex items-center justify-center gap-2 flex-wrap">
            <span>Mobile-friendly • Telugu, Tamil, Kannada, Hindi & English AI</span>
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                dbStatus === "synced"
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                  : dbStatus === "connecting"
                  ? "bg-amber-50 text-amber-700 border border-amber-200"
                  : "bg-rose-50 text-rose-700 border border-rose-200"
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  dbStatus === "synced"
                    ? "bg-emerald-500"
                    : dbStatus === "connecting"
                    ? "bg-amber-500 animate-pulse"
                    : "bg-rose-500"
                }`}
              />
              {dbStatus === "synced"
                ? "Cloud DB Live"
                : dbStatus === "connecting"
                ? "Connecting DB…"
                : "DB Offline"}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
