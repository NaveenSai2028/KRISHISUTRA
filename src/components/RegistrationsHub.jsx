import React, { useState } from "react";
import {
  UserPlus,
  Users,
  Handshake,
  Truck,
  Building2,
  CheckCircle2,
  Phone,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import confetti from "canvas-confetti";
import { CROPS, VEHICLES, LOCATIONS } from "../data/mockData";
import { useAppData } from "../context/AppDataContext";
import { useLanguage } from "../context/LanguageContext";

const REG_TABS = [
  { id: "farmer", label: "Farmer", emoji: "👨‍🌾", icon: Users },
  { id: "reverse", label: "Reverse Marketing", emoji: "🌾", icon: Handshake },
  { id: "vehicle", label: "Rental Vehicle", emoji: "🚜", icon: Truck },
  { id: "buyer", label: "Buyer & Quote", emoji: "🏪", icon: Building2 },
];

export default function RegistrationsHub() {
  const { t, tr, trCrop } = useLanguage();
  const {
    farmers,
    buyers,
    reverseListings,
    vehicleOwners,
    registerFarmer,
    registerBuyer,
    registerReverseListing,
    registerVehicleOwner,
    cancelReverseListing,
    deleteItem,
  } = useAppData();

  const [tab, setTab] = useState("farmer");
  const [savedBanner, setSavedBanner] = useState("");

  // Farmer state
  const [fName, setFName] = useState("");
  const [fPhone, setFPhone] = useState("");
  const [fVillage, setFVillage] = useState("");
  const [fAcres, setFAcres] = useState("4");
  const [fUpi, setFUpi] = useState("");
  const [fCrops, setFCrops] = useState(["Tomato", "Vegetables"]);

  // Reverse Marketing state
  const [rName, setRName] = useState("");
  const [rPhone, setRPhone] = useState("");
  const [rVillage, setRVillage] = useState("");
  const [rCropId, setRCropId] = useState("tomato");
  const [rQty, setRQty] = useState("20");
  const [rPrice, setRPrice] = useState("2200");
  const [rGrade, setRGrade] = useState("Grade A");

  // Vehicle state
  const [vOwner, setVOwner] = useState("");
  const [vPhone, setVPhone] = useState("");
  const [vHub, setVHub] = useState("");
  const [vType, setVType] = useState("Tata Ace");
  const [vPlate, setVPlate] = useState("");
  const [vBase, setVBase] = useState("420");
  const [vPerKm, setVPerKm] = useState("18");

  // Buyer state
  const [bCompany, setBCompany] = useState("");
  const [bCategory, setBCategory] = useState("veg_shop");
  const [bContact, setBContact] = useState("");
  const [bPhone, setBPhone] = useState("");
  const [bLocation, setBLocation] = useState("");
  const [bCropId, setBCropId] = useState("tomato");
  const [bQty, setBQty] = useState("25");
  const [bRate, setBRate] = useState("2300");
  const [bTerms, setBTerms] = useState("Instant UPI on Delivery");

  const flashSaved = (msg) => {
    setSavedBanner(msg);
    confetti({ particleCount: 60, spread: 60, origin: { y: 0.65 } });
    setTimeout(() => setSavedBanner(""), 3500);
  };

  const toggleFarmerCrop = (cropName) => {
    setFCrops((prev) =>
      prev.includes(cropName) ? prev.filter((c) => c !== cropName) : [...prev, cropName]
    );
  };

  const submitFarmer = (e) => {
    e.preventDefault();
    registerFarmer({
      name: fName.trim(),
      phone: fPhone.trim(),
      village: fVillage.trim(),
      acres: Number(fAcres) || 2,
      crops: fCrops.length ? fCrops : ["Vegetables"],
      upiId: fUpi.trim() || `${fName.trim().toLowerCase().replace(/\s+/g, "")}@upi`,
    });
    setFName(""); setFPhone(""); setFVillage(""); setFUpi("");
    flashSaved("Farmer registered! Details are now live in Admin Console.");
  };

  const submitReverse = (e) => {
    e.preventDefault();
    const crop = CROPS.find((c) => c.id === rCropId) || CROPS[0];
    registerReverseListing({
      farmerName: rName.trim(),
      phone: rPhone.trim(),
      village: rVillage.trim(),
      cropId: crop.id,
      cropName: crop.name,
      qtyQtl: Number(rQty) || 10,
      grade: rGrade,
      expectedPrice: Number(rPrice) || crop.avgPrice,
      harvestDate: "Ready Now",
    });
    setRName(""); setRPhone(""); setRVillage("");
    flashSaved("Reverse Marketing lot published! Visible in Buyer Marketplace & Admin.");
  };

  const submitVehicle = (e) => {
    e.preventDefault();
    registerVehicleOwner({
      ownerName: vOwner.trim(),
      phone: vPhone.trim(),
      hub: vHub.trim(),
      vehicleType: vType,
      vehiclePlate: vPlate.trim().toUpperCase(),
      baseFare: Number(vBase) || 420,
      perKmRate: Number(vPerKm) || 18,
    });
    setVOwner(""); setVPhone(""); setVHub(""); setVPlate("");
    flashSaved(`${vType} registered! Available instantly in Vehicle Rentals & Admin.`);
  };

  const submitBuyer = (e) => {
    e.preventDefault();
    const crop = CROPS.find((c) => c.id === bCropId) || CROPS[0];
    registerBuyer({
      company: bCompany.trim(),
      category: bCategory,
      contactPerson: bContact.trim() || bCompany.trim(),
      phone: bPhone.trim(),
      location: bLocation.trim(),
      targetCrop: crop.id,
      cropName: `${crop.name} (${crop.variety})`,
      requiredQtyQuintals: Number(bQty) || 20,
      offeredRatePerQtl: Number(bRate) || crop.avgPrice + 200,
      paymentTerms: bTerms,
    });
    setBCompany(""); setBContact(""); setBPhone(""); setBLocation("");
    flashSaved("Buyer & Quotation registered! Live now in Reverse Buyer Marketplace & Admin.");
  };

  return (
    <div className="space-y-6 animate-fade-up">
      {/* HEADER */}
      <div className="ks-hero-mesh rounded-[28px] p-5 sm:p-8 text-white shadow-xl space-y-2">
        <div className="inline-flex items-center gap-2 bg-white/10 border border-white/15 px-3 py-1 rounded-full text-[11px] font-bold text-emerald-200 uppercase tracking-wider">
          <UserPlus className="w-3.5 h-3.5 text-amber-300" />
          <span>Unified Onboarding & Directory</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
          {t("regHeading")}
        </h2>
        <p className="text-xs sm:text-sm text-emerald-50/85 max-w-2xl">
          {t("regSub")}
        </p>
      </div>

      {/* TAB SWITCHER */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        {REG_TABS.map((tItem) => {
          const active = tab === tItem.id;
          const count =
            tItem.id === "farmer"
              ? farmers.length
              : tItem.id === "reverse"
              ? reverseListings.length
              : tItem.id === "vehicle"
              ? vehicleOwners.length
              : buyers.length;

          return (
            <button
              key={tItem.id}
              onClick={() => setTab(tItem.id)}
              className={`p-3.5 rounded-2xl border text-left transition flex items-center justify-between gap-2 ${
                active
                  ? "bg-slate-900 text-white border-slate-900 shadow-lg"
                  : "ks-card text-slate-800 border-slate-200 hover:border-emerald-300"
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="text-xl shrink-0">{tItem.emoji}</span>
                <span className="text-xs sm:text-sm font-black truncate">{tr(tItem.label)}</span>
              </div>
              <span className={`text-[10px] font-black px-2 py-0.5 rounded-full shrink-0 ${active ? "bg-emerald-400 text-slate-950" : "bg-slate-100 text-slate-600"}`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {savedBanner && (
        <div className="p-4 rounded-2xl bg-emerald-50 border-2 border-emerald-400 text-emerald-900 text-xs sm:text-sm font-black flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{savedBanner}</span>
        </div>
      )}

      {/* FORM + LIVE DETAILS GRID */}
      <datalist id="ks-reg-locations">
        {LOCATIONS.map((loc) => (
          <option key={loc} value={loc} />
        ))}
      </datalist>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT: REGISTRATION FORM */}
        <div className="lg:col-span-6 ks-card rounded-3xl p-5 sm:p-6">
          {tab === "farmer" && (
            <form onSubmit={submitFarmer} className="space-y-4">
              <h3 className="font-black text-slate-900 text-lg">👨‍🌾 Farmer Registration</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input required value={fName} onChange={(e) => setFName(e.target.value)} placeholder="Enter Name" className="px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500" />
                <input required value={fPhone} onChange={(e) => setFPhone(e.target.value)} placeholder="Enter Phone Number" className="px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500" />
                <input required list="ks-reg-locations" value={fVillage} onChange={(e) => setFVillage(e.target.value)} placeholder="Select or Enter Location" className="sm:col-span-2 px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500" />
                <input value={fUpi} onChange={(e) => setFUpi(e.target.value)} placeholder="UPI ID for Instant Payout" className="sm:col-span-2 px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500" />
              </div>
              <div>
                <div className="text-xs font-bold text-slate-600 mb-2">Select Produce Grown:</div>
                <div className="flex flex-wrap gap-1.5">
                  {CROPS.map((c) => {
                    const active = fCrops.includes(c.name);
                    return (
                      <button
                        type="button"
                        key={c.id}
                        onClick={() => toggleFarmerCrop(c.name)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                          active ? "bg-emerald-600 text-white border-emerald-600" : "bg-slate-50 text-slate-700 border-slate-200"
                        }`}
                      >
                        {c.emoji} {trCrop(c.id)}
                      </button>
                    );
                  })}
                </div>
              </div>
              <button type="submit" className="w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm shadow-md transition">
                Save Farmer Registration
              </button>
            </form>
          )}

          {tab === "reverse" && (
            <form onSubmit={submitReverse} className="space-y-4">
              <h3 className="font-black text-slate-900 text-lg">🌾 Reverse Marketing Lot Registration</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input required value={rName} onChange={(e) => setRName(e.target.value)} placeholder="Farmer / Coordinator Name *" className="px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold" />
                <input required value={rPhone} onChange={(e) => setRPhone(e.target.value)} placeholder="Mobile Number *" className="px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold" />
                <input required list="ks-reg-locations" value={rVillage} onChange={(e) => setRVillage(e.target.value)} placeholder="Select or Enter Pickup Location *" className="sm:col-span-2 px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold" />
                <select value={rCropId} onChange={(e) => setRCropId(e.target.value)} className="px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold">
                  {CROPS.map((c) => <option key={c.id} value={c.id}>{c.emoji} {c.name}</option>)}
                </select>
                <select value={rGrade} onChange={(e) => setRGrade(e.target.value)} className="px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold">
                  <option>Grade A</option>
                  <option>Grade B</option>
                  <option>Grade C</option>
                </select>
                <input type="number" required value={rQty} onChange={(e) => setRQty(e.target.value)} placeholder="Quantity (Quintals)" className="px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold" />
                <input type="number" required value={rPrice} onChange={(e) => setRPrice(e.target.value)} placeholder="Expected ₹ / Quintal" className="px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold" />
              </div>
              <button type="submit" className="w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm shadow-md transition">
                Register Reverse Marketing Lot
              </button>
            </form>
          )}

          {tab === "vehicle" && (
            <form onSubmit={submitVehicle} className="space-y-4">
              <h3 className="font-black text-slate-900 text-lg">🚜 Rental Vehicle Registration</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input required value={vOwner} onChange={(e) => setVOwner(e.target.value)} placeholder="Owner / Driver Name *" className="px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold" />
                <input required value={vPhone} onChange={(e) => setVPhone(e.target.value)} placeholder="Mobile Number *" className="px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold" />
                <select
                  value={vType}
                  onChange={(e) => {
                    const selected = VEHICLES.find((v) => v.name === e.target.value);
                    setVType(e.target.value);
                    if (selected) {
                      setVBase(String(selected.baseFare));
                      setVPerKm(String(selected.perKmRate));
                    }
                  }}
                  className="px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold"
                >
                  {VEHICLES.map((v) => (
                    <option key={v.id} value={v.name}>{v.emoji} {v.name} (up to {v.capacityQtl} Qtl)</option>
                  ))}
                </select>
                <input required value={vPlate} onChange={(e) => setVPlate(e.target.value)} placeholder="Vehicle No. (AP 39 XX 1234) *" className="px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold uppercase" />
                <input required list="ks-reg-locations" value={vHub} onChange={(e) => setVHub(e.target.value)} placeholder="Select or Enter Stand / Village Hub *" className="sm:col-span-2 px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold" />
                <input type="number" value={vBase} onChange={(e) => setVBase(e.target.value)} placeholder="Base Fare (₹)" className="px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold" />
                <input type="number" value={vPerKm} onChange={(e) => setVPerKm(e.target.value)} placeholder="Per km Rate (₹)" className="px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold" />
              </div>
              <button type="submit" className="w-full py-3 rounded-2xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-sm shadow-md transition">
                Register Rental Vehicle
              </button>
            </form>
          )}

          {tab === "buyer" && (
            <form onSubmit={submitBuyer} className="space-y-4">
              <h3 className="font-black text-slate-900 text-lg">🏪 Buyer & Price Quotation Registration</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input required value={bCompany} onChange={(e) => setBCompany(e.target.value)} placeholder="Shop / Hotel / Function / App *" className="sm:col-span-2 px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold" />
                <select value={bCategory} onChange={(e) => setBCategory(e.target.value)} className="px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold">
                  <option value="veg_shop">🥦 Vegetable Shop</option>
                  <option value="hotel">🏨 Hotel & Restaurant</option>
                  <option value="function">🎉 Functions & Catering</option>
                  <option value="quick_commerce">⚡ Blinkit / JioMart App</option>
                </select>
                <input required value={bContact} onChange={(e) => setBContact(e.target.value)} placeholder="Contact Person *" className="px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold" />
                <input required value={bPhone} onChange={(e) => setBPhone(e.target.value)} placeholder="Mobile Number *" className="px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold" />
                <input required list="ks-reg-locations" value={bLocation} onChange={(e) => setBLocation(e.target.value)} placeholder="Select or Enter Location / Area *" className="px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold" />
                <select value={bCropId} onChange={(e) => setBCropId(e.target.value)} className="px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold">
                  {CROPS.map((c) => <option key={c.id} value={c.id}>{c.emoji} {c.name}</option>)}
                </select>
                <input type="number" required value={bQty} onChange={(e) => setBQty(e.target.value)} placeholder="Required Qty (Qtl)" className="px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold" />
                <input type="number" required value={bRate} onChange={(e) => setBRate(e.target.value)} placeholder="Quoted Rate (₹/Qtl)" className="px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold" />
                <input value={bTerms} onChange={(e) => setBTerms(e.target.value)} placeholder="Payment Terms" className="px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold" />
              </div>
              <button type="submit" className="w-full py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-sm shadow-md transition">
                Register Buyer & Publish Quotation
              </button>
            </form>
          )}
        </div>

        {/* RIGHT: LIVE REGISTERED DETAILS */}
        <div className="lg:col-span-6 ks-card rounded-3xl p-5 sm:p-6 space-y-3 max-h-[540px] overflow-y-auto ks-scroll">
          <div className="flex items-center justify-between sticky top-0 bg-white/95 pb-2 border-b border-slate-100">
            <h3 className="font-black text-slate-900 text-base">
              Registered {REG_TABS.find((tItem) => tItem.id === tab)?.label} Details
            </h3>
            <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
              {t("liveSynced")}
            </span>
          </div>

          {tab === "farmer" &&
            farmers.map((f) => (
              <div key={f.id} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-black text-slate-900 text-sm flex items-center gap-1">
                    {f.name}
                    {f.status === "Verified" && <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                    {f.acres} Acres
                  </span>
                </div>
                <div className="text-slate-600 flex items-center gap-3 flex-wrap">
                  <span className="inline-flex items-center gap-1"><Phone className="w-3 h-3" />{f.phone}</span>
                  <span className="inline-flex items-center gap-1"><MapPin className="w-3 h-3" />{f.village}</span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="flex flex-wrap gap-1">
                    {(f.crops || []).map((c) => (
                      <span key={c} className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[10px] font-bold text-slate-700">
                        {trCrop(c)}
                      </span>
                    ))}
                  </div>
                  <button
                    onClick={() => deleteItem("farmers", f.id)}
                    className="text-[10px] font-black text-rose-600 hover:underline"
                  >
                    {t("cancelRemove")}
                  </button>
                </div>
              </div>
            ))}

          {tab === "reverse" &&
            reverseListings.map((r) => (
              <div key={r.id} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-black text-slate-900">{r.cropName} • {r.qtyQtl} Qtl ({r.grade})</span>
                  <span className="font-black text-emerald-700">₹{r.expectedPrice}/qtl</span>
                </div>
                <div className="text-slate-600">{r.farmerName} • {r.phone} • {r.village}</div>
                <div className="flex items-center justify-between pt-1">
                  <div className="text-[10px] font-mono text-slate-500">{r.lotCode} • {tr(r.status)}</div>
                  {r.status !== "Cancelled" ? (
                    <button
                      onClick={() => cancelReverseListing(r.id, "Seller", "Cancelled from Registrations")}
                      className="text-[10px] font-black text-rose-600 hover:underline"
                    >
                      {t("cancelLot")}
                    </button>
                  ) : (
                    <button
                      onClick={() => deleteItem("reverseListings", r.id)}
                      className="text-[10px] font-black text-slate-500 hover:underline"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
            ))}

          {tab === "vehicle" &&
            vehicleOwners.map((v) => (
              <div key={v.id} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-black text-slate-900 text-sm">{v.ownerName} • {v.vehicleType}</span>
                  <span className="font-mono text-[10px] font-bold bg-white border border-slate-200 px-2 py-0.5 rounded">{v.vehiclePlate}</span>
                </div>
                <div className="text-slate-600">{v.phone} • {v.hub}</div>
                <div className="flex items-center justify-between pt-1">
                  <div className="text-[11px] font-bold text-emerald-700">
                    Max {v.capacityQtl} Qtl • ₹{v.baseFare} base + ₹{v.perKmRate}/km
                  </div>
                  <button
                    onClick={() => deleteItem("vehicleOwners", v.id)}
                    className="text-[10px] font-black text-rose-600 hover:underline"
                  >
                    {t("cancelVehicle")}
                  </button>
                </div>
              </div>
            ))}

          {tab === "buyer" &&
            buyers.map((b) => (
              <div key={b.id} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-black text-slate-900 text-sm">{b.company}</span>
                  <span className="font-black text-indigo-700 shrink-0">₹{b.offeredRatePerQtl}/qtl</span>
                </div>
                <div className="text-slate-600">{tr(b.categoryLabel)} • {tr(b.cropName)}</div>
                <div className="flex items-center justify-between pt-1">
                  <div className="text-[11px] text-slate-500">{b.contactPerson} • {b.phone} • {b.location}</div>
                  <button
                    onClick={() => deleteItem("buyers", b.id)}
                    className="text-[10px] font-black text-rose-600 hover:underline shrink-0"
                  >
                    {t("cancelQuote")}
                  </button>
                </div>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}
