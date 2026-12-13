import React from "react";
import { motion } from "framer-motion";
import { SPRING_TAB } from "../../utils/motion";
import { SettingsSectionId } from "./settingsConfig";

interface SettingsPageLayoutProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

/**
 * Clean, single-focus Settings layout without redundant sub-navigation rails.
 */
export const SettingsPageLayout: React.FC<SettingsPageLayoutProps> = ({
  title,
  subtitle,
  children,
}) => {
  return (
    <div className="max-w-[740px] space-y-5 tablet:space-y-6">
      <header className="space-y-1">
        <h1 className="type-page-title text-[var(--text-primary)]">{title}</h1>
        <p className="type-body text-[var(--text-muted)]">{subtitle}</p>
      </header>

      <div className="space-y-5 tablet:space-y-6">{children}</div>
    </div>
  );
};

interface SettingsGroupProps {
  id: SettingsSectionId;
  title?: string;
  children: React.ReactNode;
}

export const SettingsGroup: React.FC<SettingsGroupProps> = ({
  id,
  title,
  children,
}) => {
  const headingId = `settings-group-${id}`;

  return (
    <section
      id={id}
      aria-labelledby={title ? headingId : undefined}
      className="space-y-2.5"
    >
      {title && (
        <h2
          id={headingId}
          className="px-1 type-eyebrow text-[var(--text-muted)]"
        >
          {title}
        </h2>
      )}

      <div className="artho-card rounded-2xl divide-y divide-[var(--divider-subtle)] overflow-hidden">
        {children}
      </div>
    </section>
  );
};

interface SettingsRowProps {
  title: string;
  description?: string;
  htmlFor?: string;
  layout?: "inline" | "stacked";
  children: React.ReactNode;
}

/**
 * Individual setting row inside a SettingsGroup.
 * Stacks cleanly for narrow mobile widths while staying aligned on desktop.
 */
export const SettingsRow: React.FC<SettingsRowProps> = ({
  title,
  description,
  htmlFor,
  layout = "inline",
  children,
}) => {
  const LabelTag = htmlFor ? "label" : "span";

  if (layout === "stacked") {
    return (
      <div className="p-4 tablet:px-5 tablet:py-4 space-y-3">
        <div className="space-y-0.5">
          <LabelTag
            {...(htmlFor ? { htmlFor } : {})}
            className="block type-tx-title text-[var(--text-primary)]"
          >
            {title}
          </LabelTag>
          {description && (
            <p className="type-body text-[var(--text-muted)]">{description}</p>
          )}
        </div>
        <div>{children}</div>
      </div>
    );
  }

  return (
    <div className="p-4 tablet:px-5 tablet:py-4 flex flex-col gap-3.5 tablet:flex-row tablet:items-center tablet:justify-between tablet:gap-6">
      <div className="min-w-0 space-y-0.5">
        <LabelTag
          {...(htmlFor ? { htmlFor } : {})}
          className="block type-tx-title text-[var(--text-primary)]"
        >
          {title}
        </LabelTag>
        {description && (
          <p className="type-body text-[var(--text-muted)]">{description}</p>
        )}
      </div>

      <div className="shrink-0 w-full tablet:w-auto">{children}</div>
    </div>
  );
};

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
}

interface SettingsSegmentedControlProps<T extends string> {
  ariaLabel: string;
  value: T;
  options: readonly SegmentedOption<T>[];
  onChange: (value: T) => void;
}

export function SettingsSegmentedControl<T extends string>({
  ariaLabel,
  value,
  options,
  onChange,
}: SettingsSegmentedControlProps<T>) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className="grid grid-cols-2 tablet:inline-flex items-center p-1 rounded-xl border gap-1 w-full tablet:w-auto"
      style={{
        backgroundColor: "var(--surface-subtle)",
        borderColor: "var(--border-subtle)",
      }}
    >
      {options.map((opt) => {
        const active = value === opt.value;
        const Icon = opt.icon;
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(opt.value)}
            className={`artho-press relative min-h-[40px] tablet:min-h-[34px] px-3.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
              active
                ? "text-[var(--text-primary)]"
                : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            }`}
          >
            {active && (
              <motion.span
                layoutId="settings-segmented-pill"
                transition={SPRING_TAB}
                className="artho-glass-chip absolute inset-0 rounded-lg"
              />
            )}
            <span className="relative z-10 inline-flex items-center gap-1.5">
              {Icon && <Icon className="w-3.5 h-3.5 shrink-0" />}
              <span>{opt.label}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
