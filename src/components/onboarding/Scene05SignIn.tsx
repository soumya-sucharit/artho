import React, { useEffect, useState } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { User } from "firebase/auth";
import { ARTHO_LOGO_PRIMARY } from "../../constants/assets";
import {
  validateProfileName,
  validateStartingBalance,
} from "../../utils/finance";
import { GoogleSignInButton } from "../GoogleSignInButton";

interface Scene05SignInProps {
  reducedMotion: boolean;
  logoUrl?: string;
  initialProfileName?: string;
  hasExistingSetup?: boolean;
  authUser?: User | null;
  signingIn?: boolean;
  authError?: string | null;
  onSignInWithGoogle?: () => void;
  onComplete: (
    profileName: string,
    startingBalancePoisha: number,
    startingBalanceProvided?: boolean,
  ) => void;
  onSkip: () => void;
  onAudioCue?: (cue: "complete") => void;
}

export const Scene05SignIn: React.FC<Scene05SignInProps> = ({
  reducedMotion,
  logoUrl,
  initialProfileName = "",
  hasExistingSetup = false,
  authUser,
  signingIn = false,
  authError,
  onSignInWithGoogle,
  onComplete,
  onSkip,
  onAudioCue,
}) => {
  const [name, setName] = useState(initialProfileName);
  const [nameTouched, setNameTouched] = useState(false);
  const [startingBalance, setStartingBalance] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!nameTouched && !name && (initialProfileName || authUser?.displayName)) {
      setName((initialProfileName || authUser?.displayName || "").slice(0, 40));
    }
  }, [authUser?.displayName, initialProfileName, name, nameTouched]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nameErr = validateProfileName(name);
    if (nameErr) {
      setError(nameErr);
      return;
    }
    const trimmedBal = startingBalance.trim();
    const balRes = validateStartingBalance(startingBalance);
    if (!balRes.valid || balRes.poisha === undefined) {
      setError(balRes.error ?? "Enter a valid starting value in BDT.");
      return;
    }
    setError(null);
    onAudioCue?.("complete");
    onComplete(name.trim(), balRes.poisha, trimmedBal.length > 0);
  };

  return (
    <div
      data-testid="onboarding-scene-signin"
      className="w-full max-w-[460px] mx-auto px-4 py-2 tablet:py-4"
    >
      <div className="artho-card relative overflow-hidden rounded-[28px] p-5 tablet:p-7 space-y-4">
        {/* Specular emerald & champagne glass refraction glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-80 h-44 rounded-full opacity-55"
          style={{
            background:
              "radial-gradient(circle, rgba(16, 185, 129, 0.24) 0%, rgba(217, 180, 104, 0.1) 48%, transparent 72%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-white/40 dark:from-white/[0.06] to-transparent"
        />

        {/* Compact Editorial Brand Reveal */}
        <div className="relative z-10 text-center space-y-2.5">
          <div className="w-11 h-11 rounded-2xl mx-auto overflow-hidden bg-white/95 p-1 border border-white shadow-[0_6px_18px_-6px_rgba(11,93,70,0.22),inset_0_1px_0_rgba(255,255,255,1)] flex items-center justify-center">
            <img
              src={logoUrl || ARTHO_LOGO_PRIMARY}
              alt="Artho logo"
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain rounded-xl"
            />
          </div>
          <h1 className="font-display text-2xl tablet:text-[28px] font-bold tracking-[-0.025em] text-[var(--text-primary)] leading-[1.12] [text-wrap:balance]">
            Your money. Your direction.
          </h1>
        </div>

        {/* Genuine Google Sign-In Integration */}
        {onSignInWithGoogle && (
          <div className="relative z-10 space-y-2">
            {authUser ? (
              <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-[var(--income-soft)] border border-[var(--income-border)]">
                <div className="flex items-center gap-3 min-w-0">
                  {authUser.photoURL ? (
                    <img
                      src={authUser.photoURL}
                      alt={authUser.displayName || "Google profile"}
                      referrerPolicy="no-referrer"
                      className="w-8 h-8 rounded-full object-cover border border-[var(--income-border)] shrink-0"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-[var(--income-soft)] text-[var(--income-fg)] flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[var(--text-primary)] truncate">
                      Signed in as {authUser.displayName || "Google User"}
                    </p>
                    {authUser.email && (
                      <p className="text-[11px] text-[var(--text-muted)] truncate">
                        {authUser.email}
                      </p>
                    )}
                  </div>
                </div>
                <CheckCircle2
                  className="w-4 h-4 text-[var(--income-fg)] shrink-0"
                  aria-hidden="true"
                />
              </div>
            ) : (
              <GoogleSignInButton
                onClick={onSignInWithGoogle}
                signingIn={signingIn}
                variant="surface"
                label="Continue with Google"
                className="w-full"
              />
            )}

            {authError && (
              <p
                role="alert"
                className="text-xs font-medium text-[var(--expense-fg)] text-center"
              >
                {authError}
              </p>
            )}
          </div>
        )}

        {/* Setup Inputs + Enter ARTHO Form */}
        <form
          onSubmit={handleSubmit}
          className="relative z-10 space-y-3.5 pt-3 border-t border-[var(--divider-subtle)]"
        >
          <div className="grid grid-cols-1 tablet:grid-cols-2 gap-3 items-end">
            <div>
              <label
                htmlFor="setup-profile-name"
                className="block text-xs font-semibold text-[var(--text-primary)] mb-1.5"
              >
                Your Name
              </label>
              <input
                id="setup-profile-name"
                type="text"
                value={name}
                onChange={(e) => {
                  setNameTouched(true);
                  setName(e.target.value);
                  setError(null);
                }}
                maxLength={45}
                placeholder="e.g. Nadia"
                className="artho-input w-full min-h-[44px] px-3.5 py-2 rounded-xl text-sm placeholder:text-[var(--text-muted)]/70"
              />
            </div>

            <div>
              <label
                htmlFor="setup-starting-balance"
                className="block text-xs font-semibold text-[var(--text-primary)] mb-1.5 whitespace-nowrap"
              >
                Starting Balance{" "}
                <span className="font-normal text-[var(--text-muted)]">
                  {hasExistingSetup ? "(optional)" : "(BDT)"}
                </span>
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute z-10 left-3.5 top-1/2 -translate-y-1/2 text-sm font-mono-tabular font-semibold text-[var(--text-muted)]">
                  ৳
                </span>
                <input
                  id="setup-starting-balance"
                  type="text"
                  inputMode="decimal"
                  value={startingBalance}
                  onChange={(e) => {
                    setStartingBalance(e.target.value);
                    setError(null);
                  }}
                  placeholder={hasExistingSetup ? "Unchanged" : "0.00"}
                  className="artho-input w-full min-h-[44px] pl-8 pr-3.5 py-2 rounded-xl text-sm font-mono-tabular placeholder:text-[var(--text-muted)]/70"
                />
              </div>
            </div>
          </div>

          {error && (
            <p role="alert" className="text-xs font-medium text-[var(--expense-fg)]">
              {error}
            </p>
          )}

          <div className="flex flex-col-reverse tablet:flex-row tablet:items-center tablet:justify-between gap-2.5 pt-1">
            <button
              type="button"
              onClick={onSkip}
              className="artho-press min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-subtle)] cursor-pointer whitespace-nowrap"
            >
              {hasExistingSetup
                ? "Return to dashboard"
                : "Continue without signing in"}
            </button>
            <button
              type="submit"
              className="artho-btn-primary artho-press min-h-[46px] px-6 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <span>Enter Artho</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
