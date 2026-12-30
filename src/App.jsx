import React, { useState, useEffect } from "react";
import { LanguageProvider } from "./context/LanguageContext";
import { AppDataProvider, useAppData } from "./context/AppDataContext";
import LoginPage from "./components/LoginPage";
import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";
import OverviewHub from "./components/OverviewHub";
import SmartSellingEngine from "./components/SmartSellingEngine";
import BuyerMarketplace from "./components/BuyerMarketplace";
import AgriRideLogistics from "./components/AgriRideLogistics";
import RegistrationsHub from "./components/RegistrationsHub";
import AdminHub from "./components/AdminHub";
import VehicleOwnerHub from "./components/VehicleOwnerHub";
import BuyerReverseHub from "./components/BuyerReverseHub";
import VoiceAssistantModal from "./components/VoiceAssistantModal";
import ProfileModal from "./components/ProfileModal";
import SplashScreen from "./components/SplashScreen";
import {
  LayoutGrid,
  Sparkles,
  Handshake,
  Truck,
  UserPlus,
  ShieldCheck,
  MapPin,
  Package,
  CheckCircle2,
  Receipt,
  CalendarClock,
} from "lucide-react";

const MOBILE_TABS = [
  { id: "overview", label: "Home", icon: LayoutGrid },
  { id: "sell_engine", label: "Sell AI", icon: Sparkles },
  { id: "buyer_market", label: "Buyers", icon: Handshake },
  { id: "agri_ride", label: "Vehicles", icon: Truck },
  { id: "registrations", label: "Register", icon: UserPlus },
  { id: "admin", label: "Admin", icon: ShieldCheck },
];

const VEHICLE_MOBILE_TABS = [
  { id: "veh_live", label: "Live", icon: MapPin },
  { id: "veh_available", label: "Available", icon: Package },
  { id: "veh_running", label: "Running", icon: Truck },
  { id: "veh_completed", label: "Done", icon: CheckCircle2 },
  { id: "veh_transactions", label: "Txns", icon: Receipt },
];

const BUYER_MOBILE_TABS = [
  { id: "ord_daily", label: "Daily", icon: CalendarClock },
  { id: "ord_live", label: "Live", icon: MapPin },
  { id: "ord_available", label: "Orders", icon: Package },
  { id: "ord_running", label: "Running", icon: Handshake },
  { id: "ord_completed", label: "Done", icon: CheckCircle2 },
  { id: "ord_transactions", label: "Txns", icon: Receipt },
];

const ORDER_MOBILE_TABS = [
  { id: "ord_live", label: "Live", icon: MapPin },
  { id: "ord_available", label: "Available", icon: Package },
  { id: "ord_running", label: "Running", icon: Handshake },
  { id: "ord_completed", label: "Done", icon: CheckCircle2 },
  { id: "ord_transactions", label: "Txns", icon: Receipt },
];

