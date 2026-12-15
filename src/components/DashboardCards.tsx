import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Plus,
  Target,
  Trash2,
  Wallet,
} from "lucide-react";
import { GHIBLI_GOALS_MEADOW } from "../constants/assets";
import { SavingsGoalStub, TransactionRecord } from "../types/ledger";
import {
  DonutSlice,
  MonthlySeriesPoint,
  formatDisplayDate,
  formatMonthYearLabel,
} from "../utils/finance";
import { SPRING_BAR, SPRING_TAB, SPRING_UI } from "../utils/motion";
import {
  formatMultiCurrencyMinor,
  formatPoisha,
  formatPoishaCompact,
} from "../utils/money";
import { AnimatedNumber } from "./AnimatedNumber";
import { CategoryIcon } from "./CategoryIcon";

/* -------------------------------------------------------------------------- */
/*  MonthStepperPill                                                          */
/* -------------------------------------------------------------------------- */
interface MonthStepperPillProps {
  yearMonth: string;
  onPrev: () => void;
  onNext: () => void;
}

export const MonthStepperPill: React.FC<MonthStepperPillProps> = ({
  yearMonth,
  onPrev,
  onNext,
}) => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const prevMonthRef = useRef(yearMonth);
  const [direction, setDirection] = useState<1 | -1>(1);

  useEffect(() => {
    if (yearMonth !== prevMonthRef.current) {
      setDirection(yearMonth > prevMonthRef.current ? 1 : -1);
      prevMonthRef.current = yearMonth;
    }
  }, [yearMonth]);

  return (
    <div className="artho-card inline-flex items-center rounded-xl p-0.5 overflow-hidden">
      <button
        type="button"
        onClick={() => {
          setDirection(-1);
          onPrev();
        }}
        aria-label="Previous month"
        className="artho-press w-8 h-8 rounded-lg flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-subtle)] cursor-pointer"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>

      <div className="relative px-3 min-w-[132px] h-7 flex items-center justify-center overflow-hidden">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={yearMonth}
            initial={
              prefersReducedMotion
                ? false
                : { opacity: 0, x: direction * 14 }
            }
            animate={{ opacity: 1, x: 0 }}
            exit={
              prefersReducedMotion
                ? undefined
                : { opacity: 0, x: direction * -14 }
            }
            transition={SPRING_TAB}
            className="type-label font-semibold text-[var(--text-primary)] whitespace-nowrap text-center"
          >
            {formatMonthYearLabel(yearMonth)}
          </motion.span>
        </AnimatePresence>
      </div>

      <button
        type="button"
        onClick={() => {
          setDirection(1);
          onNext();
        }}
        aria-label="Next month"
        className="artho-press w-8 h-8 rounded-lg flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-subtle)] cursor-pointer"
      >
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*  AvailableBalanceHeroCard (Smoked Titanium Emerald Vault Centerpiece)      */
/* -------------------------------------------------------------------------- */
interface AvailableBalanceHeroCardProps {
  availableBalancePoisha: number;
  startingBalancePoisha: number;
  totalIncomePoisha: number;
  totalExpensePoisha: number;
  accountName: string;
}

export const AvailableBalanceHeroCard: React.FC<
  AvailableBalanceHeroCardProps
> = ({
  availableBalancePoisha,
  startingBalancePoisha,
  totalIncomePoisha,
  totalExpensePoisha,
  accountName,
}) => {
  return (
    <section
      aria-label="Available Balance"
      className="artho-hero artho-hero-interactive group relative rounded-2xl p-5 text-white overflow-hidden flex flex-col justify-between min-h-[164px]"
    >
      {/* Top specular glass catch & ambient emerald refraction */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-white/[0.14] group-hover:from-white/[0.2] to-transparent transition-colors duration-300"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-14 -right-10 w-44 h-44 rounded-full opacity-45 group-hover:opacity-75 group-hover:scale-110 transition-all duration-300 ease-out"
        style={{
          background:
            "radial-gradient(circle, rgba(52, 211, 153, 0.3) 0%, transparent 72%)",
        }}
      />

      <div className="relative z-10 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="type-eyebrow text-emerald-200/80">
            Available Balance · {accountName}
          </p>
          <AnimatedNumber
            data-testid="available-balance-value"
            valuePoisha={availableBalancePoisha}
            className="mt-2.5 type-balance-hero text-white block font-mono-tabular"
          />
        </div>

        <div
          className="w-9 h-9 rounded-xl shrink-0 flex items-center justify-center bg-white/[0.1] border border-white/15 group-hover:scale-105 group-hover:bg-white/[0.16] group-hover:border-white/25 transition-all duration-200 ease-out"
          aria-hidden="true"
        >
          <Wallet className="w-4 h-4 text-emerald-300" />
        </div>
      </div>

      <div className="relative z-10 mt-5 pt-3 border-t border-white/12">
        <p
          data-testid="balance-formula-pill"
          className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 type-meta text-emerald-100/75"
        >
          <span>
            Start{" "}
            <span className="font-mono-tabular font-medium text-white">
              {formatPoishaCompact(startingBalancePoisha)}
            </span>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            In{" "}
            <span className="font-mono-tabular font-medium text-white">
              {formatPoishaCompact(totalIncomePoisha)}
            </span>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Out{" "}
            <span className="font-mono-tabular font-medium text-white">
              {formatPoishaCompact(totalExpensePoisha)}
            </span>
          </span>
        </p>
      </div>
    </section>
  );
};

/* -------------------------------------------------------------------------- */
/*  IncomeSummaryCard & ExpenseSummaryCard                                    */
/* -------------------------------------------------------------------------- */
interface SummaryCardProps {
  label: string;
  amountPoisha: number;
  momDeltaPercent: number | null;
  fallbackText: string;
  testId?: string;
}

export const IncomeSummaryCard: React.FC<SummaryCardProps> = ({
  label,
  amountPoisha,
  momDeltaPercent,
  fallbackText,
  testId,
}) => {
  const captionText =
    momDeltaPercent !== null
      ? `${momDeltaPercent >= 0 ? "+" : "−"}${Math.abs(momDeltaPercent)}% vs last month`
      : fallbackText;

  return (
    <section
      aria-label={label}
      className="artho-card artho-card-interactive group relative overflow-hidden rounded-2xl p-3.5 tablet:p-5 flex flex-col justify-between min-h-[140px] tablet:min-h-[164px] min-w-0"
    >
      <div aria-hidden="true" className="artho-card-sheen" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-white/40 dark:from-white/[0.05] to-transparent"
      />
      <div className="relative z-10 min-w-0">
        <div className="flex items-center justify-between gap-2 min-w-0">
          <p className="type-label text-[var(--text-muted)] truncate">
            {label}
          </p>
          <div
            className="w-7 h-7 tablet:w-8 tablet:h-8 rounded-lg shrink-0 flex items-center justify-center border transition-transform duration-200 ease-out group-hover:scale-105 group-hover:-translate-y-0.5"
            style={{
              backgroundColor: "var(--income-soft)",
              borderColor: "var(--income-border)",
              color: "var(--income-fg)",
            }}
            aria-hidden="true"
          >
            <ArrowDownLeft
              className="w-3.5 h-3.5 tablet:w-4 tablet:h-4"
              strokeWidth={2}
            />
          </div>
        </div>

        <AnimatedNumber
          data-testid={testId}
          valuePoisha={amountPoisha}
          className="mt-2 type-kpi-value text-[var(--text-primary)] block font-mono-tabular break-words"
        />
      </div>

      <div className="relative z-10 mt-4 pt-3 border-t border-[var(--divider-subtle)]">
        <p
          className="type-meta font-medium leading-snug"
          style={{
            color:
              momDeltaPercent !== null
                ? "var(--income-fg)"
                : "var(--text-muted)",
          }}
        >
          {captionText}
        </p>
      </div>
    </section>
  );
};

export const ExpenseSummaryCard: React.FC<SummaryCardProps> = ({
  label,
  amountPoisha,
  momDeltaPercent,
  fallbackText,
  testId,
}) => {
  const captionText =
    momDeltaPercent !== null
      ? `${momDeltaPercent >= 0 ? "+" : "−"}${Math.abs(momDeltaPercent)}% vs last month`
      : fallbackText;

  return (
    <section
      aria-label={label}
      className="artho-card artho-card-interactive group relative overflow-hidden rounded-2xl p-3.5 tablet:p-5 flex flex-col justify-between min-h-[140px] tablet:min-h-[164px] min-w-0"
    >
      <div aria-hidden="true" className="artho-card-sheen" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-white/40 dark:from-white/[0.05] to-transparent"
      />
      <div className="relative z-10 min-w-0">
        <div className="flex items-center justify-between gap-2 min-w-0">
          <p className="type-label text-[var(--text-muted)] truncate">
            {label}
          </p>
          <div
            className="w-7 h-7 tablet:w-8 tablet:h-8 rounded-lg shrink-0 flex items-center justify-center border transition-transform duration-200 ease-out group-hover:scale-105 group-hover:-translate-y-0.5"
            style={{
              backgroundColor: "var(--expense-soft)",
              borderColor: "var(--expense-border)",
              color: "var(--expense-fg)",
            }}
            aria-hidden="true"
          >
            <ArrowUpRight
              className="w-3.5 h-3.5 tablet:w-4 tablet:h-4"
              strokeWidth={2}
            />
          </div>
        </div>

        <AnimatedNumber
          data-testid={testId}
          valuePoisha={amountPoisha}
          className="mt-2 type-kpi-value text-[var(--text-primary)] block font-mono-tabular break-words"
        />
      </div>

      <div className="relative z-10 mt-4 pt-3 border-t border-[var(--divider-subtle)]">
        <p
          className="type-meta font-medium leading-snug"
          style={{
            color:
              momDeltaPercent !== null
                ? "var(--expense-fg)"
                : "var(--text-muted)",
          }}
        >
          {captionText}
        </p>
      </div>
    </section>
  );
};

/* -------------------------------------------------------------------------- */
/*  SpendingDonutOverview                                                     */
/* -------------------------------------------------------------------------- */
interface SpendingDonutOverviewProps {
  slices: DonutSlice[];
  totalExpensePoisha: number;
  monthLabel: string;
}

export const SpendingDonutOverview: React.FC<SpendingDonutOverviewProps> = ({
  slices,
  totalExpensePoisha,
  monthLabel,
}) => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);
  const size = 160;
  const strokeWidth = 18;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const gapPx = slices.length > 1 ? 4 : 0;

  let cumulativeOffset = 0;
  const activeSlice = hoveredCategory
    ? slices.find((s) => s.category === hoveredCategory) ?? null
    : null;

  return (
    <section
      aria-label="Spending Overview"
      className="artho-card artho-card-interactive group relative overflow-hidden @container rounded-2xl p-5 flex flex-col justify-between"
    >
      <div aria-hidden="true" className="artho-card-sheen" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-white/40 dark:from-white/[0.05] to-transparent"
      />
      <div className="relative z-10 flex items-baseline justify-between gap-2 mb-4">
        <h2 className="type-section-heading text-[var(--text-primary)]">
          Spending Overview
        </h2>
        <span className="type-meta text-[var(--text-muted)]">{monthLabel}</span>
      </div>

      <div className="relative z-10 flex flex-col @[330px]:flex-row items-center gap-4 desktop:gap-5">
        <div className="relative w-[132px] h-[132px] desktop:w-[156px] desktop:h-[156px] shrink-0">
          <svg
            viewBox={`0 0 ${size} ${size}`}
            className="w-full h-full -rotate-90"
            role="img"
            aria-label={`Spending breakdown donut chart totaling ${formatPoishaCompact(totalExpensePoisha)}`}
          >
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke="var(--donut-track)"
              strokeWidth={strokeWidth}
            />

            {totalExpensePoisha > 0 &&
              slices.map((slice, idx) => {
                const rawLength =
                  (slice.amountPoisha / totalExpensePoisha) * circumference;
                const drawLength = Math.max(0, rawLength - gapPx);
                const dashArray = `${drawLength} ${circumference - drawLength}`;
                const dashOffset = -cumulativeOffset;
                cumulativeOffset += rawLength;
                const isSliceActive = activeSlice?.category === slice.category;
                const isDimmed = Boolean(activeSlice && !isSliceActive);

                return (
                  <motion.circle
                    key={slice.category}
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    fill="none"
                    stroke={slice.color}
                    strokeDasharray={dashArray}
                    strokeLinecap="butt"
                    className="cursor-pointer transition-[stroke-width] duration-150"
                    onMouseEnter={() => setHoveredCategory(slice.category)}
                    onMouseLeave={() => setHoveredCategory(null)}
                    initial={
                      prefersReducedMotion
                        ? {
                            strokeDashoffset: dashOffset,
                            opacity: 1,
                            strokeWidth,
                          }
                        : {
                            strokeDashoffset: dashOffset + drawLength,
                            opacity: 0.4,
                            strokeWidth,
                          }
                    }
                    animate={{
                      strokeDashoffset: dashOffset,
                      opacity: isDimmed ? 0.36 : 1,
                      strokeWidth: isSliceActive ? strokeWidth + 3 : strokeWidth,
                    }}
                    transition={{
                      ...SPRING_UI,
                      delay: activeSlice ? 0 : idx * 0.04,
                    }}
                  />
                );
              })}
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-3 pointer-events-none">
            <span className="type-eyebrow text-[var(--text-muted)] truncate max-w-[92px]">
              {activeSlice ? activeSlice.category : "Total Spent"}
            </span>
            <span className="mt-1 text-[17px] tablet:text-[19px] font-semibold tracking-tight text-[var(--text-primary)] font-mono-tabular leading-tight">
              {formatPoishaCompact(
                activeSlice ? activeSlice.amountPoisha : totalExpensePoisha,
              )}
            </span>
          </div>
        </div>

        <div className="w-full min-w-0 flex-1 space-y-1">
          {slices.map((slice) => {
            const isHighlighted = hoveredCategory === slice.category;
            return (
              <div
                key={slice.category}
                onMouseEnter={() => setHoveredCategory(slice.category)}
                onMouseLeave={() => setHoveredCategory(null)}
                className={`flex items-baseline justify-between gap-2 px-2 py-1 -mx-2 rounded-lg transition-colors duration-150 cursor-default ${
                  isHighlighted ? "bg-[var(--surface-subtle)]" : ""
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={`w-2.5 h-2.5 rounded-sm shrink-0 self-center transition-transform duration-150 ${
                      isHighlighted ? "scale-125" : ""
                    }`}
                    style={{ backgroundColor: slice.color }}
                    aria-hidden="true"
                  />
                  <span className="type-label truncate text-[var(--text-primary)]">
                    {slice.category}
                  </span>
                </div>
                <div className="flex items-baseline gap-2.5 shrink-0 font-mono-tabular">
                  <span className="type-tx-amount text-[var(--text-primary)]">
                    {formatPoishaCompact(slice.amountPoisha)}
                  </span>
                  <span className="type-meta text-[var(--text-muted)] w-8 text-right">
                    {slice.percent}%
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

/* -------------------------------------------------------------------------- */
/*  IncomeVsExpenseChart (5-month bar chart)                                  */
/* -------------------------------------------------------------------------- */
interface IncomeVsExpenseChartProps {
  series: MonthlySeriesPoint[];
  activeMonth: string;
  onSelectMonth: (yearMonth: string) => void;
}

export const IncomeVsExpenseChart: React.FC<IncomeVsExpenseChartProps> = ({
  series,
  activeMonth,
  onSelectMonth,
}) => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const peakPoisha = series.reduce(
    (max, p) => Math.max(max, p.incomePoisha, p.expensePoisha),
    0,
  );
  const scaleMax = peakPoisha > 0 ? peakPoisha : 100_000;
  const halfPoisha = Math.trunc(scaleMax / 2);

  return (
    <section
      aria-label="Monthly Trend"
      className="artho-card artho-card-interactive group relative overflow-hidden rounded-2xl p-5 flex flex-col justify-between"
    >
      <div aria-hidden="true" className="artho-card-sheen" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-white/40 dark:from-white/[0.05] to-transparent"
      />
      <div className="relative z-10 flex flex-wrap items-baseline justify-between gap-2 mb-4">
        <div className="flex items-baseline gap-2.5">
          <h2 className="type-section-heading text-[var(--text-primary)]">
            Monthly Trend
          </h2>
          <span className="type-meta text-[var(--text-muted)]">
            Peak{" "}
            <span className="font-mono-tabular font-medium text-[var(--text-primary)]">
              {formatPoishaCompact(peakPoisha)}
            </span>
          </span>
        </div>

        <div className="flex items-center gap-3 type-label text-[var(--text-muted)]">
          <span className="inline-flex items-center gap-1.5">
            <span
              className="w-2.5 h-2.5 rounded-sm"
              style={{ backgroundColor: "var(--income-fg)" }}
              aria-hidden="true"
            />
            Income
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              className="w-2.5 h-2.5 rounded-sm"
              style={{ backgroundColor: "var(--expense-fg)" }}
              aria-hidden="true"
            />
            Expenses
          </span>
        </div>
      </div>

      <div className="relative z-10 flex items-stretch gap-3">
        <div className="flex flex-col justify-between text-[11px] text-[var(--text-muted)] font-mono-tabular py-1 text-right min-w-[44px] h-[144px]">
          <span>{peakPoisha > 0 ? formatPoishaCompact(peakPoisha) : "—"}</span>
          <span>{peakPoisha > 0 ? formatPoishaCompact(halfPoisha) : "—"}</span>
          <span>৳0</span>
        </div>

        <div className="relative flex-1 h-[144px] flex flex-col justify-between">
          <div
            className="pointer-events-none absolute inset-0 flex flex-col justify-between py-1"
            aria-hidden="true"
          >
            <div className="border-t border-dashed border-[var(--divider-subtle)] w-full" />
            <div className="border-t border-dashed border-[var(--divider-subtle)] w-full" />
            <div className="border-t border-dashed border-[var(--divider-subtle)] w-full" />
          </div>

          <div className="relative z-10 grid grid-cols-5 gap-2 items-end h-full pt-1 pb-0.5">
            {series.map((point) => {
              const incPct =
                peakPoisha > 0
                  ? Math.round((point.incomePoisha / scaleMax) * 100)
                  : 0;
              const expPct =
                peakPoisha > 0
                  ? Math.round((point.expensePoisha / scaleMax) * 100)
                  : 0;

              return (
                <div
                  key={point.yearMonth}
                  className="h-full flex items-end justify-center gap-1.5"
                >
                  <motion.div
                    title={`${point.label} Income: ${formatPoisha(point.incomePoisha)}`}
                    className="w-3 tablet:w-3.5 rounded-t-sm"
                    initial={prefersReducedMotion ? false : { height: 0 }}
                    animate={{
                      height:
                        point.incomePoisha > 0
                          ? `${Math.max(4, incPct)}%`
                          : "3px",
                      opacity: point.incomePoisha > 0 ? 1 : 0.25,
                    }}
                    transition={SPRING_BAR}
                    style={{ backgroundColor: "var(--income-fg)" }}
                  />
                  <motion.div
                    title={`${point.label} Expenses: ${formatPoisha(point.expensePoisha)}`}
                    className="w-3 tablet:w-3.5 rounded-t-sm"
                    initial={prefersReducedMotion ? false : { height: 0 }}
                    animate={{
                      height:
                        point.expensePoisha > 0
                          ? `${Math.max(4, expPct)}%`
                          : "3px",
                      opacity: point.expensePoisha > 0 ? 1 : 0.25,
                    }}
                    transition={SPRING_BAR}
                    style={{ backgroundColor: "var(--expense-fg)" }}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="relative z-10 mt-3 pl-[54px] grid grid-cols-5 gap-1.5">
        {series.map((point) => {
          const isActive = point.yearMonth === activeMonth;
          return (
            <button
              key={point.yearMonth}
              type="button"
              onClick={() => onSelectMonth(point.yearMonth)}
              className={`artho-press py-1 px-1 rounded-lg text-[11px] font-semibold cursor-pointer whitespace-nowrap ${
                isActive
                  ? "artho-btn-primary"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-subtle)]"
              }`}
            >
              {point.label}
            </button>
          );
        })}
      </div>
    </section>
  );
};

/* -------------------------------------------------------------------------- */
/*  QuickActionsCard & GoalsComingSoonCard                                    */
/* -------------------------------------------------------------------------- */
interface QuickActionsCardProps {
  onAddIncome: () => void;
  onAddExpense: () => void;
  variant?: "column" | "mobile-row";
}

export const QuickActionsCard: React.FC<QuickActionsCardProps> = ({
  onAddIncome,
  onAddExpense,
  variant = "column",
}) => {
  if (variant === "mobile-row") {
    return (
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={onAddIncome}
          className="artho-card artho-card-interactive artho-press group rounded-2xl px-3.5 py-3 flex items-center gap-2.5 text-left cursor-pointer"
        >
          <span
            className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border transition-transform duration-200 group-hover:scale-105"
            style={{
              backgroundColor: "var(--income-soft)",
              borderColor: "var(--income-border)",
              color: "var(--income-fg)",
            }}
          >
            <Plus className="w-4 h-4" />
          </span>
          <span className="text-xs font-semibold text-[var(--text-primary)] whitespace-nowrap">
            Add Income
          </span>
        </button>

        <button
          type="button"
          onClick={onAddExpense}
          className="artho-card artho-card-interactive artho-press group rounded-2xl px-3.5 py-3 flex items-center gap-2.5 text-left cursor-pointer"
        >
          <span
            className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border transition-transform duration-200 group-hover:scale-105"
            style={{
              backgroundColor: "var(--expense-soft)",
              borderColor: "var(--expense-border)",
              color: "var(--expense-fg)",
            }}
          >
            <Plus className="w-4 h-4" />
          </span>
          <span className="text-xs font-semibold text-[var(--text-primary)] whitespace-nowrap">
            Add Expense
          </span>
        </button>
      </div>
    );
  }

  return (
    <section
      aria-label="Quick Actions"
      className="artho-card artho-card-interactive group relative rounded-2xl overflow-hidden"
    >
      <div aria-hidden="true" className="artho-card-sheen" />
      <div className="px-5 pt-4 pb-2">
        <h2 className="type-section-heading text-[var(--text-primary)]">
          Quick Actions
        </h2>
      </div>

      <div className="divide-y divide-[var(--divider-subtle)]">
        <button
          type="button"
          onClick={onAddIncome}
          className="artho-press w-full px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[var(--surface-subtle)] cursor-pointer"
        >
          <div className="flex items-center gap-3 min-w-0">
            <span
              className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border"
              style={{
                backgroundColor: "var(--income-soft)",
                borderColor: "var(--income-border)",
                color: "var(--income-fg)",
              }}
            >
              <ArrowDownLeft className="w-4 h-4" />
            </span>
            <span className="type-tx-title text-[var(--text-primary)]">
              Add Income
            </span>
          </div>
          <ChevronRight className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
        </button>

        <button
          type="button"
          onClick={onAddExpense}
          className="artho-press w-full px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[var(--surface-subtle)] cursor-pointer"
        >
          <div className="flex items-center gap-3 min-w-0">
            <span
              className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border"
              style={{
                backgroundColor: "var(--expense-soft)",
                borderColor: "var(--expense-border)",
                color: "var(--expense-fg)",
              }}
            >
              <ArrowUpRight className="w-4 h-4" />
            </span>
            <span className="type-tx-title text-[var(--text-primary)]">
              Add Expense
            </span>
          </div>
          <ChevronRight className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
        </button>
      </div>
    </section>
  );
};

interface GoalsComingSoonCardProps {
  goals?: SavingsGoalStub[];
  onOpenGoals?: () => void;
}

export const GoalsComingSoonCard: React.FC<GoalsComingSoonCardProps> = ({
  goals = [],
  onOpenGoals,
}) => {
  const [imgError, setImgError] = useState(false);
  const totalReservedPoisha = goals.reduce(
    (sum, g) => sum + (g.status !== "completed" ? g.allocatedMinorUnits : 0),
    0,
  );

  return (
    <section
      aria-label="Savings Goals"
      onClick={onOpenGoals}
      className={`artho-card artho-card-interactive group relative overflow-hidden rounded-2xl p-4 tablet:p-5 flex items-center gap-4 ${
        onOpenGoals ? "artho-press cursor-pointer" : ""
      }`}
    >
      <div aria-hidden="true" className="artho-card-sheen" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-white/40 dark:from-white/[0.05] to-transparent"
      />
      <div className="relative z-10 w-16 h-16 rounded-xl overflow-hidden shrink-0 border border-[var(--border-subtle)] bg-[var(--surface-subtle)] flex items-center justify-center">
        {!imgError ? (
          <img
            src={GHIBLI_GOALS_MEADOW}
            alt="Glass coin jar with tiny sprout in a sunlit meadow"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
          />
        ) : (
          <Target className="w-5 h-5 text-[var(--text-muted)]" />
        )}
      </div>

      <div className="relative z-10 min-w-0 flex-1">
        <p className="type-eyebrow text-[var(--income-fg)]">
          {goals.length} Active {goals.length === 1 ? "Goal" : "Goals"}
        </p>
        <h3 className="type-feature-title text-[var(--text-primary)] mt-1 flex items-center justify-between gap-2">
          <span>Savings Goals</span>
          {onOpenGoals && (
            <ArrowRight className="w-4 h-4 text-[var(--text-muted)] shrink-0 transition-transform duration-200 ease-out group-hover:translate-x-1 group-hover:text-[var(--accent-fg)]" />
          )}
        </h3>
        <p className="mt-1 type-body text-[var(--text-muted)]">
          {totalReservedPoisha > 0 ? (
            <>
              <span className="font-mono-tabular font-semibold text-[var(--income-fg)]">
                {formatPoisha(totalReservedPoisha)}
              </span>{" "}
              reserved across your goal jars.
            </>
          ) : (
            "Reserve money for laptops, travel, and planned goals."
          )}
        </p>
      </div>
    </section>
  );
};

/* -------------------------------------------------------------------------- */
/*  TransactionRow                                                            */
/* -------------------------------------------------------------------------- */
interface TransactionRowProps {
  transaction: TransactionRecord;
  onEdit: (tx: TransactionRecord) => void;
  onDelete?: (tx: TransactionRecord) => void;
  index?: number;
}

export const TransactionRow: React.FC<TransactionRowProps> = ({
  transaction,
  onEdit,
  onDelete,
}) => {
  const isIncome = transaction.type === "INCOME";

  return (
    <div className="flex items-center justify-between gap-3 py-3 px-2 rounded-xl hover:bg-[var(--surface-subtle)] transition-colors duration-150">
      <button
        type="button"
        onClick={() => onEdit(transaction)}
        className="artho-press flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer rounded-lg"
        aria-label={`Edit ${transaction.description}`}
      >
        <CategoryIcon
          category={transaction.category}
          type={transaction.type}
        />
        <div className="min-w-0 flex-1">
          <p className="type-tx-title text-[var(--text-primary)] truncate">
            {transaction.description}
          </p>
          <p className="type-meta text-[var(--text-muted)] truncate mt-0.5">
            {transaction.category} · {formatDisplayDate(transaction.dateIso)}
          </p>
        </div>
      </button>

      <div className="flex items-center gap-2 shrink-0">
        <span
          className="type-tx-amount whitespace-nowrap"
          style={{
            color: isIncome ? "var(--income-fg)" : "var(--expense-fg)",
          }}
        >
          {isIncome
            ? formatMultiCurrencyMinor(
                transaction.amountPoisha,
                transaction.currency,
                { showPlus: true },
              )
            : formatMultiCurrencyMinor(
                -transaction.amountPoisha,
                transaction.currency,
              )}
        </span>

        {onDelete && (
          <button
            type="button"
            onClick={() => onDelete(transaction)}
            aria-label={`Delete ${transaction.description}`}
            className="artho-press w-8 h-8 rounded-lg flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--expense-fg)] hover:bg-[var(--expense-soft)] cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};
