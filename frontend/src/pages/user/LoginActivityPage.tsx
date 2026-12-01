import React, { useState } from "react";
import {
  Laptop,
  Loader2,
  LogOut,
  MapPin,
  MonitorSmartphone,
  RefreshCw,
  ShieldAlert,
  Smartphone,
} from "lucide-react";
import type { AppBootstrap, LoginActivityEntry } from "@/types/app";
import { WorkspaceShell } from "@/components/layout/WorkspaceShell";
import { AccountHeaderTabs, formatAccountTimestamp } from "@/components/user/AccountHeaderTabs";
import { ACCOUNT_TONE_CLASSES, MobileSectionLabel } from "@/components/user/AccountPrimitives";
import { buildNavSections } from "@/lib/navigation";
import { LoginActivitySkeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/context/ToastContext";
import { postJson, requestJson } from "@/lib/api";
import { cn } from "@/lib/utils";

interface LoginActivityData {
  activities: LoginActivityEntry[];
  dataUrl: string;
  revokeUrl: string;
  revokeOthersUrl: string;
  settingsUrl: string;
  loginUrl: string;
}

function formatLoginMethod(route: string | undefined, isKhmer: boolean): string {
  const clean = (route || "").toLowerCase();
  if (clean.includes("google")) return isKhmer ? "ចូលតាម Google" : "Google Sign-In";
  if (clean.includes("passkey")) return "Passkey";
  if (clean.includes("telegram")) return isKhmer ? "ចូលតាម Telegram" : "Telegram Sign-In";
  if (clean.includes("verify")) return isKhmer ? "ផ្ទៀងផ្ទាត់ OTP" : "Email OTP";
  if (clean.includes("staff/login")) return isKhmer ? "គណនីបុគ្គលិក" : "Staff Sign-In";
  if (clean.includes("api/login")) return isKhmer ? "កម្មវិធីទូរស័ព្ទ" : "Mobile App";
  if (clean.includes("login")) return isKhmer ? "អ៊ីមែល និងពាក្យសម្ងាត់" : "Email & Password";
  return isKhmer ? "សម័យគេហទំព័រ" : "Web Session";
}

export default function LoginActivityPage({
  bootstrap,
}: {
  bootstrap: AppBootstrap<LoginActivityData>;
}) {
  const isKhmer = bootstrap.lang === "km";
  const d = bootstrap.data;
  const { pushToast } = useToast();

  const [activities, setActivities] = useState<LoginActivityEntry[]>(d.activities || []);
  const [refreshing, setRefreshing] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [revokingOthers, setRevokingOthers] = useState(false);

  const reload = async () => {
    setRefreshing(true);
    try {
      const res = await requestJson<{ ok?: boolean; activities?: LoginActivityEntry[] }>(
        d.dataUrl,
        "GET",
      );
      if (res.ok && Array.isArray(res.data.activities)) {
        setActivities(res.data.activities);
      }
    } finally {
      setRefreshing(false);
    }
  };

  const handleRevoke = async (activityId: string) => {
    setBusyId(activityId);
    try {
      const res = await postJson<{
        ok?: boolean;
        logged_out_self?: boolean;
        message?: string;
        error?: string;
      }>(d.revokeUrl, { activity_id: activityId }, bootstrap.csrfToken);
      if (res.ok && res.data.ok) {
        if (res.data.logged_out_self) {
          window.location.href = d.loginUrl;
          return;
        }
        pushToast(
          "success",
          res.data.message || (isKhmer ? "បានបញ្ឈប់សម័យឧបករណ៍។" : "Device signed out."),
        );
        await reload();
      } else {
        pushToast("danger", res.data.error || "Could not revoke session.");
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleRevokeOthers = async () => {
    setRevokingOthers(true);
    try {
      const res = await postJson<{ ok?: boolean; count?: number; message?: string }>(
        d.revokeOthersUrl,
        {},
        bootstrap.csrfToken,
      );
      if (res.ok && res.data.ok) {
        pushToast("success", res.data.message || "All other devices signed out.");
        await reload();
      } else {
        pushToast("danger", "Failed to sign out other devices.");
      }
    } finally {
      setRevokingOthers(false);
    }
  };

  const activeCount = activities.filter((a) => !a.revoked_at && !a.revoked).length;

  const surfaceClass =
    "rounded-2xl border border-neutral-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:border-neutral-800 dark:bg-neutral-900/75 dark:shadow-none";

  return (
    <WorkspaceShell
      bootstrap={bootstrap}
      navSections={buildNavSections(bootstrap)}
      pageTitle={bootstrap.ui.pageTitle}
      pageSubtitle={bootstrap.ui.pageSubtitle}
      headerActions={
        <button
          type="button"
          onClick={reload}
          disabled={refreshing}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-neutral-200/90 bg-white px-3 text-xs font-medium text-neutral-800 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-colors hover:border-neutral-300 hover:bg-neutral-50 hover:text-neutral-950 disabled:opacity-50 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:border-neutral-700 dark:hover:bg-neutral-800"
        >
          <RefreshCw
            className={cn(
              "h-3.5 w-3.5 text-neutral-500 dark:text-neutral-400",
              refreshing && "animate-spin",
            )}
          />
          <span>{isKhmer ? "ផ្ទុកឡើងវិញ" : "Refresh"}</span>
        </button>
      }
    >
      <AccountHeaderTabs
        active="activity"
        lang={bootstrap.lang}
        profileUrl={bootstrap.urls.profile || "/users/profile"}
        settingsUrl={d.settingsUrl}
        loginActivityUrl={bootstrap.urls.loginActivity || "/users/login-activity"}
      />

      <div className="login-activity-container mx-auto w-full max-w-3xl space-y-6 pb-4">
        {/* Active Sessions Overview Banner */}
        <div className={cn(surfaceClass, "p-4 sm:p-5")}>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <div
                className={cn(
                  "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border",
                  ACCOUNT_TONE_CLASSES.amber,
                )}
              >
                <ShieldAlert className="h-4 w-4" />
              </div>
              <div>
                <h2 className="font-display text-sm font-semibold text-neutral-950 dark:text-white">
                  {isKhmer ? "ឧបករណ៍កំពុងតភ្ជាប់" : "Active Sessions Overview"}
                </h2>
                <p className="mt-0.5 text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">
                  {isKhmer
                    ? "បើអ្នកសង្ស័យថាមានឧបករណ៍មិនស្គាល់ សូមចុចចាកចេញឧបករណ៍ផ្សេងទាំងអស់។"
                    : "Review signed-in devices and immediately sign out any unrecognized session."}
                </p>
              </div>
            </div>

            <button
              type="button"
              disabled={revokingOthers}
              onClick={handleRevokeOthers}
              className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-rose-200/90 bg-rose-50/75 px-3.5 text-xs font-semibold text-rose-700 transition-colors hover:border-rose-600 hover:bg-rose-600 hover:text-white disabled:opacity-50 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:border-rose-500 dark:hover:bg-rose-600 dark:hover:text-white"
            >
              {revokingOthers ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <LogOut className="h-3.5 w-3.5" />
              )}
              <span>{isKhmer ? "ចាកចេញពីឧបករណ៍ផ្សេង" : "Sign Out Other Devices"}</span>
            </button>
          </div>
        </div>

        {/* Grouped Devices List */}
        <div>
          <MobileSectionLabel
            right={
              <span className="font-mono text-[11px] font-medium tabular-nums text-neutral-400">
                {activeCount} {isKhmer ? "សកម្ម" : "active"}
              </span>
            }
          >
            {isKhmer ? "បញ្ជីឧបករណ៍" : "Signed-In Devices"}
          </MobileSectionLabel>

          {refreshing ? (
            <LoginActivitySkeleton
              count={Math.max(2, Math.min(activities.length || 3, 4))}
              label={isKhmer ? "កំពុងផ្ទុកបញ្ជីឧបករណ៍..." : "Refreshing signed-in devices..."}
            />
          ) : activities.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-neutral-300 bg-white px-6 py-10 text-center text-xs text-neutral-500 dark:border-neutral-800 dark:bg-neutral-900/75 dark:text-neutral-400">
              {isKhmer ? "មិនទាន់មានទិន្នន័យសម័យចូលទេ។" : "No login activity recorded yet."}
            </div>
          ) : (
            <div className={cn(surfaceClass, "divide-y divide-neutral-200/80 overflow-hidden dark:divide-neutral-800")}>
              {activities.map((act) => {
                const isMobile = (act.device_type || "").toLowerCase().includes("mobile");
                const DeviceIcon = isMobile
                  ? Smartphone
                  : act.device_type
                    ? Laptop
                    : MonitorSmartphone;
                const isCurrent = Boolean(act.is_current ?? act.current);
                const isRevoked = Boolean(act.revoked_at || act.revoked);
                const deviceName = act.device_name || act.device_type || "Unknown Device";
                const osName = act.os || act.platform || "Unknown OS";
                const routeLabel = formatLoginMethod(act.login_route || act.route, isKhmer);
                const locationLabel =
                  act.location || (isKhmer ? "មិនស្គាល់ទីតាំង" : "Unknown Location");
                const timeLabel = isRevoked
                  ? isKhmer
                    ? "បានបញ្ឈប់"
                    : "Revoked"
                  : formatAccountTimestamp(act.last_seen_at || act.created_at);

                return (
                  <div
                    key={act.activity_id}
                    className="login-activity-card flex flex-col justify-between gap-3 p-4 transition-colors hover:bg-neutral-50/75 dark:hover:bg-neutral-800/35 sm:flex-row sm:items-center sm:p-5"
                  >
                    <div className="flex min-w-0 items-start gap-3">
                      <div
                        className={cn(
                          "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border",
                          isCurrent
                            ? ACCOUNT_TONE_CLASSES.emerald
                            : ACCOUNT_TONE_CLASSES.slate,
                        )}
                      >
                        <DeviceIcon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="break-words font-display text-sm font-semibold text-neutral-950 dark:text-white">
                            {deviceName}
                          </h3>
                          {isCurrent && (
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50/70 px-2 py-0.5 text-[10.5px] font-medium text-emerald-800 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-300">
                              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                              {isKhmer ? "ឧបករណ៍នេះ" : "This Device"}
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-xs text-neutral-600 dark:text-neutral-300">
                          {act.browser || "Unknown Browser"} · {osName}
                        </p>
                        <p className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400">
                          <span className="inline-flex items-center gap-1 font-medium text-neutral-700 dark:text-neutral-200">
                            <MapPin className="h-3.5 w-3.5 shrink-0 text-neutral-400" />
                            <span>{locationLabel}</span>
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="text-[11px] text-neutral-500 dark:text-neutral-400">
                            {routeLabel}
                          </span>
                        </p>
                        <p className="mt-1 font-mono text-[11px] text-neutral-400">{timeLabel}</p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center justify-end gap-2">
                      {!isRevoked ? (
                        <button
                          type="button"
                          disabled={busyId === act.activity_id}
                          onClick={() => handleRevoke(act.activity_id)}
                          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-neutral-200/90 bg-white px-3 text-xs font-medium text-neutral-700 transition-colors hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-50 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:border-rose-500/40 dark:hover:bg-rose-500/10 dark:hover:text-rose-300"
                        >
                          {busyId === act.activity_id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <LogOut className="h-3.5 w-3.5" />
                          )}
                          <span>{isKhmer ? "បញ្ឈប់" : "Revoke"}</span>
                        </button>
                      ) : (
                        <span className="rounded-md bg-neutral-100 px-2.5 py-1 text-[11px] font-medium text-neutral-500 dark:bg-neutral-800 dark:text-neutral-400">
                          {isKhmer ? "បានបិទ" : "Signed out"}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </WorkspaceShell>
  );
}
