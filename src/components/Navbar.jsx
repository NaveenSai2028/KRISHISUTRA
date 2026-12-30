import React from "react";
import { Menu, Mic, Globe, LogOut, Sparkles } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import { useAppData } from "../context/AppDataContext";
import { getNavGroupsForRole } from "./Sidebar";
import { TractorScrollTracker } from "./TractorSlider";

const LANGUAGES = [
  { code: "en", full: "English" },
  { code: "te", full: "తెలుగు" },
  { code: "ta", full: "தமிழ்" },
  { code: "kn", full: "ಕನ್ನಡ" },
  { code: "hi", full: "हिंदी" },
];

export default function Navbar({ activeTab, onOpenMobileMenu, onOpenVoiceModal, onOpenProfileModal }) {
  const { lang, setLang, t, tr } = useLanguage();
  const { authUser, logoutUser } = useAppData();
  const initials = (authUser?.name || "U")
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  const allItems = getNavGroupsForRole(authUser?.role).flatMap((g) => g.items);
  const currentItem = allItems.find((i) => i.id === activeTab) || allItems[0];
  const ActiveIcon = currentItem?.icon || Sparkles;

  return (
    <header className="sticky top-0 z-20 bg-white/85 backdrop-blur-xl border-b border-slate-200/80">
      <div className="px-3.5 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-2.5">
        {/* Left */}
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            onClick={onOpenMobileMenu}
            className="lg:hidden p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="hidden sm:flex w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200/80 text-emerald-700 items-center justify-center shrink-0">
            <ActiveIcon className="w-4 h-4" />
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="font-black text-slate-900 text-sm sm:text-base tracking-tight leading-snug py-0.5 truncate">
                {currentItem?.labelKey ? t(currentItem.labelKey) || currentItem.fallback : currentItem?.fallback}
              </h1>
              <span className="hidden md:inline-flex items-center gap-1.5 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/70">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 ks-live-dot" />
                {t("liveQuotes")}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 font-medium truncate hidden sm:block">
              {t("signedInAs")} <strong className="text-slate-700 capitalize">{authUser?.name}</strong> ({tr((authUser?.role || "farmer").charAt(0).toUpperCase() + (authUser?.role || "farmer").slice(1))})
            </p>
          </div>
        </div>

        {/* Right */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <div className="flex items-center gap-1 bg-slate-100 px-2 py-1.5 rounded-xl border border-slate-200/80">
            <Globe className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            <select
              value={lang}
              onChange={(e) => setLang(e.target.value)}
              aria-label="Language"
              className="bg-transparent text-xs font-extrabold text-slate-800 focus:outline-none cursor-pointer"
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>{l.full}</option>
              ))}
            </select>
          </div>

          <button
            onClick={onOpenVoiceModal}
            className="inline-flex items-center gap-1.5 bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-700 hover:to-teal-600 text-white text-xs font-extrabold px-3 py-2 rounded-xl shadow-md shadow-emerald-600/20 transition active:scale-95"
            aria-label="Voice Assistant"
          >
            <Mic className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{t("voiceAssistant")}</span>
          </button>

          <button
            type="button"
            onClick={onOpenProfileModal}
            title="Edit Profile & Upload Photo"
            className="w-9 h-9 rounded-xl overflow-hidden border border-emerald-200 hover:ring-2 hover:ring-emerald-400 transition shrink-0 flex items-center justify-center bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 font-black text-xs"
          >
            {authUser?.avatar ? (
              <img src={authUser.avatar} alt={authUser.name || "Profile"} className="w-full h-full object-cover" />
            ) : (
              initials
            )}
          </button>

          <button
            onClick={logoutUser}
            className="lg:hidden p-2 rounded-xl bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-600 transition"
            title="Switch Account / Logout"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
      <TractorScrollTracker />
    </header>
  );
}
