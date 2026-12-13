import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, Target } from "lucide-react";
import {
  DEMO_GOALS,
  DEMO_NET_AVAILABLE_POISHA,
} from "../../utils/onboardingState";
import { SPRING_UI } from "../../utils/motion";
import { formatPoisha } from "../../utils/money";
import { AnimatedNumber } from "../AnimatedNumber";

interface Scene04PayoffProps {
  reducedMotion: boolean;
  onAudioCue?: (cue: "allocate") => void;
}

const GOAL_EMERALD_ACCENTS = ["#0B7D5F", "#8A6D3B"] as const;

export const Scene04Payoff: React.FC<Scene04PayoffProps> = ({
  reducedMotion,
  onAudioCue,
}) => {
  const [allocatedStep, setAllocatedStep] = useState<0 | 1 | 2>(
    reducedMotion ? 2 : 0,
  );

  useEffect(() => {
    if (reducedMotion) {
      setAllocatedStep(2);
      return;
    }

    setAllocatedStep(0);
    const t1 = window.setTimeout(() => {
      setAllocatedStep(1);
      onAudioCue?.("allocate");
    }, 1100);
    const t2 = window.setTimeout(() => {
      setAllocatedStep(2);
      onAudioCue?.("allocate");
    }, 2600);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [reducedMotion, onAudioCue]);

  const addedTotal =
    (allocatedStep >= 1 ? DEMO_GOALS[0].addedAllocationPoisha : 0) +
    (allocatedStep >= 2 ? DEMO_GOALS[1].addedAllocationPoisha : 0);

  const availableAfterAlloc = DEMO_NET_AVAILABLE_POISHA - addedTotal;
  const totalReserved =
    DEMO_GOALS.reduce((s, g) => s + g.initialAllocatedPoisha, 0) + addedTotal;

  return (
    <div
      data-testid="onboarding-scene-payoff"
      className="w-full max-w-5xl mx-auto px-4 tablet:px-8 py-4 tablet:py-6 grid grid-cols-1 desktop:grid-cols-12 gap-6 desktop:gap-10 items-center"
    >
      {/* Editorial Story Copy */}
      <div className="desktop:col-span-5 space-y-4 text-center desktop:text-left">
        <p className="text-xs font-medium tracking-[0.14em] uppercase text-[var(--accent-fg)]">
          04 · The Payoff
        </p>
        <h1 className="font-display text-3xl tablet:text-5xl font-bold tracking-[-0.025em] text-[var(--text-primary)] leading-[1.08] [text-wrap:balance]">
          Give every goal a direction.
        </h1>
        <p className="text-sm tablet:text-base text-[var(--text-muted)] leading-relaxed max-w-md mx-auto desktop:mx-0">
          Set aside savings from your available money into dedicated goal jars—so
          future plans grow without blurring what is safe to spend today.
        </p>

        {!reducedMotion && (
          <button
            type="button"
            onClick={() => {
              setAllocatedStep(0);
              window.setTimeout(() => {
                setAllocatedStep(1);
                onAudioCue?.("allocate");
              }, 350);
              window.setTimeout(() => {
                setAllocatedStep(2);
                onAudioCue?.("allocate");
              }, 1150);
            }}
            className="artho-glass-chip artho-press inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-xl text-xs font-semibold text-[var(--accent-fg)] cursor-pointer"
          >
            <Target className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Replay goal allocation</span>
          </button>
        )}
      </div>

      {/* Authentic Frosted Glass ARTHO Goals Allocation Choreography */}
      <div className="desktop:col-span-7 space-y-3.5">
        {/* Top Balance Split: Available vs Reserved */}
        <div className="grid grid-cols-2 gap-3">
          <div className="artho-card relative overflow-hidden rounded-2xl p-4">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-white/40 dark:from-white/[0.06] to-transparent"
            />
            <p className="relative z-10 text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--text-muted)]">
              Available Money
            </p>
            <AnimatedNumber
              valuePoisha={availableAfterAlloc}
              stepPoisha={100}
              data-testid="scene04-available-money"
              className="relative z-10 mt-1.5 block font-mono-tabular text-xl tablet:text-2xl font-bold text-[var(--income-fg)]"
            />
            <p className="relative z-10 mt-1 text-[11px] text-[var(--text-muted)]">
              Free to spend daily
            </p>
          </div>

          <div className="artho-hero relative overflow-hidden rounded-2xl p-4 text-white">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-white/15 to-transparent"
            />
            <p className="relative z-10 text-[10px] font-semibold uppercase tracking-[0.08em] text-emerald-200/80">
              Reserved for Goals
            </p>
            <AnimatedNumber
              valuePoisha={totalReserved}
              stepPoisha={100}
              data-testid="scene04-reserved-money"
              className="relative z-10 mt-1.5 block font-mono-tabular text-xl tablet:text-2xl font-bold text-white"
            />
            <p className="relative z-10 mt-1 text-[11px] text-emerald-100/80">
              Protected inside jars
            </p>
          </div>
        </div>

        {/* Multiple Savings Goal Cards with Rising Ambient Fill */}
        <div className="grid grid-cols-1 tablet:grid-cols-2 gap-3">
          {DEMO_GOALS.map((goal, idx) => {
            const barColor = GOAL_EMERALD_ACCENTS[idx % GOAL_EMERALD_ACCENTS.length];
            const isAllocated = allocatedStep >= idx + 1;
            const currentAllocated =
              goal.initialAllocatedPoisha +
              (isAllocated ? goal.addedAllocationPoisha : 0);
            const pct = Math.min(
              100,
              Math.round((currentAllocated / goal.targetPoisha) * 100),
            );

            return (
              <motion.article
                key={goal.id}
                initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ ...SPRING_UI, delay: idx * 0.1 }}
                className="artho-card relative overflow-hidden rounded-2xl p-4 space-y-3"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-white/40 dark:from-white/[0.06] to-transparent"
                />
                {/* Subtle rising ambient goal tint inside frosted jar */}
                <motion.div
                  aria-hidden="true"
                  initial={false}
                  animate={{ height: `${pct}%` }}
                  transition={SPRING_UI}
                  className="pointer-events-none absolute inset-x-0 bottom-0 opacity-[0.09]"
                  style={{
                    background: `linear-gradient(0deg, ${barColor} 0%, transparent 100%)`,
                  }}
                />

                <div className="relative z-10 flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      {goal.category}
                    </p>
                    <h2 className="font-display text-base font-bold text-[var(--text-primary)] mt-0.5">
                      {goal.name}
                    </h2>
                  </div>

                  {isAllocated && (
                    <motion.span
                      initial={reducedMotion ? false : { opacity: 0, scale: 0.88 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={SPRING_UI}
                      className="inline-flex items-center gap-1 text-[11px] font-mono-tabular font-semibold text-[var(--income-fg)] whitespace-nowrap shrink-0"
                    >
                      <CheckCircle2
                        className="w-3.5 h-3.5 shrink-0"
                        aria-hidden="true"
                      />
                      <span>+{formatPoisha(goal.addedAllocationPoisha)}</span>
                    </motion.span>
                  )}
                </div>

                <div className="relative z-10 space-y-1.5">
                  <div className="flex items-baseline justify-between gap-2 text-xs">
                    <AnimatedNumber
                      valuePoisha={currentAllocated}
                      stepPoisha={100}
                      className="font-mono-tabular font-semibold text-[var(--text-primary)]"
                    />
                    <span className="font-mono-tabular text-[var(--text-muted)]">
                      Target {formatPoisha(goal.targetPoisha)} ({pct}%)
                    </span>
                  </div>

                  <div className="w-full h-2.5 rounded-full overflow-hidden bg-[var(--donut-track)]">
                    <motion.div
                      initial={false}
                      animate={{ width: `${pct}%` }}
                      transition={SPRING_UI}
                      className="h-full rounded-full"
                      style={{ backgroundColor: barColor }}
                    />
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </div>
  );
};
