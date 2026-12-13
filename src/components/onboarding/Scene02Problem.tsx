import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  SCENE02_SCATTERED_MINUSES,
  Scene02CharacterPhase,
  getScene02CharacterPhase,
} from "../../utils/onboardingState";
import { Scene02FrustratedCharacter } from "./Scene02FrustratedCharacter";

interface Scene02ProblemProps {
  reducedMotion: boolean;
  onAudioCue?: (cue: "income" | "expense") => void;
}

export const Scene02Problem: React.FC<Scene02ProblemProps> = ({
  reducedMotion,
  onAudioCue,
}) => {
  const [phase, setPhase] = useState<Scene02CharacterPhase>(() =>
    getScene02CharacterPhase(0, reducedMotion),
  );

  useEffect(() => {
    if (reducedMotion) {
      setPhase("settled");
      return;
    }

    setPhase("entering");

    const timers: number[] = [
      window.setTimeout(() => {
        onAudioCue?.("expense");
      }, 850),
      window.setTimeout(() => {
        setPhase("inspecting");
        onAudioCue?.("expense");
      }, 1600),
      window.setTimeout(() => {
        setPhase("settled");
        onAudioCue?.("expense");
      }, 2600),
    ];

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [reducedMotion, onAudioCue]);

  return (
    <div
      data-testid="onboarding-scene-problem"
      className="relative w-full min-h-[calc(100dvh-165px)] flex flex-col items-center justify-center overflow-hidden px-4 tablet:px-8 py-3 tablet:py-5"
    >
      {/* Scattered Drifting Minus Numbers in Scene 02 Background */}
      <div
        data-testid="scene02-minus-scatter"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      >
        {SCENE02_SCATTERED_MINUSES.map((token) => (
          <motion.span
            key={token.id}
            className="absolute -translate-x-1/2 font-mono-tabular font-semibold tracking-tight text-[var(--expense-fg)] text-sm tablet:text-lg desktop:text-xl whitespace-nowrap"
            style={{
              left: `${token.leftPercent}%`,
              top: `${token.topPercent}%`,
              rotate: token.rotateDeg,
              scale: token.scale,
            }}
            initial={
              reducedMotion
                ? { opacity: token.peakOpacity * 0.85, y: 0 }
                : { opacity: 0, y: -24 }
            }
            animate={
              reducedMotion
                ? { opacity: token.peakOpacity * 0.85, y: 0 }
                : {
                    opacity: [0, token.peakOpacity, token.peakOpacity, 0],
                    y: [-24, token.driftDistancePx],
                  }
            }
            transition={
              reducedMotion
                ? { duration: 0 }
                : {
                    duration: token.durationSec,
                    delay: token.delaySec,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }
            }
          >
            {token.label}
          </motion.span>
        ))}

        {/* Soft central veil keeping editorial headline contrast high in Light & Dark */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 52% 36% at 50% 21%, var(--bg-page) 0%, transparent 100%)",
          }}
        />
      </div>

      {/* Stacked Vertical Composition: Editorial Copy Above, Animated Character Below */}
      <div className="relative z-10 w-full max-w-2xl mx-auto flex flex-col items-center text-center gap-4 tablet:gap-6">
        {/* Editorial Story Copy with Unified Frosted Glass Card */}
        <div className="artho-card relative overflow-hidden space-y-3 tablet:space-y-3.5 max-w-xl mx-auto px-5 py-5 tablet:px-7 tablet:py-6 rounded-[28px]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 w-72 h-36 rounded-full opacity-50"
            style={{
              background:
                "radial-gradient(circle, rgba(16, 185, 129, 0.2) 0%, rgba(217, 180, 104, 0.08) 48%, transparent 72%)",
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-white/40 dark:from-white/[0.06] to-transparent"
          />
          <p className="relative z-10 text-xs font-semibold tracking-[0.14em] uppercase text-[var(--accent-fg)]">
            02 · The Problem
          </p>
          <h1 className="relative z-10 font-display text-3xl tablet:text-5xl font-bold tracking-[-0.025em] text-[var(--text-primary)] leading-[1.08] [text-wrap:balance]">
            Where did it all go?
          </h1>
          <p className="relative z-10 text-sm tablet:text-base text-[var(--text-muted)] leading-relaxed max-w-lg mx-auto">
            Month-start salary feels generous until everyday rent, groceries,
            commutes, and quiet micro-spends scatter across the calendar.
          </p>
          <p className="relative z-10 text-xs text-[var(--text-muted)] opacity-80">
            Illustrative example <span aria-hidden="true">·</span> Not added to
            your ledger
          </p>
        </div>

        {/* Frustrated Character Inspecting Open Empty Wallet */}
        <div className="w-full pt-1 tablet:pt-2">
          <Scene02FrustratedCharacter
            phase={phase}
            reducedMotion={reducedMotion}
          />
        </div>
      </div>
    </div>
  );
};
