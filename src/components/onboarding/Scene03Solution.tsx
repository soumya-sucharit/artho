import React, { useEffect } from "react";
import { motion } from "framer-motion";
import { ArrowDownLeft, ArrowUpRight, Wallet } from "lucide-react";
import { DONUT_PALETTE } from "../../types/ledger";
import {
  DEMO_EXPENSES,
  DEMO_NET_AVAILABLE_POISHA,
  DEMO_SALARY_POISHA,
  DEMO_TOTAL_EXPENSE_POISHA,
} from "../../utils/onboardingState";
import { SPRING_UI } from "../../utils/motion";
import { formatPoisha, formatPoishaCompact } from "../../utils/money";
import { CategoryIcon } from "../CategoryIcon";

interface Scene03SolutionProps {
  reducedMotion: boolean;
  onAudioCue?: (cue: "organize") => void;
}

export const Scene03Solution: React.FC<Scene03SolutionProps> = ({
  reducedMotion,
  onAudioCue,
}) => {
  useEffect(() => {
    const id = window.setTimeout(() => {
      onAudioCue?.("organize");
    }, 180);
    return () => window.clearTimeout(id);
  }, [onAudioCue]);

  const topSlices = DEMO_EXPENSES.slice(0, 4).map((item, idx) => ({
    category: item.category,
    amountPoisha: item.amountPoisha,
    percent: Math.round((item.amountPoisha / DEMO_TOTAL_EXPENSE_POISHA) * 100),
    color: DONUT_PALETTE[idx] ?? DONUT_PALETTE[0],
  }));

  const size = 112;
  const stroke = 13;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  let offsetAcc = 0;

  return (
    <div
      data-testid="onboarding-scene-solution"
      className="w-full max-w-5xl mx-auto px-4 tablet:px-8 py-4 tablet:py-6 grid grid-cols-1 desktop:grid-cols-12 gap-6 desktop:gap-10 items-center"
    >
      {/* Editorial Story Copy */}
      <div className="desktop:col-span-5 space-y-4 text-center desktop:text-left">
        <h1 className="font-display text-3xl tablet:text-5xl font-bold tracking-[-0.025em] text-[var(--text-primary)] leading-[1.08] [text-wrap:balance]">
          Know where your money goes.
        </h1>
        <p className="text-sm tablet:text-base text-[var(--text-muted)] leading-relaxed max-w-md mx-auto desktop:mx-0">
          ARTHO turns every raw inflow and expense into a structured dashboard:
          available cash, monthly totals, category share, and a searchable
          ledger.
        </p>
      </div>

      {/* Miniature Titanium Emerald Vault Dashboard UI (exact match to live dashboard) */}
      <div className="desktop:col-span-7 space-y-3">
        {/* Top Row: Smoked Emerald Vault Available Balance Hero + Frosted Income + Expense */}
        <div className="grid grid-cols-2 tablet:grid-cols-[1.2fr_1fr_1fr] gap-2.5 tablet:gap-3">
          <motion.div
            layoutId="artho-preview-hero-card"
            initial={reducedMotion ? false : { opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={SPRING_UI}
            className="artho-hero relative overflow-hidden col-span-2 tablet:col-span-1 rounded-2xl p-4 text-white flex flex-col justify-between"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-white/15 to-transparent"
            />
            <div className="relative z-10 flex items-start justify-between gap-2">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-emerald-200/80">
                  Available Balance
                </p>
                <p className="mt-1.5 font-mono-tabular text-xl tablet:text-2xl font-bold tracking-tight">
                  {formatPoisha(DEMO_NET_AVAILABLE_POISHA)}
                </p>
              </div>
              <div className="w-7 h-7 rounded-lg bg-white/[0.1] border border-white/15 flex items-center justify-center shrink-0">
                <Wallet className="w-3.5 h-3.5 text-emerald-300" />
              </div>
            </div>
            <p className="relative z-10 mt-3 pt-2 border-t border-white/15 text-[11px] font-mono-tabular text-emerald-100/80">
              In {formatPoishaCompact(DEMO_SALARY_POISHA)} · Out{" "}
              {formatPoishaCompact(DEMO_TOTAL_EXPENSE_POISHA)}
            </p>
          </motion.div>

          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...SPRING_UI, delay: 0.08 }}
            className="artho-card relative overflow-hidden rounded-2xl p-3.5 flex flex-col justify-between"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-white/40 dark:from-white/[0.06] to-transparent"
            />
            <div className="relative z-10 flex items-center justify-between gap-1">
              <span className="text-[11px] font-medium text-[var(--text-muted)]">
                Total Income
              </span>
              <span
                className="w-6 h-6 rounded-md border flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: "var(--income-soft)",
                  borderColor: "var(--income-border)",
                  color: "var(--income-fg)",
                }}
              >
                <ArrowDownLeft className="w-3.5 h-3.5" />
              </span>
            </div>
            <p className="relative z-10 mt-2 font-mono-tabular text-base tablet:text-lg font-bold text-[var(--text-primary)]">
              {formatPoisha(DEMO_SALARY_POISHA)}
            </p>
            <p className="relative z-10 mt-2 pt-1.5 border-t border-[var(--divider-subtle)] text-[10px] text-[var(--income-fg)] font-medium">
              Salary & inflows
            </p>
          </motion.div>

          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...SPRING_UI, delay: 0.14 }}
            className="artho-card relative overflow-hidden rounded-2xl p-3.5 flex flex-col justify-between"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-white/40 dark:from-white/[0.06] to-transparent"
            />
            <div className="relative z-10 flex items-center justify-between gap-1">
              <span className="text-[11px] font-medium text-[var(--text-muted)]">
                Total Expenses
              </span>
              <span
                className="w-6 h-6 rounded-md border flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: "var(--expense-soft)",
                  borderColor: "var(--expense-border)",
                  color: "var(--expense-fg)",
                }}
              >
                <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </div>
            <p className="relative z-10 mt-2 font-mono-tabular text-base tablet:text-lg font-bold text-[var(--text-primary)]">
              {formatPoisha(DEMO_TOTAL_EXPENSE_POISHA)}
            </p>
            <p className="relative z-10 mt-2 pt-1.5 border-t border-[var(--divider-subtle)] text-[10px] text-[var(--text-muted)]">
              5 entries organized
            </p>
          </motion.div>
        </div>

        {/* Bottom Row: Animated Spending Overview Donut + Structured Transactions */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...SPRING_UI, delay: 0.2 }}
          className="grid grid-cols-1 tablet:grid-cols-12 gap-3"
        >
          {/* Frosted Glass Donut Breakdown */}
          <div className="artho-card relative overflow-hidden tablet:col-span-5 rounded-2xl p-3.5 tablet:p-4 flex flex-col justify-between gap-3">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-white/40 dark:from-white/[0.06] to-transparent"
            />
            <div className="relative z-10 flex items-baseline justify-between gap-1">
              <h2 className="font-display text-sm font-bold text-[var(--text-primary)] whitespace-nowrap">
                Spending Overview
              </h2>
              <span className="text-[11px] text-[var(--text-muted)] shrink-0">
                Dec
              </span>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative w-[66px] h-[66px] shrink-0">
                <svg
                  viewBox={`0 0 ${size} ${size}`}
                  className="w-full h-full -rotate-90"
                  aria-hidden="true"
                >
                  <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    fill="none"
                    stroke="var(--donut-track)"
                    strokeWidth={stroke}
                  />
                  {topSlices.map((slice, idx) => {
                    const rawLen =
                      (slice.amountPoisha / DEMO_TOTAL_EXPENSE_POISHA) *
                      circumference;
                    const drawLen = Math.max(0, rawLen - 3);
                    const dashArray = `${drawLen} ${circumference - drawLen}`;
                    const dashOffset = -offsetAcc;
                    offsetAcc += rawLen;
                    return (
                      <motion.circle
                        key={slice.category}
                        cx={size / 2}
                        cy={size / 2}
                        r={radius}
                        fill="none"
                        stroke={slice.color}
                        strokeWidth={stroke}
                        strokeLinecap="round"
                        strokeDasharray={dashArray}
                        initial={
                          reducedMotion
                            ? { strokeDashoffset: dashOffset, opacity: 1 }
                            : { strokeDashoffset: dashOffset + drawLen, opacity: 0 }
                        }
                        animate={{ strokeDashoffset: dashOffset, opacity: 1 }}
                        transition={{
                          ...SPRING_UI,
                          delay: 0.25 + idx * 0.08,
                        }}
                      />
                    );
                  })}
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-[7.5px] uppercase tracking-wider text-[var(--text-muted)] font-semibold">
                    Spent
                  </span>
                  <span className="text-[9.5px] font-mono-tabular font-bold text-[var(--text-primary)]">
                    {formatPoishaCompact(DEMO_TOTAL_EXPENSE_POISHA)}
                  </span>
                </div>
              </div>

              <div className="flex-1 min-w-0 space-y-1.5">
                {topSlices.map((slice) => (
                  <div
                    key={slice.category}
                    className="flex items-center justify-between gap-1 text-[10.5px]"
                  >
                    <span className="flex items-center gap-1 min-w-0 text-[var(--text-primary)]">
                      <span
                        className="w-2 h-2 rounded-xs shrink-0"
                        style={{ backgroundColor: slice.color }}
                      />
                      <span className="truncate">{slice.category}</span>
                    </span>
                    <span className="font-mono-tabular font-semibold text-[var(--text-muted)] shrink-0">
                      {slice.percent}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Frosted Glass Structured Transactions Feed */}
          <div className="artho-card relative overflow-hidden tablet:col-span-7 rounded-2xl p-3.5 tablet:p-4">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-white/40 dark:from-white/[0.06] to-transparent"
            />
            <div className="relative z-10 flex items-baseline justify-between mb-2">
              <h2 className="font-display text-sm font-bold text-[var(--text-primary)]">
                Structured Ledger
              </h2>
              <span className="text-[11px] font-medium text-[var(--income-fg)]">
                Categorized
              </span>
            </div>
            <div className="relative z-10 divide-y divide-[var(--divider-subtle)]">
              {DEMO_EXPENSES.slice(0, 3).map((tx, idx) => (
                <motion.div
                  key={tx.id}
                  initial={reducedMotion ? false : { opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ ...SPRING_UI, delay: 0.24 + idx * 0.06 }}
                  className="py-2 flex items-center justify-between gap-2.5"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <CategoryIcon category={tx.category} type={tx.type} />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[var(--text-primary)] truncate">
                        {tx.description}
                      </p>
                      <p className="text-[11px] text-[var(--text-muted)] truncate">
                        {tx.category} · {tx.dateLabel}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono-tabular text-xs font-semibold text-[var(--expense-fg)] whitespace-nowrap">
                    {formatPoisha(-tx.amountPoisha)}
                  </span>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
