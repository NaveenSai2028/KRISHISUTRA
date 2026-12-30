import React from "react";
import {
  LayoutGrid,
  Sparkles,
  Handshake,
  Truck,
  UserPlus,
  ShieldCheck,
  Sprout,
  Mic,
  MapPin,
  ChevronLeft,
  ChevronRight,
  X,
  LogOut,
  Zap,
  Package,
  CheckCircle2,
  Receipt,
  CalendarClock,
} from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import { useAppData } from "../context/AppDataContext";

export const NAV_GROUPS = [
  {
    title: "Farmer & Market",
    items: [
      { id: "overview", labelKey: "tabOverview", fallback: "Farmer Hub", icon: LayoutGrid },
      { id: "sell_engine", labelKey: "tabSmartSelling", fallback: "Smart Selling AI", icon: Sparkles, badge: "AI" },
      { id: "buyer_market", labelKey: "tabBuyerMarket", fallback: "Reverse Buyer Market", icon: Handshake, badge: "Quotes" },
      { id: "agri_ride", labelKey: "tabAgriRide", fallback: "Vehicle Rentals", icon: Truck, badge: "4 Types" },
    ],
  },
  {
    title: "Records & Control",
    items: [
      { id: "registrations", labelKey: "tabRegistrations", fallback: "Registrations", icon: UserPlus },
      { id: "admin", labelKey: "tabAdmin", fallback: "Admin Console", icon: ShieldCheck, badge: "Admin" },
    ],
  },
];

export const VEHICLE_NAV_GROUPS = [
  {
    title: "Vehicle Operations",
    items: [
      { id: "veh_live", fallback: "Live Location", icon: MapPin, badge: "GPS" },
      { id: "veh_available", fallback: "Available Orders", icon: Package },
      { id: "veh_running", fallback: "Running Orders", icon: Truck },
      { id: "veh_completed", fallback: "Completed Orders", icon: CheckCircle2 },
      { id: "veh_transactions", fallback: "Transaction History", icon: Receipt },
    ],
  },
];

export const BUYER_NAV_GROUPS = [
  {
    title: "Buyer Workspace",
    items: [
      { id: "ord_daily", fallback: "Daily Bids & Needs", icon: CalendarClock, badge: "Set" },
      { id: "ord_live", fallback: "Live Location", icon: MapPin, badge: "Track" },
      { id: "ord_available", fallback: "Available Orders", icon: Package },
      { id: "ord_running", fallback: "Running Orders", icon: Handshake },
      { id: "ord_completed", fallback: "Completed Orders", icon: CheckCircle2 },
      { id: "ord_transactions", fallback: "Transaction History", icon: Receipt },
    ],
  },
];

export const REVERSE_NAV_GROUPS = [
  {
    title: "Reverse Market",
    items: [
      { id: "ord_live", fallback: "Live Location", icon: MapPin, badge: "Track" },
      { id: "ord_available", fallback: "Available Lots", icon: Package },
      { id: "ord_running", fallback: "Running Orders", icon: Handshake },
      { id: "ord_completed", fallback: "Completed Orders", icon: CheckCircle2 },
      { id: "ord_transactions", fallback: "Transaction History", icon: Receipt },
    ],
  },
];

export function getNavGroupsForRole(role) {
  if (role === "vehicle") return VEHICLE_NAV_GROUPS;
  if (role === "buyer") return BUYER_NAV_GROUPS;
  if (role === "reverse") return REVERSE_NAV_GROUPS;
  if (role === "admin") return NAV_GROUPS;
  return NAV_GROUPS.filter((g) => g.title !== "Records & Control");
}

