import React, { useEffect, useRef, useState } from "react";
import {
  ArrowLeftRight,
  BarChart3,
  Camera,
  Home,
  Moon,
  Plus,
  Search,
  Sun,
  Target,
  Wallet,
} from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { ARTHO_LOGO_PRIMARY, GHIBLI_GOALS_MEADOW } from "../constants/assets";
import { AppView } from "../types/ledger";
import {
  SPRING_TAB,
  SPRING_UI,
  resolveFloatingHeaderState,
} from "../utils/motion";
import { useHasOpenSheet } from "./FluidSheet";
import { PWAInstallButton } from "./PWAInstallButton";

interface NavigationShellProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  profileName: string;
  darkModeEnabled: boolean;
  onToggleDarkMode: () => void;
  activeLogoUrl?: string;
  topSearchQuery: string;
  onTopSearchChange: (q: string) => void;
  onTopSearchSubmit: () => void;
  onOpenAddTransaction: () => void;
  onOpenScanReceipt: () => void;
  onOpenBdtInfo: () => void;
  onOpenLedgerStatus?: () => void;
  onOpenProfileEdit: () => void;
  userPhotoUrl?: string | null;
  userEmail?: string | null;
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{
  id: AppView;
  label: string;
  mobileAriaLabel: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}> = [
  { id: "dashboard", label: "Dashboard", mobileAriaLabel: "Home", icon: Home },
  {
    id: "transactions",
    label: "Transactions",
    mobileAriaLabel: "Transactions",
    icon: ArrowLeftRight,
  },
  {
    id: "goals",
    label: "Goals",
    mobileAriaLabel: "Goals",
    icon: Target,
  },
  {
    id: "accounts",
    label: "Accounts",
    mobileAriaLabel: "Accounts",
    icon: Wallet,
  },
  {
    id: "analytics",
    label: "Analytics",
    mobileAriaLabel: "Analytics",
    icon: BarChart3,
  },
];

const MOBILE_NAV_ITEMS = NAV_ITEMS;

