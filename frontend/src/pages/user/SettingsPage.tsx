import React, { useState } from "react";
import {
  Check,
  ChevronRight,
  Cpu,
  Globe2,
  Laptop,
  MapPin,
  MonitorSmartphone,
  Moon,
  Palette,
  Save,
  ShieldCheck,
  Smartphone,
  Sun,
  UserCircle,
} from "lucide-react";
import type { AppBootstrap, LoginActivityEntry, ThemeMode } from "@/types/app";
import { WorkspaceShell } from "@/components/layout/WorkspaceShell";
import { AccountHeaderTabs, formatAccountTimestamp } from "@/components/user/AccountHeaderTabs";
import {
  ACCOUNT_TONE_CLASSES,
  AccountSectionCard,
  AccountSwitch,
  MobileSectionLabel,
} from "@/components/user/AccountPrimitives";
import { useTheme } from "@/context/ThemeContext";
import { buildNavSections } from "@/lib/navigation";
import { cn } from "@/lib/utils";

interface SettingsData {
  submitUrl: string;
  loginActivityUrl: string;
  profileUrl: string;
  theme: ThemeMode;
  twoFactorEnabled: boolean;
  recentActivities: LoginActivityEntry[];
}

function ThemeMiniPreview({ mode }: { mode: ThemeMode }) {
  if (mode === "light") {
    return (
      <div
        aria-hidden="true"
        className="flex h-16 w-full overflow-hidden rounded-lg border border-neutral-200/90 bg-[#fafafa]"
      >
        <div className="w-6 border-r border-neutral-200/80 bg-white p-1.5">
          <div className="mb-1.5 h-1.5 w-3 rounded-full bg-neutral-900" />
          <div className="space-y-1">
            <div className="h-1 w-full rounded bg-neutral-300" />
            <div className="h-1 w-3/4 rounded bg-neutral-200" />
          </div>
        </div>
        <div className="flex-1 p-2">
          <div className="mb-1.5 flex items-center justify-between">
            <div className="h-1.5 w-8 rounded-full bg-neutral-300" />
            <div className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <div className="h-6 rounded border border-neutral-200/90 bg-white" />
            <div className="h-6 rounded border border-neutral-200/90 bg-white" />
          </div>
        </div>
      </div>
    );
  }

  if (mode === "dark") {
    return (
      <div
        aria-hidden="true"
        className="flex h-16 w-full overflow-hidden rounded-lg border border-neutral-800 bg-[#09090b]"
      >
        <div className="w-6 border-r border-neutral-800 bg-neutral-900 p-1.5">
          <div className="mb-1.5 h-1.5 w-3 rounded-full bg-white" />
          <div className="space-y-1">
            <div className="h-1 w-full rounded bg-neutral-700" />
            <div className="h-1 w-3/4 rounded bg-neutral-800" />
          </div>
        </div>
        <div className="flex-1 p-2">
          <div className="mb-1.5 flex items-center justify-between">
            <div className="h-1.5 w-8 rounded-full bg-neutral-700" />
            <div className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <div className="h-6 rounded border border-neutral-800 bg-neutral-900" />
            <div className="h-6 rounded border border-neutral-800 bg-neutral-900" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="grid h-16 w-full grid-cols-2 overflow-hidden rounded-lg border border-neutral-200/90 dark:border-neutral-700"
    >
      <div className="border-r border-neutral-200/80 bg-[#fafafa] p-2 dark:border-neutral-700">
        <div className="mb-1.5 h-1.5 w-5 rounded-full bg-neutral-900" />
        <div className="h-6 rounded border border-neutral-200/90 bg-white" />
      </div>
      <div className="bg-[#09090b] p-2">
        <div className="mb-1.5 flex justify-end">
          <div className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
        </div>
        <div className="h-6 rounded border border-neutral-800 bg-neutral-900" />
      </div>
    </div>
  );
}

export default function SettingsPage({ bootstrap }: { bootstrap: AppBootstrap<SettingsData> }) {
  const isKhmer = bootstrap.lang === "km";
  const d = bootstrap.data;
  const { setTheme } = useTheme();
  const [selectedTheme, setSelectedTheme] = useState<ThemeMode>(d.theme || "system");
  const [twoFactor, setTwoFactor] = useState(d.twoFactorEnabled);

  const themeOptions: Array<{
    value: ThemeMode;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    {
      value: "light",
      label: isKhmer ? "ពន្លឺ (Light)" : "Light",
      icon: Sun,
    },
    {
      value: "dark",
      label: isKhmer ? "ងងឹត (Dark)" : "Dark",
      icon: Moon,
    },
    {
      value: "system",
      label: isKhmer ? "ស្វ័យប្រវត្តិ" : "System",
      icon: Laptop,
    },
  ];

  const languageOptions = [
    {
      code: "en" as const,
      name: "English (US)",
      subtitle: isKhmer ? "ភាសាអន្តរជាតិស្តង់ដារ" : "Standard platform interface",
      flagClass: "fi-us",
      href: bootstrap.urls.updateLanguageEn || "#",
    },
    {
      code: "km" as const,
      name: "ភាសាខ្មែរ (Khmer)",
      subtitle: isKhmer ? "ចំណុចប្រទាក់ជាភាសាខ្មែរពេញលេញ" : "Full Khmer localization",
      flagClass: "fi-kh",
      href: bootstrap.urls.updateLanguageKm || "#",
    },
  ];

  const activeThemeLabel =
    themeOptions.find((t) => t.value === selectedTheme)?.label || selectedTheme;

  const surfaceClass =
    "rounded-2xl border border-neutral-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:border-neutral-800 dark:bg-neutral-900/75 dark:shadow-none";

  return (
    <WorkspaceShell
      bootstrap={bootstrap}
      navSections={buildNavSections(bootstrap)}
      pageTitle={bootstrap.ui.pageTitle}
      pageSubtitle={bootstrap.ui.pageSubtitle}
      headerActions={
        <a
          href={d.profileUrl}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-neutral-200/90 bg-white px-3 text-xs font-medium text-neutral-800 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-colors hover:border-neutral-300 hover:bg-neutral-50 hover:text-neutral-950 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:border-neutral-700 dark:hover:bg-neutral-800"
        >
          <UserCircle className="h-3.5 w-3.5 text-neutral-500 dark:text-neutral-400" />
          <span className="hidden sm:inline">{isKhmer ? "ប្រវត្តិរូប" : "Profile"}</span>
        </a>
      }
    >
      <AccountHeaderTabs
        active="settings"
        lang={bootstrap.lang}
        profileUrl={d.profileUrl}
        settingsUrl={bootstrap.urls.settings || "/users/settings"}
        loginActivityUrl={d.loginActivityUrl}
        twoFactorEnabled={twoFactor}
      />

      <div className="mx-auto w-full max-w-3xl space-y-6 pb-4">
        <form method="post" action={d.submitUrl} className="space-y-6">
          <input type="hidden" name="csrf_token" value={bootstrap.csrfToken} />

          {/* Appearance Picker */}
          <div>
            <MobileSectionLabel>
              {isKhmer ? "រចនាប័ទ្មបង្ហាញ" : "Appearance"}
            </MobileSectionLabel>
            <AccountSectionCard
              delayIndex={1}
              tone="slate"
              icon={<Palette className="h-4 w-4" />}
              title={isKhmer ? "រចនាប័ទ្មពណ៌ (Theme)" : "Interface Theme"}
              subtitle={
                isKhmer
                  ? "ប្តូរភ្លាមៗ និងរក្សាទុកឆ្លងឧបករណ៍"
                  : "Live preview across your signed-in devices"
              }
              action={
                <span className="rounded-md bg-neutral-100 px-2 py-0.5 text-[11px] font-medium text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300">
                  {activeThemeLabel}
                </span>
              }
            >
              <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                {themeOptions.map((opt) => {
                  const Icon = opt.icon;
                  const active = selectedTheme === opt.value;
                  return (
                    <label
                      key={opt.value}
                      className={cn(
                        "flex cursor-pointer flex-col gap-2.5 rounded-xl border p-2.5 transition-colors",
                        active
                          ? "border-neutral-900 bg-neutral-50/90 ring-1 ring-neutral-900/10 dark:border-neutral-200 dark:bg-neutral-800/80 dark:ring-white/15"
                          : "border-neutral-200/90 bg-white hover:border-neutral-300 hover:bg-neutral-50/60 dark:border-neutral-800 dark:bg-neutral-900/50 dark:hover:border-neutral-700",
                      )}
                    >
                      <input
                        type="radio"
                        name="theme"
                        value={opt.value}
                        checked={active}
                        onChange={() => {
                          setSelectedTheme(opt.value);
                          void setTheme(opt.value);
                        }}
                        className="sr-only"
                      />
                      <ThemeMiniPreview mode={opt.value} />
                      <div className="flex items-center justify-between gap-1 px-0.5">
                        <span className="inline-flex items-center gap-1.5 truncate text-xs font-medium text-neutral-900 dark:text-neutral-100">
                          <Icon
                            className={cn(
                              "h-3.5 w-3.5 shrink-0",
                              active
                                ? "text-neutral-950 dark:text-white"
                                : "text-neutral-400 dark:text-neutral-500",
                            )}
                          />
                          <span className="truncate">{opt.label}</span>
                        </span>
                        {active && (
                          <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-neutral-900 text-white dark:bg-white dark:text-neutral-950">
                            <Check className="h-2.5 w-2.5" strokeWidth={3} />
                          </span>
                        )}
                      </div>
                    </label>
                  );
                })}
              </div>
            </AccountSectionCard>
          </div>

          {/* Language Picker */}
          <div>
            <MobileSectionLabel>
              {isKhmer ? "ភាសាប្រព័ន្ធ" : "Display Language"}
            </MobileSectionLabel>
            <div className={cn(surfaceClass, "divide-y divide-neutral-200/80 overflow-hidden dark:divide-neutral-800")}>
              {languageOptions.map((item) => {
                const isSelected = bootstrap.lang === item.code;
                return (
                  <a
                    key={item.code}
                    href={item.href}
                    className="flex items-center justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-neutral-50/80 dark:hover:bg-neutral-800/40 sm:px-5"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className={cn(
                          "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border",
                          ACCOUNT_TONE_CLASSES.slate,
                        )}
                      >
                        <Globe2 className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            className={`fi ${item.flagClass} h-3.5 w-5 shrink-0 rounded-[2px] border border-neutral-200/70`}
                            aria-hidden="true"
                          />
                          <p className="truncate text-sm font-semibold text-neutral-950 dark:text-white">
                            {item.name}
                          </p>
                        </div>
                        <p className="mt-0.5 truncate text-xs text-neutral-500 dark:text-neutral-400">
                          {item.subtitle}
                        </p>
                      </div>
                    </div>
                    {isSelected ? (
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-neutral-900 text-white dark:bg-white dark:text-neutral-950">
                        <Check className="h-3 w-3" strokeWidth={2.5} />
                      </span>
                    ) : (
                      <span className="h-5 w-5 shrink-0 rounded-full border border-neutral-300 dark:border-neutral-700" />
                    )}
                  </a>
                );
              })}
            </div>
          </div>

          {/* Two-Factor Toggle */}
          <div>
            <MobileSectionLabel>
              {isKhmer ? "សុវត្ថិភាពពេលចូលគណនី" : "Sign-In Protection"}
            </MobileSectionLabel>
            <div className={cn(surfaceClass, "overflow-hidden")}>
              <label className="flex cursor-pointer items-center justify-between gap-3 px-4 py-4 sm:px-5">
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className={cn(
                      "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border",
                      twoFactor ? ACCOUNT_TONE_CLASSES.emerald : ACCOUNT_TONE_CLASSES.slate,
                    )}
                  >
                    <ShieldCheck className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-neutral-950 dark:text-white">
                      {isKhmer ? "ការផ្ទៀងផ្ទាត់ ២ ជាន់ (2FA Email OTP)" : "Two-Factor Email OTP"}
                    </p>
                    <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
                      {isKhmer
                        ? "ទាមទារកូដ OTP តាមអ៊ីមែលនៅពេលចូលពីឧបករណ៍ថ្មី"
                        : "Require a one-time email verification code on new sign-ins"}
                    </p>
                  </div>
                </div>
                <AccountSwitch
                  name="two_factor_enabled"
                  value="y"
                  checked={twoFactor}
                  label={isKhmer ? "បើក ឬបិទ 2FA OTP" : "Toggle Two-Factor Email Verification"}
                  onChange={setTwoFactor}
                />
              </label>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="diag-primary-button h-10 w-full px-5 sm:w-auto"
            >
              <Save className="h-3.5 w-3.5" />
              <span>{isKhmer ? "រក្សាទុកការកំណត់" : "Save Preferences"}</span>
            </button>
          </div>
        </form>

        {/* Runtime Summary & Recent Login Devices */}
        <div>
          <MobileSectionLabel>
            {isKhmer ? "ទិដ្ឋភាពទូទៅ និងឧបករណ៍" : "Configuration & Devices"}
          </MobileSectionLabel>
          <div className={cn(surfaceClass, "overflow-hidden")}>
            <dl className="divide-y divide-neutral-200/80 px-4 text-xs dark:divide-neutral-800 sm:px-5">
              <div className="flex items-center justify-between py-3">
                <dt className="text-neutral-500 dark:text-neutral-400">
                  {isKhmer ? "រចនាប័ទ្ម" : "Active Theme"}
                </dt>
                <dd className="font-semibold text-neutral-950 dark:text-white">{activeThemeLabel}</dd>
              </div>
              <div className="flex items-center justify-between py-3">
                <dt className="text-neutral-500 dark:text-neutral-400">
                  {isKhmer ? "ភាសា" : "Interface Language"}
                </dt>
                <dd className="font-semibold text-neutral-950 dark:text-white">
                  {isKhmer ? "ភាសាខ្មែរ" : "English (US)"}
                </dd>
              </div>
              <div className="flex items-center justify-between py-3">
                <dt className="inline-flex items-center gap-1.5 text-neutral-500 dark:text-neutral-400">
                  <Cpu className="h-3.5 w-3.5 text-neutral-400" />
                  <span>{isKhmer ? "ប្រព័ន្ធ AI" : "AI Engine"}</span>
                </dt>
                <dd className="font-mono text-xs font-medium text-neutral-900 dark:text-neutral-100">
                  Agri-System AI
                </dd>
              </div>
            </dl>

            <div className="border-t border-neutral-200/80 p-4 dark:border-neutral-800 sm:p-5">
              <div className="mb-3 flex items-center justify-between">
                <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-neutral-400">
                  {isKhmer ? "ឧបករណ៍ចូលថ្មីៗ" : "Recent Logins"}
                </p>
                <a
                  href={d.loginActivityUrl}
                  className="inline-flex items-center gap-0.5 text-xs font-medium text-neutral-600 transition-colors hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
                >
                  <span>{isKhmer ? "មើលទាំងអស់" : "Manage all"}</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </a>
              </div>

              {d.recentActivities.length === 0 ? (
                <p className="rounded-xl border border-dashed border-neutral-300 bg-neutral-50/50 py-5 text-center text-xs text-neutral-500 dark:border-neutral-800 dark:bg-neutral-950/40 dark:text-neutral-400">
                  {isKhmer ? "មិនទាន់មានទិន្នន័យសម័យចូលទេ។" : "No login sessions recorded yet."}
                </p>
              ) : (
                <ul className="divide-y divide-neutral-200/80 overflow-hidden rounded-xl border border-neutral-200/80 dark:divide-neutral-800 dark:border-neutral-800">
                  {d.recentActivities.map((act) => {
                    const isMobile = (act.device_type || "").toLowerCase().includes("mobile");
                    const DeviceIcon = isMobile
                      ? Smartphone
                      : act.device_type
                        ? Laptop
                        : MonitorSmartphone;
                    const isCurrent = Boolean(act.is_current ?? act.current);
                    const deviceName = act.device_name || act.device_type || "Device";
                    const osName = act.os || act.platform || "OS";
                    const locationLabel =
                      act.location || (isKhmer ? "មិនស្គាល់ទីតាំង" : "Unknown Location");
                    return (
                      <li
                        key={act.activity_id}
                        className="flex items-center justify-between gap-3 bg-neutral-50/50 px-3.5 py-2.5 text-xs dark:bg-neutral-950/40"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-neutral-200/90 bg-white text-neutral-600 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300">
                            <DeviceIcon className="h-4 w-4" />
                          </span>
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-neutral-950 dark:text-white">
                              {deviceName}
                            </p>
                            <p className="truncate text-[11px] text-neutral-500 dark:text-neutral-400">
                              <span>
                                {act.browser || "Browser"} · {osName}
                              </span>
                              {" · "}
                              <span className="inline-flex items-center gap-0.5 font-medium text-neutral-700 dark:text-neutral-300">
                                <MapPin className="inline h-3 w-3 text-neutral-400" />
                                {locationLabel}
                              </span>
                              {(act.last_seen_at || act.created_at) &&
                                ` · ${formatAccountTimestamp(act.last_seen_at || act.created_at)}`}
                            </p>
                          </div>
                        </div>
                        {isCurrent && (
                          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50/70 px-2 py-0.5 text-[10px] font-medium text-emerald-800 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-300">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                            {isKhmer ? "បច្ចុប្បន្ន" : "Current"}
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </WorkspaceShell>
  );
}
