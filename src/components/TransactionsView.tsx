import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus, ReceiptText, Search, X } from "lucide-react";
import { TransactionRecord, TransactionType } from "../types/ledger";
import { DatePreset, TypeFilter } from "../utils/finance";
import { formatPoisha } from "../utils/money";
import { SPRING_TAB, SPRING_UI } from "../utils/motion";
import { AnimatedNumber } from "./AnimatedNumber";
import { TransactionRow } from "./DashboardCards";

export interface TransactionDeltaEvent {
  id: string;
  amountPoisha: number;
  type: TransactionType;
}

interface TransactionsViewProps {
  availableBalancePoisha: number;
  recentDeltas?: TransactionDeltaEvent[];
  filteredTransactions: TransactionRecord[];
  totalTransactionCount: number;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  typeFilter: TypeFilter;
  onTypeFilterChange: (t: TypeFilter) => void;
  datePreset: DatePreset;
  onDatePresetChange: (preset: DatePreset) => void;
  customStartDate: string;
  customEndDate: string;
  onCustomStartDateChange: (val: string) => void;
  onCustomEndDateChange: (val: string) => void;
  onResetFilters: () => void;
  onOpenAdd: () => void;
  onEditTransaction: (tx: TransactionRecord) => void;
  onRequestDelete: (tx: TransactionRecord) => void;
}

const TYPE_OPTIONS: Array<{ value: TypeFilter; label: string }> = [
  { value: "ALL", label: "All" },
  { value: "INCOME", label: "Income" },
  { value: "EXPENSE", label: "Expenses" },
];

const DATE_PRESETS: Array<{ value: DatePreset; label: string }> = [
  { value: "ALL", label: "All Time" },
  { value: "THIS_MONTH", label: "This Month" },
  { value: "LAST_30_DAYS", label: "Last 30 Days" },
  { value: "CUSTOM", label: "Custom Range" },
];

