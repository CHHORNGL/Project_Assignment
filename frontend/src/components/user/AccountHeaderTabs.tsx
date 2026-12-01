import React from "react";
import { MonitorSmartphone, SlidersHorizontal, UserCircle } from "lucide-react";
import type { LanguageCode } from "@/types/app";
import { cn } from "@/lib/utils";

export type AccountTabKey = "profile" | "settings" | "activity";

interface AccountHeaderTabsProps {
  active: AccountTabKey;
  lang: LanguageCode;
  profileUrl: string;
  settingsUrl: string;
  loginActivityUrl: string;
  twoFactorEnabled?: boolean;
}

/**
 * Segmented navigation bar linking Profile & Security, Preferences, and Devices & Sessions.
 */
export function AccountHeaderTabs({
  active,
  lang,
  profileUrl,
  settingsUrl,
  loginActivityUrl,
  twoFactorEnabled,
}: AccountHeaderTabsProps) {
  const isKhmer = lang === "km";

  const tabs: Array<{
    key: AccountTabKey;
    label: string;
    href: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    {
      key: "profile",
      label: isKhmer ? "ប្រវត្តិរូប" : "Profile",
      href: profileUrl,
      icon: UserCircle,
    },
    {
      key: "settings",
      label: isKhmer ? "ការកំណត់" : "Preferences",
      href: settingsUrl,
      icon: SlidersHorizontal,
    },
    {
      key: "activity",
      label: isKhmer ? "ឧបករណ៍" : "Devices",
      href: loginActivityUrl,
      icon: MonitorSmartphone,
    },
  ];

  return (
    <div
      style={{ ["--stagger" as string]: 0 }}
      className="ai-stagger mx-auto mb-6 flex w-full max-w-3xl flex-col gap-3 border-b border-neutral-200/80 pb-5 dark:border-neutral-800/80 sm:flex-row sm:items-center sm:justify-between"
    >
      <nav
        aria-label={isKhmer ? "ការរុករកគណនី" : "Account sections"}
        className="grid w-full grid-cols-3 gap-0.5 rounded-lg border border-neutral-200/90 bg-neutral-100/80 p-0.5 dark:border-neutral-800 dark:bg-neutral-900 sm:w-auto sm:min-w-[320px]"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = tab.key === active;
          return (
            <a
              key={tab.key}
              href={tab.href}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "flex h-8 items-center justify-center gap-1.5 rounded-md px-3 text-xs font-medium transition-all duration-150",
                isActive
                  ? "bg-white font-semibold text-neutral-950 shadow-[0_1px_2px_rgba(0,0,0,0.06)] ring-1 ring-neutral-200/70 dark:bg-neutral-800 dark:text-white dark:ring-neutral-700"
                  : "text-neutral-500 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white",
              )}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{tab.label}</span>
            </a>
          );
        })}
      </nav>

      {typeof twoFactorEnabled === "boolean" && (
        <div
          className={cn(
            "inline-flex shrink-0 items-center justify-center gap-1.5 self-start rounded-full border px-2.5 py-1 text-[11px] font-medium sm:self-auto",
            twoFactorEnabled
              ? "border-emerald-200/80 bg-emerald-50/70 text-emerald-800 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-300"
              : "border-amber-200/80 bg-amber-50/70 text-amber-800 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-300",
          )}
        >
          <span
            className={cn(
              "h-1.5 w-1.5 rounded-full",
              twoFactorEnabled ? "bg-emerald-500" : "bg-amber-500",
            )}
            aria-hidden="true"
          />
          <span>
            {twoFactorEnabled
              ? isKhmer
                ? "2FA សកម្ម"
                : "2FA Active"
              : isKhmer
                ? "2FA បានបិទ"
                : "2FA Off"}
          </span>
        </div>
      )}
    </div>
  );
}

/**
 * Formats an ISO or RFC timestamp safely into a readable local date/time label.
 */
export function formatAccountTimestamp(raw?: string | null): string {
  if (!raw) return "—";
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return raw;
  return parsed.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