function getInitials(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return "A";
  const parts = trimmed.split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

function getMobilePageTitle(view: AppView): string {
  switch (view) {
    case "dashboard":
      return "Artho";
    case "transactions":
      return "Transactions";
    case "goals":
      return "Goals";
    case "accounts":
      return "Accounts";
    case "analytics":
      return "Analytics";
    case "settings":
      return "Settings";
  }
}

export const NavigationShell: React.FC<NavigationShellProps> = ({
  activeView,
  onNavigate,
  profileName,
  darkModeEnabled,
  onToggleDarkMode,
  activeLogoUrl,
  topSearchQuery,
  onTopSearchChange,
  onTopSearchSubmit,
  onOpenAddTransaction,
  onOpenScanReceipt,
  onOpenBdtInfo,
  onOpenProfileEdit,
  userPhotoUrl,
  userEmail,
  children,
}) => {
  const [sidebarImgError, setSidebarImgError] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [headerState, setHeaderState] = useState({
    visible: true,
    scrolled: false,
  });
  const lastScrollYRef = useRef(0);
  const headerVisibleRef = useRef(true);
  const scrolledRef = useRef(false);
  const isSearchFocusedRef = useRef(false);
  isSearchFocusedRef.current = isSearchFocused;

  const hasOpenSheet = useHasOpenSheet();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const initials = getInitials(profileName);

  // Reveal floating top islands cleanly whenever switching views
  useEffect(() => {
    headerVisibleRef.current = true;
    const y = typeof window !== "undefined" ? Math.max(0, window.scrollY) : 0;
    lastScrollYRef.current = y;
    const isScrolled = y > 10;
    scrolledRef.current = isScrolled;
    setHeaderState({ visible: true, scrolled: isScrolled });
  }, [activeView]);

  // Smooth scroll-reactive floating island visibility (hide on scroll down, reveal on scroll up)
  useEffect(() => {
    if (typeof window === "undefined") return;
    let rafId = 0;

    const syncScroll = () => {
      rafId = 0;
      const next = resolveFloatingHeaderState({
        scrollY: window.scrollY,
        prevScrollY: lastScrollYRef.current,
        prevVisible: headerVisibleRef.current,
        isPinnedOpen: isSearchFocusedRef.current,
      });
      lastScrollYRef.current = next.clampedScrollY;
      if (
        next.visible !== headerVisibleRef.current ||
        next.scrolled !== scrolledRef.current
      ) {
        headerVisibleRef.current = next.visible;
        scrolledRef.current = next.scrolled;
        setHeaderState({ visible: next.visible, scrolled: next.scrolled });
      }
    };

    const onScroll = () => {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(syncScroll);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const effectiveHeaderVisible = headerState.visible || isSearchFocused;

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      onTopSearchSubmit();
    }
  };

  return (
    <motion.div
      animate={
        prefersReducedMotion
          ? undefined
          : {
              scale: hasOpenSheet ? 0.968 : 1,
              borderRadius: hasOpenSheet ? "20px" : "0px",
            }
      }
      transition={SPRING_UI}
      style={{ transformOrigin: "50% 24%" }}
      className="relative z-10 min-h-screen flex bg-transparent text-[var(--text-primary)] overflow-x-clip"
    >
      {/* ==================================================================== */}
      {/* DESKTOP SIDEBAR (>= 960px, fixed 248px Obsidian Glass Anchor)        */}
      {/* ==================================================================== */}
      <aside
        aria-label="Primary navigation"
        className="artho-sidebar hidden desktop:flex flex-col justify-between w-[248px] shrink-0 sticky top-0 h-screen px-4 py-5"
      >
        <div>
          {/* Brand lockup */}
          <div className="flex items-center gap-3 px-2 mb-6">
            <div className="w-9 h-9 rounded-xl overflow-hidden shrink-0 bg-white p-0.5 border border-white/25 shadow-md flex items-center justify-center">
              <img
                src={activeLogoUrl || ARTHO_LOGO_PRIMARY}
                alt="Artho Logo"
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain rounded-lg"
              />
            </div>
            <div className="min-w-0">
              <p className="font-display text-[15px] font-bold tracking-tight leading-tight text-white">
                Artho
              </p>
              <p
                className="type-meta truncate"
                style={{ color: "var(--sidebar-muted)" }}
              >
                Personal Finance
              </p>
            </div>
          </div>

          {/* Primary Nav Links with Emerald Glass Active Pill */}
          <nav className="space-y-1" aria-label="Main sections">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  aria-current={isActive ? "page" : undefined}
                  className="artho-press relative w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium cursor-pointer whitespace-nowrap hover:bg-white/[0.04]"
                  style={{
                    color: isActive ? "#FFFFFF" : "var(--sidebar-muted)",
                  }}
                >
                  {isActive && (
                    <motion.span
                      layoutId="desktop-sidebar-active-pill"
                      transition={SPRING_TAB}
                      className="absolute inset-0 rounded-xl bg-emerald-400/[0.14] border border-emerald-300/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]"
                    />
                  )}
                  <Icon
                    className={`relative z-10 w-[18px] h-[18px] shrink-0 transition-colors ${
                      isActive ? "text-emerald-300" : ""
                    }`}
                    strokeWidth={isActive ? 2.15 : 1.75}
                  />
                  <span className="relative z-10">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Goals Preview + Theme + Profile */}
        <div
          className="pt-4 space-y-3 border-t"
          style={{ borderColor: "var(--sidebar-border)" }}
        >
          <button
            type="button"
            onClick={() => onNavigate("goals")}
            className="artho-press w-full text-left px-1 space-y-2 rounded-xl hover:bg-white/[0.03] p-1.5 transition-colors cursor-pointer"
          >
            <div className="h-[68px] rounded-xl overflow-hidden bg-white/[0.06] border border-white/12 flex items-center justify-center">
              {!sidebarImgError ? (
                <img
                  src={GHIBLI_GOALS_MEADOW}
                  alt="Savings goals meadow jar"
                  referrerPolicy="no-referrer"
                  onError={() => setSidebarImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <Target className="w-5 h-5 text-emerald-300/80" />
              )}
            </div>
            <div>
              <p className="font-display text-[13px] font-bold tracking-tight text-white">
                Savings Goals
              </p>
              <p
                className="type-meta mt-0.5 leading-snug"
                style={{ color: "var(--sidebar-muted)" }}
              >
                Target jars for planned goals.
              </p>
            </div>
          </button>

          <div
            className="pt-3 border-t space-y-1"
            style={{ borderColor: "var(--sidebar-border)" }}
          >
            <button
              type="button"
              onClick={onToggleDarkMode}
              aria-label="Toggle dark mode"
              className="artho-press w-full flex items-center justify-between px-2 py-2 rounded-xl text-xs font-medium cursor-pointer hover:bg-white/[0.05]"
              style={{ color: "var(--sidebar-text)" }}
            >
              <span className="flex items-center gap-2.5">
                {darkModeEnabled ? (
                  <Moon className="w-4 h-4 text-emerald-300" />
                ) : (
                  <Sun className="w-4 h-4 text-amber-300" />
                )}
                <span>{darkModeEnabled ? "Dark Mode" : "Light Mode"}</span>
              </span>
              <span
                className={`w-8 h-4 rounded-full p-0.5 transition-colors flex items-center ${
                  darkModeEnabled
                    ? "bg-emerald-500 justify-end"
                    : "bg-white/20 justify-start"
                }`}
              >
                <span className="w-3 h-3 rounded-full bg-white shadow-xs" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate("settings")}
              className="artho-press w-full flex items-center gap-2.5 px-2 py-2 rounded-xl text-left cursor-pointer hover:bg-white/[0.05]"
            >
              {userPhotoUrl ? (
                <img
                  src={userPhotoUrl}
                  alt={profileName || "User avatar"}
                  referrerPolicy="no-referrer"
                  className="w-8 h-8 rounded-full shrink-0 object-cover border border-white/20"
                />
              ) : (
                <div className="w-8 h-8 rounded-full shrink-0 flex items-center justify-center text-xs font-semibold text-white bg-emerald-500/25 border border-emerald-300/25">
                  {initials}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="type-label font-semibold text-white truncate">
                  {profileName.trim() || "Set profile name"}
                </p>
                <p
                  className="type-meta truncate"
                  style={{ color: "var(--sidebar-muted)" }}
                >
                  {userEmail ? userEmail : "Primary Account · BDT"}
                </p>
              </div>
            </button>
          </div>
        </div>
      </aside>

      {/* ==================================================================== */}
      {/* TABLET NAVIGATION RAIL (600px–959px)                                 */}
      {/* ==================================================================== */}
      <aside
        aria-label="Tablet navigation rail"
        className="artho-sidebar hidden tablet:flex desktop:hidden flex-col items-center justify-between w-[80px] shrink-0 sticky top-0 h-screen py-4 px-2"
      >
        <div className="flex flex-col items-center gap-4 w-full">
          <div className="w-9 h-9 rounded-xl overflow-hidden shrink-0 bg-white p-0.5 border border-white/25 shadow-md flex items-center justify-center">
            <img
              src={activeLogoUrl || ARTHO_LOGO_PRIMARY}
              alt="Artho Logo"
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain rounded-lg"
            />
          </div>

          <button
            type="button"
            onClick={onOpenAddTransaction}
            aria-label="Add transaction"
            className="artho-btn-primary artho-press w-10 h-10 rounded-xl flex items-center justify-center cursor-pointer"
          >
            <Plus className="w-5 h-5" />
          </button>

          <nav className="flex flex-col items-center gap-1 w-full mt-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  aria-current={isActive ? "page" : undefined}
                  className="artho-press relative w-full py-2 px-1 rounded-xl flex flex-col items-center gap-1 cursor-pointer hover:bg-white/[0.04]"
                  style={{
                    color: isActive ? "#FFFFFF" : "var(--sidebar-muted)",
                  }}
                >
                  {isActive && (
                    <motion.span
                      layoutId="tablet-rail-active-pill"
                      transition={SPRING_TAB}
                      className="absolute inset-0 rounded-xl bg-emerald-400/[0.14] border border-emerald-300/20"
                    />
                  )}
                  <Icon
                    className={`relative z-10 w-4 h-4 ${
                      isActive ? "text-emerald-300" : ""
                    }`}
                  />
                  <span className="relative z-10 text-[10px] font-medium leading-none">
                    {item.id === "transactions" ? "Ledger" : item.label}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="flex flex-col items-center gap-3">
          <button
            type="button"
            onClick={onToggleDarkMode}
            aria-label="Toggle dark mode"
            className="artho-press w-10 h-10 rounded-xl flex items-center justify-center hover:bg-white/[0.06] cursor-pointer text-[#98A69F]"
          >
            {darkModeEnabled ? (
              <Moon className="w-4 h-4 text-emerald-300" />
            ) : (
              <Sun className="w-4 h-4 text-amber-300" />
            )}
          </button>

          <button
            type="button"
            onClick={() => onNavigate("settings")}
            aria-label="Settings and profile"
            className="artho-press w-8 h-8 rounded-full overflow-hidden flex items-center justify-center text-xs font-semibold text-white cursor-pointer bg-emerald-500/25 border border-emerald-300/25"
          >
            {userPhotoUrl ? (
              <img
                src={userPhotoUrl}
                alt={profileName || "User avatar"}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            ) : (
              initials
            )}
          </button>
        </div>
      </aside>

      {/* ==================================================================== */}
      {/* MAIN WORKSPACE CONTENT                                               */}
      {/* ==================================================================== */}
      <div className="relative flex-1 min-w-0 flex flex-col">
        {/* Subtle progressive top-edge atmospheric feather when scrolled & visible */}
        <div
          aria-hidden="true"
          className={`artho-top-feather pointer-events-none fixed inset-x-0 top-0 desktop:left-[248px] tablet:left-[80px] h-9 z-20 transition-opacity duration-300 ${
            headerState.scrolled && effectiveHeaderVisible
              ? "opacity-100"
              : "opacity-0"
          }`}
        />

        {/* Desktop & Tablet Split Floating Glass Islands (>= 600px) */}
        <header className="hidden tablet:block sticky top-0 z-30 pointer-events-none px-6 desktop:px-8 pt-3.5 pb-1.5">
          <motion.div
            initial={false}
            animate={
              prefersReducedMotion
                ? { opacity: effectiveHeaderVisible ? 1 : 0 }
                : {
                    y: effectiveHeaderVisible ? 0 : -76,
                    opacity: effectiveHeaderVisible ? 1 : 0,
                    scale: effectiveHeaderVisible ? 1 : 0.97,
                  }
            }
            transition={SPRING_UI}
            className="flex items-center justify-between gap-4"
          >
            {/* Left Floating Search Island */}
            <div
              data-scrolled={headerState.scrolled ? "true" : "false"}
              className="artho-floating-pill pointer-events-auto relative flex-1 max-w-[330px] rounded-full"
            >
              <Search
                className="w-4 h-4 text-[var(--text-muted)] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={topSearchQuery}
                onChange={(e) => onTopSearchChange(e.target.value)}
                onFocus={() => setIsSearchFocused(true)}
                onBlur={() => setIsSearchFocused(false)}
                onKeyDown={handleSearchKeyDown}
                placeholder="Search transactions..."
                aria-label="Search transactions"
                className="w-full bg-transparent pl-10 pr-4 py-2 rounded-full text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              />
            </div>

            {/* Right Floating Utility & Action Island */}
            <div
              data-scrolled={headerState.scrolled ? "true" : "false"}
              className="artho-floating-pill pointer-events-auto inline-flex items-center gap-1.5 p-1 rounded-full shrink-0"
            >
              <PWAInstallButton />
              <button
                type="button"
                onClick={onOpenBdtInfo}
                className="artho-press px-3 py-1.5 rounded-full text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--surface-subtle)] cursor-pointer whitespace-nowrap"
              >
                ৳ BDT
              </button>

              <button
                type="button"
                onClick={onOpenScanReceipt}
                aria-label="Scan receipt with AI"
                title="Scan receipt with AI"
                className="artho-press w-8 h-8 rounded-full flex items-center justify-center text-[var(--text-primary)] bg-[var(--surface-subtle)] border border-[var(--border-subtle)] hover:border-[var(--accent)] cursor-pointer shrink-0"
              >
                <Camera className="w-4 h-4 text-[var(--accent-fg)]" />
              </button>

              <button
                type="button"
                onClick={onOpenAddTransaction}
                className="artho-btn-primary artho-press px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>Add</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate("settings")}
                aria-label="Settings"
                aria-current={activeView === "settings" ? "page" : undefined}
                title="Settings & Account"
                className={`artho-press w-8 h-8 rounded-full overflow-hidden flex items-center justify-center text-xs font-semibold cursor-pointer shrink-0 ${
                  activeView === "settings"
                    ? "ring-2 ring-[var(--accent)] ring-offset-1 ring-offset-transparent bg-[var(--accent)] text-white"
                    : "text-[var(--text-primary)] bg-[var(--surface-subtle)] border border-[var(--border-subtle)] hover:border-[var(--accent)]/45"
                }`}
              >
                {userPhotoUrl ? (
                  <img
                    src={userPhotoUrl}
                    alt={profileName || "User avatar"}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  initials
                )}
              </button>
            </div>
          </motion.div>
        </header>

        {/* Dedicated Mobile Split Floating Glass Islands (< 600px) */}
        <header className="block tablet:hidden sticky top-0 z-30 pointer-events-none px-4 pt-[calc(10px+env(safe-area-inset-top,0px))] pb-1.5">
          <motion.div
            initial={false}
            animate={
              prefersReducedMotion
                ? { opacity: effectiveHeaderVisible ? 1 : 0 }
                : {
                    y: effectiveHeaderVisible ? 0 : -72,
                    opacity: effectiveHeaderVisible ? 1 : 0,
                    scale: effectiveHeaderVisible ? 1 : 0.96,
                  }
            }
            transition={SPRING_UI}
            className="flex items-center justify-between gap-2.5"
          >
            {/* Left Floating Brand Pill */}
            <div
              data-testid="mobile-top-brand-pill"
              data-scrolled={headerState.scrolled ? "true" : "false"}
              className="artho-floating-pill pointer-events-auto inline-flex items-center gap-2 pl-1.5 pr-3.5 py-1.5 rounded-full min-w-0 max-w-[58%]"
            >
              <div className="w-7 h-7 rounded-full overflow-hidden shrink-0 bg-white p-0.5 border border-white/50 shadow-xs flex items-center justify-center">
                <img
                  src={activeLogoUrl || ARTHO_LOGO_PRIMARY}
                  alt="Artho Logo"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain rounded-full"
                />
              </div>
              <span className="font-display text-[15px] font-bold tracking-tight text-[var(--text-primary)] truncate">
                {getMobilePageTitle(activeView)}
              </span>
            </div>

            {/* Right Floating Controls Capsule */}
            <div
              data-testid="mobile-top-actions-pill"
              data-scrolled={headerState.scrolled ? "true" : "false"}
              className="artho-floating-pill pointer-events-auto inline-flex items-center gap-0.5 p-1 rounded-full shrink-0"
            >
              <button
                type="button"
                onClick={onOpenScanReceipt}
                aria-label="Scan receipt with AI"
                title="Scan receipt with AI"
                className="artho-press w-9 h-9 rounded-full flex items-center justify-center text-[var(--accent-fg)] hover:bg-[var(--surface-subtle)] cursor-pointer"
              >
                <Camera className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onToggleDarkMode}
                aria-label="Toggle dark mode"
                className="artho-press w-9 h-9 rounded-full flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-subtle)] cursor-pointer"
              >
                {darkModeEnabled ? (
                  <Moon className="w-[17px] h-[17px] text-emerald-300" />
                ) : (
                  <Sun className="w-[17px] h-[17px] text-amber-600" />
                )}
              </button>
              <button
                type="button"
                onClick={() => onNavigate("settings")}
                aria-label="Settings"
                aria-current={activeView === "settings" ? "page" : undefined}
                title="Settings & Account"
                className={`artho-press w-8 h-8 rounded-full overflow-hidden flex items-center justify-center text-xs font-semibold cursor-pointer ml-0.5 ${
                  activeView === "settings"
                    ? "ring-2 ring-[var(--accent)] ring-offset-1 ring-offset-transparent bg-[var(--accent)] text-white"
                    : "text-[var(--text-primary)] bg-[var(--surface-subtle)] border border-[var(--border-subtle)] hover:border-[var(--accent)]/45"
                }`}
              >
                {userPhotoUrl ? (
                  <img
                    src={userPhotoUrl}
                    alt={profileName || "User avatar"}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  initials
                )}
              </button>
            </div>
          </motion.div>
        </header>

        {/* Scrollable Content Container */}
        <main className="relative flex-1 px-4 tablet:px-6 desktop:px-8 pt-3 pb-[calc(104px+env(safe-area-inset-bottom,0px))] tablet:pb-10 max-w-[1280px] w-full mx-auto">
          {children}
        </main>

        {/* ================================================================== */}
        {/* MOBILE FROSTED NAV PILL + DOCKED + ACTION CIRCLE CLUSTER           */}
        {/* ================================================================== */}
        <div className="tablet:hidden fixed bottom-[calc(22px+env(safe-area-inset-bottom,0px))] inset-x-0 mx-auto z-40 w-fit max-w-[calc(100%-24px)] flex items-center justify-center gap-2.5">
          <nav
            aria-label="Mobile bottom navigation"
            data-testid="mobile-floating-dock"
            className="rounded-full px-1.5 py-1 artho-dock"
          >
            <div className="flex items-center justify-center gap-1">
              {MOBILE_NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeView === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onNavigate(item.id)}
                    aria-label={item.mobileAriaLabel}
                    aria-current={isActive ? "page" : undefined}
                    className="artho-press relative w-12 h-11 rounded-full flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                  >
                    {isActive && (
                      <motion.span
                        layoutId="mobile-dock-pill"
                        transition={SPRING_TAB}
                        className="absolute inset-0 rounded-full artho-dock-active-pill"
                      />
                    )}
                    <motion.span
                      animate={{ scale: isActive ? 1.05 : 1 }}
                      transition={SPRING_TAB}
                      className={`relative z-10 flex items-center justify-center transition-colors ${
                        isActive
                          ? "text-[var(--accent-fg)] dark:text-white"
                          : "text-[var(--text-muted)]"
                      }`}
                    >
                      <Icon
                        className="w-5 h-5"
                        strokeWidth={isActive ? 2.3 : 1.75}
                      />
                    </motion.span>
                  </button>
                );
              })}
            </div>
          </nav>

          <button
            type="button"
            onClick={onOpenAddTransaction}
            aria-label="Add transaction"
            data-testid="mobile-fab"
            className="artho-btn-primary artho-press w-[54px] h-[54px] shrink-0 rounded-full flex items-center justify-center cursor-pointer shadow-[0_14px_30px_-8px_rgba(9,77,58,0.62),inset_0_1.5px_0_rgba(255,255,255,0.28)]"
          >
            <Plus className="w-[22px] h-[22px]" strokeWidth={2.35} />
          </button>
        </div>
      </div>
    </motion.div>
  );
};