function MainApp() {
  const { authUser } = useAppData();
  const [activeTab, setActiveTab] = useState("overview");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isVoiceOpen, setIsVoiceOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [selectedMandiForFlow, setSelectedMandiForFlow] = useState(null);

  // Land each role directly on its clean workspace
  useEffect(() => {
    if (authUser?.role === "admin") {
      setActiveTab("admin");
    } else if (authUser?.role === "vehicle") {
      setActiveTab("veh_live");
    } else if (authUser?.role === "buyer") {
      setActiveTab("ord_daily");
    } else if (authUser?.role === "reverse") {
      setActiveTab("ord_live");
    } else {
      setActiveTab("overview");
    }
  }, [authUser?.role, authUser?.phone]);

  // Reset scroll to top on view or auth switch
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [activeTab, authUser]);

  if (!authUser) {
    return <LoginPage />;
  }

  const role = authUser?.role || "farmer";
  const isAdmin = role === "admin";
  const isVehicle = role === "vehicle";
  const isBuyer = role === "buyer";
  const isReverse = role === "reverse";

  const visibleMobileTabs = isVehicle
    ? VEHICLE_MOBILE_TABS
    : isBuyer
    ? BUYER_MOBILE_TABS
    : isReverse
    ? ORDER_MOBILE_TABS
    : isAdmin
    ? MOBILE_TABS
    : MOBILE_TABS.filter((tab) => tab.id !== "registrations" && tab.id !== "admin");

  const handleNavigate = (tabId) => {
    if (isVehicle && !tabId.startsWith("veh_")) {
      setActiveTab("veh_live");
      return;
    }
    if (isBuyer && !tabId.startsWith("ord_")) {
      setActiveTab("ord_daily");
      return;
    }
    if (isReverse && !tabId.startsWith("ord_")) {
      setActiveTab("ord_live");
      return;
    }
    if (!isAdmin && (tabId === "admin" || tabId === "registrations")) {
      setActiveTab("overview");
      return;
    }
    setActiveTab(tabId);
  };

  const handleSelectMandiForTransport = (mandi) => {
    setSelectedMandiForFlow(mandi);
    setActiveTab("agri_ride");
  };

  const handleVoiceActionTrigger = (actionType) => {
    if (isVehicle) {
      setActiveTab("veh_live");
      return;
    }
    if (isBuyer || isReverse) {
      setActiveTab("ord_available");
      return;
    }
    const allowed = isAdmin
      ? ["overview", "sell_engine", "buyer_market", "agri_ride", "registrations", "admin"]
      : ["overview", "sell_engine", "buyer_market", "agri_ride"];
    if (allowed.includes(actionType)) {
      setActiveTab(actionType);
    } else {
      setActiveTab("overview");
    }
  };

  return (
    <div className="min-h-screen w-full flex text-slate-900 selection:bg-emerald-200 selection:text-emerald-950">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={handleNavigate}
        collapsed={sidebarCollapsed}
        setCollapsed={setSidebarCollapsed}
        mobileOpen={mobileMenuOpen}
        setMobileOpen={setMobileMenuOpen}
        onOpenVoiceModal={() => setIsVoiceOpen(true)}
        onOpenProfileModal={() => setIsProfileOpen(true)}
      />

      <div className="flex-1 min-w-0 flex flex-col min-h-screen pb-16 lg:pb-0">
        <Navbar
          activeTab={activeTab}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenVoiceModal={() => setIsVoiceOpen(true)}
          onOpenProfileModal={() => setIsProfileOpen(true)}
        />

        <main className="flex-1 w-full max-w-[1400px] mx-auto p-3.5 sm:p-6 lg:p-8">
          {isVehicle ? (
            <VehicleOwnerHub activeSection={activeTab} onNavigate={handleNavigate} />
          ) : isBuyer || isReverse ? (
            <BuyerReverseHub role={role} activeSection={activeTab} />
          ) : (
            <>
              {activeTab === "overview" && (
                <OverviewHub
                  onNavigate={handleNavigate}
                  onOpenVoiceModal={() => setIsVoiceOpen(true)}
                />
              )}

              {activeTab === "sell_engine" && (
                <SmartSellingEngine
                  onSelectMandiForTransport={handleSelectMandiForTransport}
                  onSelectMandiForQueue={() => handleNavigate("buyer_market")}
                />
              )}

              {activeTab === "buyer_market" && <BuyerMarketplace />}

              {activeTab === "agri_ride" && (
                <AgriRideLogistics preselectedMandi={selectedMandiForFlow} />
              )}

              {activeTab === "registrations" && isAdmin && <RegistrationsHub />}

              {activeTab === "admin" && isAdmin && <AdminHub />}
            </>
          )}
        </main>

        <footer className="hidden lg:block px-8 py-4 border-t border-slate-200/70 bg-white/50 text-xs text-slate-500">
          <div className="max-w-[1400px] mx-auto flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-white overflow-hidden ring-1 ring-emerald-600/30 shrink-0 flex items-center justify-center">
                <img
                  src="/krishisutra-logo.webp"
                  alt="KrishiSutra Logo"
                  className="w-full h-full object-cover scale-[1.78]"
                />
              </div>
              <span className="font-bold text-slate-800">KrishiSutra</span>
              <span className="text-slate-400">•</span>
              <span>Farmers • Vegetable Shops • Hotels • Functions • Blinkit • JioMart</span>
            </div>
            <span className="text-emerald-700 font-bold">Tractor • Bolero • Eicher • Tata Ace</span>
          </div>
        </footer>
      </div>

      {/* MOBILE BOTTOM NAVIGATION BAR */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-xl border-t border-slate-200 shadow-[0_-4px_20px_rgba(15,23,42,0.08)]">
        <div className={`grid ${isAdmin || isBuyer ? "grid-cols-6" : isVehicle || isReverse ? "grid-cols-5" : "grid-cols-4"} h-16 px-1`}>
          {visibleMobileTabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => handleNavigate(tab.id)}
                className={`flex flex-col items-center justify-center gap-0.5 rounded-xl my-1 transition ${
                  active ? "text-emerald-700 bg-emerald-50" : "text-slate-500"
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? "stroke-[2.5]" : ""}`} />
                <span className="text-[9px] font-extrabold leading-none">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <VoiceAssistantModal
        isOpen={isVoiceOpen}
        onClose={() => setIsVoiceOpen(false)}
        onActionTrigger={handleVoiceActionTrigger}
      />

      <ProfileModal
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
      />
    </div>
  );
}

export default function App() {
  const [showSplash, setShowSplash] = useState(true);

  return (
    <LanguageProvider>
      <AppDataProvider>
        <MainApp />
        {showSplash && <SplashScreen onFinish={() => setShowSplash(false)} />}
      </AppDataProvider>
    </LanguageProvider>
  );
}