export default function Sidebar({
  activeTab,
  setActiveTab,
  collapsed,
  setCollapsed,
  mobileOpen,
  setMobileOpen,
  onOpenVoiceModal,
  onOpenProfileModal,
}) {
  const { t, tr } = useLanguage();
  const { authUser, logoutUser } = useAppData();

  const visibleGroups = getNavGroupsForRole(authUser?.role);

  const handleSelect = (id) => {
    setActiveTab(id);
    setMobileOpen(false);
  };

  const initials = (authUser?.name || "SN")
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  const renderInner = (isMobile = false) => {
    const isMini = collapsed && !isMobile;

    return (
      <div className="flex flex-col h-full ks-glass-dark text-slate-200 select-none relative overflow-hidden">
        <div
          className="pointer-events-none absolute -top-20 -left-16 w-52 h-52 rounded-full blur-3xl opacity-25"
          style={{ background: "radial-gradient(circle, #10b981 0%, transparent 70%)" }}
        />

        {/* Brand */}
        <div className={`relative z-10 flex items-center ${isMini ? "justify-center px-2" : "justify-between px-4"} py-5 border-b border-white/10`}>
          <button
            onClick={() => handleSelect(visibleGroups[0]?.items[0]?.id || "overview")}
            className="flex items-center gap-3 text-left group focus:outline-none"
          >
            <div className="w-11 h-11 rounded-full bg-white overflow-hidden shadow-lg shadow-emerald-500/25 ring-2 ring-emerald-400/50 shrink-0 flex items-center justify-center">
              <img
                src="/krishisutra-logo.webp"
                alt="KrishiSutra Logo"
                className="w-full h-full object-cover scale-[1.78]"
              />
            </div>
            {!isMini && (
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-black text-white text-base tracking-tight truncate">
                    KrishiSutra
                  </span>
                  <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded-md bg-emerald-400/20 text-emerald-300 border border-emerald-400/30">
                    v3
                  </span>
                </div>
                <p className="text-[11px] text-emerald-200/70 truncate">{t("directMarketSuite")}</p>
              </div>
            )}
          </button>

          {isMobile ? (
            <button onClick={() => setMobileOpen(false)} className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/10">
              <X className="w-5 h-5" />
            </button>
          ) : (
            !isMini && (
              <button onClick={() => setCollapsed(true)} className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/10" title="Collapse sidebar">
                <ChevronLeft className="w-4 h-4" />
              </button>
            )
          )}
        </div>

        {isMini && (
          <div className="relative z-10 flex justify-center pt-3">
            <button onClick={() => setCollapsed(false)} className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/10" title="Expand sidebar">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Navigation Groups */}
        <nav className="relative z-10 flex-1 overflow-y-auto ks-scroll px-3 py-4 space-y-5">
          {visibleGroups.map((group) => (
            <div key={group.title}>
              {!isMini && (
                <div className="px-3 mb-2 text-[10px] font-bold uppercase tracking-[0.14em] text-emerald-200/45">
                  {group.title === "Farmer & Market"
                    ? t("groupFarmerMarket")
                    : group.title === "Records & Control"
                    ? t("groupRecordsControl")
                    : group.title}
                </div>
              )}
              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  const label = item.labelKey ? t(item.labelKey) || item.fallback : item.fallback;

                  return (
                    <button
                      key={item.id}
                      onClick={() => handleSelect(item.id)}
                      title={isMini ? label : undefined}
                      className={`group w-full flex items-center ${isMini ? "justify-center px-2" : "justify-between px-3"} py-2.5 rounded-2xl text-xs font-bold transition-all ${
                        isActive
                          ? "bg-gradient-to-r from-emerald-500/95 to-teal-500/90 text-slate-950 shadow-lg shadow-emerald-500/20"
                          : "text-slate-300 hover:text-white hover:bg-white/[0.06]"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Icon className={`w-4 h-4 shrink-0 ${isActive ? "text-slate-950 stroke-[2.5]" : "text-emerald-300/75 group-hover:text-emerald-300"}`} />
                        {!isMini && <span className="truncate">{label}</span>}
                      </div>
                      {!isMini && item.badge && (
                        <span className={`text-[9px] font-black uppercase px-1.5 py-0.5 rounded-md shrink-0 ${isActive ? "bg-slate-950/15 text-slate-950" : "bg-emerald-400/15 text-emerald-300"}`}>
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Bottom Actions */}
        <div className="relative z-10 p-3 border-t border-white/10 space-y-2.5">
          <button
            onClick={() => { onOpenVoiceModal(); setMobileOpen(false); }}
            className={`w-full flex items-center ${isMini ? "justify-center p-2.5" : "gap-2.5 px-3.5 py-2.5"} rounded-2xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/30 text-emerald-100 transition`}
          >
            <div className="w-7 h-7 rounded-xl bg-emerald-400 text-slate-950 flex items-center justify-center shrink-0">
              <Mic className="w-3.5 h-3.5 stroke-[2.5]" />
            </div>
            {!isMini && (
              <div className="text-left min-w-0">
                <div className="text-xs font-extrabold text-white truncate flex items-center gap-1">
                  <span>{t("voiceAssistant")}</span>
                  <Zap className="w-3 h-3 text-amber-300" />
                </div>
                <div className="text-[10px] text-emerald-200/70">TE • TA • KN • HI • EN</div>
              </div>
            )}
          </button>

          {/* Active User (Click to Edit Profile & Photo) & Logout */}
          <div className={`flex items-center ${isMini ? "flex-col gap-2" : "justify-between gap-2 px-1.5"} py-1`}>
            <button
              type="button"
              onClick={() => {
                onOpenProfileModal && onOpenProfileModal();
                setMobileOpen(false);
              }}
              title="Edit Profile & Upload Photo"
              className="flex items-center gap-2 min-w-0 text-left group hover:opacity-90 transition"
            >
              {authUser?.avatar ? (
                <img
                  src={authUser.avatar}
                  alt={authUser.name || "Profile"}
                  className="w-8 h-8 rounded-xl object-cover border border-emerald-400/50 shrink-0"
                />
              ) : (
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 flex items-center justify-center font-black text-xs shrink-0">
                  {initials}
                </div>
              )}
              {!isMini && (
                <div className="min-w-0">
                  <div className="text-xs font-bold text-white truncate group-hover:text-emerald-300 transition">
                    {authUser?.name || t("farmerProfile")}
                  </div>
                  <div className="text-[10px] text-emerald-300/80 uppercase font-bold flex items-center gap-1 truncate">
                    <MapPin className="w-2.5 h-2.5 shrink-0" />
                    <span className="truncate">{tr((authUser?.role || "farmer").charAt(0).toUpperCase() + (authUser?.role || "farmer").slice(1))} • Edit</span>
                  </div>
                </div>
              )}
            </button>
            <button
              onClick={logoutUser}
              title="Switch Role / Logout"
              className="p-2 rounded-xl text-slate-400 hover:text-rose-300 hover:bg-rose-500/10 transition shrink-0"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      <aside className={`hidden lg:block shrink-0 h-screen sticky top-0 transition-all duration-300 ease-out z-30 ${collapsed ? "w-[76px]" : "w-[264px]"}`}>
        {renderInner(false)}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <aside className="relative w-[272px] max-w-[85vw] h-full shadow-2xl z-10">
            {renderInner(true)}
          </aside>
        </div>
      )}
    </>
  );
}
