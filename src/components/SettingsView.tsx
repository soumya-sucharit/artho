import React, { useEffect, useState } from "react";
import { Check, Download, LogOut, Moon, Play, Sun } from "lucide-react";
import { User } from "firebase/auth";
import { validateProfileName } from "../utils/finance";
import { GoogleSignInButton } from "./GoogleSignInButton";
import { resolveNextDarkModeToggle } from "./settings/settingsConfig";
import {
  SettingsGroup,
  SettingsPageLayout,
  SettingsRow,
  SettingsSegmentedControl,
} from "./settings/SettingsPrimitives";

interface SettingsViewProps {
  profileName: string;
  onSaveProfileName: (name: string) => void;
  darkModeEnabled: boolean;
  onToggleDarkMode: () => void;
  startingBalancePoisha?: number;
  onSaveStartingBalance?: (poisha: number) => void;
  transactionCount: number;
  onExportCsv: () => void;
  authUser: User | null;
  authReady: boolean;
  signingIn: boolean;
  authError: string | null;
  onSignInWithGoogle: () => void;
  onSignOut: () => void;
  onReplayOnboarding?: () => void;
}

const THEME_OPTIONS = [
  { value: "light" as const, label: "Light", icon: Sun },
  { value: "dark" as const, label: "Dark", icon: Moon },
];

