import React from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export type AccountTone = "blue" | "emerald" | "amber" | "slate" | "rose";

export const ACCOUNT_TONE_CLASSES: Record<AccountTone, string> = {
  blue: "border-neutral-200/90 bg-neutral-50 text-neutral-700 dark:border-neutral-800 dark:bg-neutral-800/80 dark:text-neutral-200",
  emerald:
    "border-emerald-200/80 bg-emerald-50/70 text-emerald-700 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-300",
  amber:
    "border-amber-200/80 bg-amber-50/70 text-amber-700 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-300",
  slate:
    "border-neutral-200/90 bg-neutral-50 text-neutral-600 dark:border-neutral-800 dark:bg-neutral-800/70 dark:text-neutral-300",
  rose: "border-rose-200/80 bg-rose-50/70 text-rose-700 dark:border-rose-500/25 dark:bg-rose-500/10 dark:text-rose-300",
};

/**
 * Quiet uppercase section label rendered above grouped account cards.
 */
export function MobileSectionLabel({
  children,
  right,
}: {
  children: React.ReactNode;
  right?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between px-1 pb-2">
      <h2 className="font-mono text-[11px] font-medium uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
        {children}
      </h2>
      {right}
    </div>
  );
}

/**
 * Editorial hairline card container for account sections.
 */
export function AccountSectionCard({
  title,
  subtitle,
  icon,
  tone = "slate",
  action,
  delayIndex = 0,
  children,
  className,
}: {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  icon?: React.ReactNode;
  tone?: AccountTone;
  action?: React.ReactNode;
  delayIndex?: number;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      style={{ ["--stagger" as string]: delayIndex }}
      className={cn(
        "ai-stagger overflow-hidden rounded-2xl border border-neutral-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:border-neutral-800 dark:bg-neutral-900/75 dark:shadow-none",
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200/80 px-4 py-3.5 dark:border-neutral-800 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          {icon && (
            <div
              className={cn(
                "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border",
                ACCOUNT_TONE_CLASSES[tone],
              )}
            >
              {icon}
            </div>
          )}
          <div className="min-w-0">
            <h3 className="font-display text-sm font-semibold tracking-tight text-neutral-950 dark:text-white">
              {title}
            </h3>
            {subtitle && (
              <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">{subtitle}</p>
            )}
          </div>
        </div>
        {action && <div className="flex shrink-0 items-center gap-2">{action}</div>}
      </div>
      <div className="p-4 sm:p-5">{children}</div>
    </section>
  );
}

/**
 * Clean toggle switch shared between form checkboxes and instant async security switches.
 */
export function AccountSwitch({
  checked,
  disabled = false,
  busy = false,
  label,
  name,
  value = "y",
  onChange,
  onClick,
}: {
  checked: boolean;
  disabled?: boolean;
  busy?: boolean;
  label: string;
  name?: string;
  value?: string;
  onChange?: (next: boolean) => void;
  onClick?: () => void;
}) {
  const track = (
    <span
      className={cn(
        "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors duration-200",
        checked
          ? "border-emerald-600 bg-emerald-600 dark:border-emerald-500 dark:bg-emerald-500"
          : "border-neutral-300 bg-neutral-200 dark:border-neutral-700 dark:bg-neutral-800",
        disabled && "opacity-60",
      )}
    >
      <span
        className={cn(
          "inline-flex h-4 w-4 transform items-center justify-center rounded-full bg-white shadow-sm transition-transform duration-200",
          checked ? "translate-x-[22px]" : "translate-x-[3px]",
        )}
      >
        {busy && <Loader2 className="h-2.5 w-2.5 animate-spin text-emerald-600" />}
      </span>
    </span>
  );

  if (name) {
    return (
      <span className="relative inline-flex cursor-pointer items-center">
        <input
          type="checkbox"
          name={name}
          value={value}
          checked={checked}
          disabled={disabled}
          aria-label={label}
          onChange={(e) => onChange?.(e.target.checked)}
          className="peer sr-only"
        />
        <span className="rounded-full peer-focus-visible:ring-2 peer-focus-visible:ring-neutral-900/20 dark:peer-focus-visible:ring-white/25">
          {track}
        </span>
      </span>
    );
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled || busy}
      onClick={onClick}
      className="inline-flex cursor-pointer items-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900/20 disabled:cursor-not-allowed dark:focus-visible:ring-white/25"
    >
      {track}
    </button>
  );
}