export const TransactionsView: React.FC<TransactionsViewProps> = ({
  availableBalancePoisha,
  recentDeltas = [],
  filteredTransactions,
  totalTransactionCount,
  searchQuery,
  onSearchChange,
  typeFilter,
  onTypeFilterChange,
  datePreset,
  onDatePresetChange,
  customStartDate,
  customEndDate,
  onCustomStartDateChange,
  onCustomEndDateChange,
  onResetFilters,
  onOpenAdd,
  onEditTransaction,
  onRequestDelete,
}) => {
  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    typeFilter !== "ALL" ||
    datePreset !== "ALL";

  const filteredNetPoisha = filteredTransactions.reduce((sum, tx) => {
    return sum + (tx.type === "INCOME" ? tx.amountPoisha : -tx.amountPoisha);
  }, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col tablet:flex-row tablet:items-center justify-between gap-3">
        <div>
          <h1 className="type-page-title text-[var(--text-primary)]">
            Transaction History
          </h1>
          <p className="type-label text-[var(--text-muted)] mt-1">
            Showing{" "}
            <span className="font-mono-tabular font-semibold text-[var(--text-primary)]">
              {filteredTransactions.length}
            </span>{" "}
            of{" "}
            <span className="font-mono-tabular font-semibold text-[var(--text-primary)]">
              {totalTransactionCount}
            </span>{" "}
            {totalTransactionCount === 1 ? "entry" : "entries"}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenAdd}
          className="artho-btn-primary artho-press self-start tablet:self-auto inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Transaction</span>
        </button>
      </div>

      {/* Filters Card */}
      <section
        aria-label="Filter transactions"
        className="artho-card rounded-2xl p-4 tablet:p-5 space-y-4"
      >
        <div className="flex flex-col desktop:flex-row gap-3 desktop:items-center justify-between">
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search by description or category..."
              aria-label="Filter transactions by search"
              className="artho-input w-full pl-9 pr-9 py-2 rounded-xl text-sm placeholder:text-[var(--text-muted)]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                aria-label="Clear search"
                className="artho-press absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-md flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div
            role="group"
            aria-label="Transaction type filter"
            className="inline-flex items-center p-1 rounded-xl border self-start"
            style={{
              backgroundColor: "var(--surface-subtle)",
              borderColor: "var(--border-subtle)",
            }}
          >
            {TYPE_OPTIONS.map((opt) => {
              const active = typeFilter === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onTypeFilterChange(opt.value)}
                  className="artho-press relative px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  {active && (
                    <motion.span
                      layoutId="tx-type-filter-pill"
                      transition={SPRING_TAB}
                      className="artho-glass-chip absolute inset-0 rounded-lg"
                    />
                  )}
                  <span
                    className={`relative z-10 transition-colors ${
                      active
                        ? "text-[var(--text-primary)]"
                        : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {opt.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Date Presets + Custom Range */}
        <div className="flex flex-wrap items-center gap-2">
          {DATE_PRESETS.map((preset) => {
            const active = datePreset === preset.value;
            return (
              <button
                key={preset.value}
                type="button"
                onClick={() => onDatePresetChange(preset.value)}
                className={`artho-press relative px-3.5 py-1.5 rounded-xl text-xs font-medium border transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                  active
                    ? "border-transparent text-white"
                    : "border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-subtle)]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="tx-date-preset-pill"
                    transition={SPRING_TAB}
                    className="artho-btn-primary absolute inset-0 rounded-xl"
                  />
                )}
                <span className="relative z-10">{preset.label}</span>
              </button>
            );
          })}

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="artho-press ml-auto text-xs font-semibold text-[var(--accent-fg)] hover:underline cursor-pointer"
            >
              Reset filters
            </button>
          )}
        </div>

        {datePreset === "CUSTOM" && (
          <div className="grid grid-cols-1 tablet:grid-cols-2 gap-3 pt-1">
            <div>
              <label
                htmlFor="filter-start-date"
                className="block text-xs font-medium text-[var(--text-muted)] mb-1"
              >
                From Date
              </label>
              <input
                id="filter-start-date"
                type="date"
                value={customStartDate}
                onChange={(e) => onCustomStartDateChange(e.target.value)}
                className="artho-input w-full px-3 py-2 rounded-xl text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="filter-end-date"
                className="block text-xs font-medium text-[var(--text-muted)] mb-1"
              >
                To Date
              </label>
              <input
                id="filter-end-date"
                type="date"
                value={customEndDate}
                onChange={(e) => onCustomEndDateChange(e.target.value)}
                className="artho-input w-full px-3 py-2 rounded-xl text-sm"
              />
            </div>
          </div>
        )}
      </section>

      {/* Live BALANCE + Staggered Transactions List */}
      <section
        aria-label="Transactions list"
        className="artho-card rounded-2xl p-4 tablet:p-5 space-y-4"
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[var(--divider-subtle)]">
          <div>
            <p className="type-eyebrow text-[var(--text-muted)]">BALANCE</p>
            <AnimatedNumber
              valuePoisha={availableBalancePoisha}
              data-testid="transactions-live-balance"
              className="block mt-1 text-[26px] tablet:text-[30px] font-bold tracking-tight text-[var(--text-primary)] font-mono-tabular leading-tight"
            />
          </div>

          <div className="flex flex-col items-end gap-1 min-h-[42px] justify-center">
            <AnimatePresence initial={false}>
              {recentDeltas.length > 0 ? (
                recentDeltas.map((delta) => {
                  const isIncome = delta.type === "INCOME";
                  return (
                    <motion.span
                      key={delta.id}
                      initial={{ opacity: 0, y: 12, scale: 0.9 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -12, scale: 0.92 }}
                      transition={SPRING_UI}
                      className="text-xs font-semibold font-mono-tabular px-2 py-0.5 rounded-lg border"
                      style={{
                        backgroundColor: isIncome
                          ? "var(--income-soft)"
                          : "var(--expense-soft)",
                        borderColor: isIncome
                          ? "var(--income-border)"
                          : "var(--expense-border)",
                        color: isIncome
                          ? "var(--income-fg)"
                          : "var(--expense-fg)",
                      }}
                    >
                      {isIncome
                        ? formatPoisha(delta.amountPoisha, { showPlus: true })
                        : formatPoisha(-delta.amountPoisha)}
                    </motion.span>
                  );
                })
              ) : filteredTransactions.length > 0 ? (
                <span
                  className="text-xs font-semibold font-mono-tabular"
                  style={{
                    color:
                      filteredNetPoisha >= 0
                        ? "var(--income-fg)"
                        : "var(--expense-fg)",
                  }}
                >
                  Net{" "}
                  {filteredNetPoisha >= 0
                    ? formatPoisha(filteredNetPoisha, { showPlus: true })
                    : formatPoisha(filteredNetPoisha)}
                </span>
              ) : null}
            </AnimatePresence>
          </div>
        </div>

        {filteredTransactions.length === 0 ? (
          <div className="py-10 text-center space-y-3">
            <div className="w-10 h-10 rounded-xl mx-auto flex items-center justify-center bg-[var(--surface-subtle)] text-[var(--text-muted)]">
              <ReceiptText className="w-5 h-5" />
            </div>
            <div className="max-w-sm mx-auto">
              <p className="type-feature-title text-[var(--text-primary)]">
                {totalTransactionCount === 0
                  ? "No entries recorded"
                  : "No matching transactions"}
              </p>
              <p className="type-body text-[var(--text-muted)] mt-1">
                {totalTransactionCount === 0
                  ? "Add an income or expense entry to begin."
                  : "Adjust your search query, type filter, or date range."}
              </p>
            </div>
            {totalTransactionCount === 0 ? (
              <button
                type="button"
                onClick={onOpenAdd}
                className="artho-btn-primary artho-press inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Transaction</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onResetFilters}
                className="artho-glass-chip artho-press inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
              >
                <span>Clear Filters</span>
              </button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-[var(--divider-subtle)]">
            <AnimatePresence initial={false} mode="popLayout">
              {filteredTransactions.map((tx, idx) => (
                <TransactionRow
                  key={tx.id}
                  transaction={tx}
                  index={idx}
                  onEdit={onEditTransaction}
                  onDelete={onRequestDelete}
                />
              ))}
            </AnimatePresence>
          </div>
        )}
      </section>
    </div>
  );
};