function getInitials(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return "A";
  const parts = trimmed.split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  profileName,
  onSaveProfileName,
  darkModeEnabled,
  onToggleDarkMode,
  transactionCount,
  onExportCsv,
  authUser,
  authReady,
  signingIn,
  authError,
  onSignInWithGoogle,
  onSignOut,
  onReplayOnboarding,
}) => {
  const [nameInput, setNameInput] = useState(profileName);
  const [nameError, setNameError] = useState<string | null>(null);
  const [nameSaved, setNameSaved] = useState(false);

  useEffect(() => {
    setNameInput(profileName);
  }, [profileName]);

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateProfileName(nameInput);
    if (err) {
      setNameError(err);
      return;
    }
    setNameError(null);
    onSaveProfileName(nameInput.trim());
    setNameSaved(true);
    setTimeout(() => setNameSaved(false), 2000);
  };

  const handleThemeSelect = (targetMode: "light" | "dark") => {
    if (resolveNextDarkModeToggle(darkModeEnabled, targetMode)) {
      onToggleDarkMode();
    }
  };

  const initials = getInitials(profileName || authUser?.displayName || "");
  const displayLabel =
    profileName.trim() || authUser?.displayName || "Local Profile";

  return (
    <SettingsPageLayout
      title="Settings"
      subtitle="Account, appearance, and ledger export."
    >
      {/* 1. Unified Account & Profile Card */}
      <SettingsGroup id="account" title="Account & Sync">
        <div className="relative overflow-hidden p-4 tablet:px-5 tablet:py-5 flex flex-col gap-4 tablet:flex-row tablet:items-center tablet:justify-between">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-16 -right-16 w-48 h-48 rounded-full opacity-45"
            style={{
              background:
                "radial-gradient(circle, rgba(16, 185, 129, 0.16) 0%, transparent 70%)",
            }}
          />

          <div className="relative z-10 flex items-center gap-3.5 min-w-0">
            {authUser?.photoURL ? (
              <img
                src={authUser.photoURL}
                alt={authUser.displayName || "Google profile"}
                referrerPolicy="no-referrer"
                className="w-12 h-12 rounded-2xl object-cover border border-[var(--border-subtle)] shrink-0 shadow-xs"
              />
            ) : (
              <div className="w-12 h-12 rounded-2xl bg-[var(--accent-soft)] border border-[var(--accent)]/20 text-[var(--accent-fg)] flex items-center justify-center font-display text-base font-bold shrink-0">
                {initials}
              </div>
            )}

            <div className="min-w-0">
              <p className="font-display text-[15px] font-bold text-[var(--text-primary)] truncate">
                {displayLabel}
              </p>
              <div className="mt-0.5 flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
                <span
                  aria-hidden="true"
                  className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                    authUser ? "bg-[var(--income-fg)]" : "bg-[var(--text-muted)]/50"
                  }`}
                />
                <span className="truncate">
                  {authUser
                    ? authUser.email || "Synced with Google"
                    : "Saved locally on this device"}
                </span>
              </div>
            </div>
          </div>

          <div className="relative z-10 shrink-0 w-full tablet:w-auto">
            {authUser ? (
              <button
                type="button"
                onClick={onSignOut}
                className="artho-glass-chip artho-press w-full tablet:w-auto min-h-[42px] tablet:min-h-[38px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              >
                <LogOut className="w-3.5 h-3.5 shrink-0" />
                <span>Sign Out</span>
              </button>
            ) : (
              <GoogleSignInButton
                disabled={!authReady}
                signingIn={signingIn}
                onClick={onSignInWithGoogle}
                variant="primary"
                label="Sign in with Google"
                className="w-full tablet:w-auto"
              />
            )}
          </div>
        </div>

        {authError && (
          <div className="px-4 tablet:px-5 py-3">
            <p
              role="alert"
              className="type-meta font-medium text-[var(--expense-fg)]"
            >
              {authError}
            </p>
          </div>
        )}

        <form onSubmit={handleSaveName}>
          <SettingsRow
            title="Display Name"
            description="Used in dashboard greetings."
            htmlFor="settings-display-name"
            layout="inline"
          >
            <div className="flex items-center gap-2 w-full tablet:w-[300px]">
              <input
                id="settings-display-name"
                type="text"
                value={nameInput}
                onChange={(e) => {
                  setNameInput(e.target.value);
                  setNameError(null);
                  if (nameSaved) setNameSaved(false);
                }}
                maxLength={45}
                placeholder="Enter your name"
                className="artho-input flex-1 min-w-0 min-h-[42px] tablet:min-h-[38px] px-3.5 py-2 rounded-xl text-sm placeholder:text-[var(--text-muted)]"
              />
              <button
                type="submit"
                className="artho-btn-primary artho-press min-h-[42px] tablet:min-h-[38px] px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 inline-flex items-center justify-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              >
                {nameSaved ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Saved</span>
                  </>
                ) : (
                  <span>Save</span>
                )}
              </button>
            </div>
            {nameError && (
              <p
                role="alert"
                className="type-meta font-medium text-[var(--expense-fg)] mt-1.5"
              >
                {nameError}
              </p>
            )}
          </SettingsRow>
        </form>
      </SettingsGroup>

      {/* 2. Preferences & Data */}
      <SettingsGroup id="preferences" title="Preferences & Data">
        <SettingsRow
          title="Theme"
          description="Light or dark surface contrast."
          layout="inline"
        >
          <SettingsSegmentedControl
            ariaLabel="Theme"
            value={darkModeEnabled ? "dark" : "light"}
            options={THEME_OPTIONS}
            onChange={handleThemeSelect}
          />
        </SettingsRow>

        <SettingsRow
          title="Export Ledger"
          description={`Download opening balance and ${transactionCount} ${transactionCount === 1 ? "entry" : "entries"} as CSV.`}
          layout="inline"
        >
          <button
            type="button"
            onClick={onExportCsv}
            className="artho-glass-chip artho-press w-full tablet:w-auto min-h-[42px] tablet:min-h-[38px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          >
            <Download className="w-3.5 h-3.5 shrink-0" />
            <span>Export CSV</span>
          </button>
        </SettingsRow>

        {onReplayOnboarding && (
          <SettingsRow
            title="Welcome Tour"
            description="Replay the 5-stage Artho walkthrough."
            layout="inline"
          >
            <button
              type="button"
              onClick={onReplayOnboarding}
              className="artho-glass-chip artho-press w-full tablet:w-auto min-h-[42px] tablet:min-h-[38px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              <Play className="w-3.5 h-3.5 shrink-0" />
              <span>Replay Tour</span>
            </button>
          </SettingsRow>
        )}
      </SettingsGroup>
    </SettingsPageLayout>
  );
};
