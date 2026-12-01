import React from "react";
import {
  Bell,
  BookOpen,
  ChevronDown,
  ClipboardCheck,
  Compass,
  Headphones,
  Info,
  LayoutGrid,
  LogOut,
  MessageSquare,
  MonitorSmartphone,
  Newspaper,
  SlidersHorizontal,
  Stethoscope,
  UserCircle,
} from "lucide-react";
import type { AppBootstrap } from "@/types/app";
import type { ShellNavSection } from "./WorkspaceShell";
import { cn } from "@/lib/utils";

function resolveAppTileMeta(href: string): {
  Icon: React.ComponentType<{ className?: string }>;
  isNotification?: boolean;
} {
  const lower = href.toLowerCase();
  if (lower.includes("/diagnose")) return { Icon: Stethoscope };
  if (lower.includes("/diseases")) return { Icon: BookOpen };
  if (lower.includes("/news")) return { Icon: Newspaper };
  if (lower.includes("/detail")) return { Icon: Info };
  if (lower.includes("/rule-inference")) return { Icon: ClipboardCheck };
  if (lower.includes("/notifications")) return { Icon: Bell, isNotification: true };
  if (lower.includes("/settings")) return { Icon: SlidersHorizontal };
  if (lower.includes("/profile")) return { Icon: UserCircle };
  if (lower.includes("/live-chat") || lower.includes("/support_chat")) {
    return { Icon: Headphones };
  }
  if (lower.includes("/chat")) return { Icon: MessageSquare };
  return { Icon: Compass };
}

export function AppsGridMenu({
  bootstrap,
  extraSections,
  open,
  unreadCount,
  isKhmer,
  menuRef,
  onToggle,
}: {
  bootstrap: AppBootstrap<any>;
  extraSections: ShellNavSection[];
  open: boolean;
  unreadCount: number;
  isKhmer: boolean;
  menuRef: React.RefObject<HTMLDivElement>;
  onToggle: () => void;
}) {
  if (extraSections.length === 0 && !bootstrap.urls.logout) {
    return null;
  }

  const seenKeys = new Set<string>();
  const flattenedApps = extraSections
    .flatMap((section) =>
      section.items.map((item) => ({
        ...item,
        sectionTitle: section.title,
      })),
    )
    .filter((item) => {
      const normalized = (item.href || "").split("#")[0].replace(/\/+$/, "").toLowerCase();
      const key = normalized.endsWith("/notifications") ? "/notifications" : normalized;
      if (seenKeys.has(key)) return false;
      seenKeys.add(key);
      return true;
    });

  const profileHref = bootstrap.urls.profile || "/users/profile";
  const displayName = bootstrap.user?.full_name || bootstrap.user?.username || "AGRI SYSTEM";
  const subtitleText = bootstrap.user?.email || bootstrap.user?.roles?.join(", ") || "";
  const hasActiveMenuRoute =
    flattenedApps.some((item) => item.active) ||
    bootstrap.path.startsWith("/users/profile") ||
    bootstrap.path.startsWith("/users/settings") ||
    bootstrap.path.startsWith("/users/login-activity") ||
    bootstrap.path.startsWith("/users/member-card");

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={isKhmer ? "គណនី និងកម្មវិធី" : "Account & Workspace Menu"}
        title={isKhmer ? "គណនី និងកម្មវិធី" : "Account & Workspace Menu"}
        className={cn(
          "group relative inline-flex h-8 items-center justify-center rounded-lg border text-xs font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900/15 dark:focus-visible:ring-white/20",
          bootstrap.user?.id ? "gap-1.5 pl-1 pr-2" : "w-8",
          open
            ? "border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-neutral-950"
            : hasActiveMenuRoute
              ? "border-neutral-300 bg-neutral-100/80 text-neutral-900 dark:border-neutral-700 dark:bg-neutral-800/80 dark:text-white"
              : "border-neutral-200/90 bg-white text-neutral-700 shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:border-neutral-300 hover:bg-neutral-50 hover:text-neutral-950 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:border-neutral-700 dark:hover:bg-neutral-800",
        )}
      >
        {bootstrap.user?.id ? (
          <>
            <img
              src={bootstrap.user.avatar_url || "/static/img/avatar.png"}
              alt={displayName}
              onError={(e) => {
                e.currentTarget.src = "/static/img/avatar.png";
              }}
              className="h-6 w-6 shrink-0 rounded-md object-cover ring-1 ring-black/5 dark:ring-white/10"
            />
            <ChevronDown
              className={cn(
                "h-3.5 w-3.5 shrink-0 transition-transform duration-150",
                open
                  ? "rotate-180"
                  : "text-neutral-400 group-hover:text-neutral-700 dark:text-neutral-500 dark:group-hover:text-neutral-200",
              )}
            />
          </>
        ) : (
          <LayoutGrid className="h-3.5 w-3.5 shrink-0" />
        )}
      </button>

      {open && (
        <div
          role="menu"
          className="animate-slide-down fixed inset-x-3 top-[4.25rem] z-50 origin-top overflow-hidden rounded-2xl border border-neutral-200/90 bg-white p-2 shadow-xl shadow-neutral-950/10 dark:border-neutral-800 dark:bg-neutral-900 dark:shadow-black/50 sm:absolute sm:inset-x-auto sm:right-0 sm:top-auto sm:mt-2 sm:w-[min(calc(100vw-1.5rem),20.5rem)] sm:origin-top-right"
        >
          {/* User Identity Strip */}
          {bootstrap.user?.id && (
            <div className="mb-2 flex items-center justify-between gap-2.5 rounded-xl border border-neutral-200/75 bg-neutral-50/80 p-2.5 dark:border-neutral-800 dark:bg-neutral-950/60">
              <div className="flex min-w-0 items-center gap-2.5">
                <img
                  src={bootstrap.user.avatar_url || "/static/img/avatar.png"}
                  alt={displayName}
                  onError={(e) => {
                    e.currentTarget.src = "/static/img/avatar.png";
                  }}
                  className="h-9 w-9 shrink-0 rounded-lg object-cover ring-1 ring-black/5 dark:ring-white/10"
                />
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-neutral-950 dark:text-white">
                    {displayName}
                  </p>
                  {subtitleText && (
                    <p className="truncate text-[11px] text-neutral-500 dark:text-neutral-400">
                      {subtitleText}
                    </p>
                  )}
                </div>
              </div>

              <a
                href={profileHref}
                className="inline-flex h-7 shrink-0 items-center gap-1 rounded-lg border border-neutral-200/90 bg-white px-2.5 text-[11px] font-medium text-neutral-700 transition-colors hover:border-neutral-300 hover:bg-neutral-50 hover:text-neutral-950 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
              >
                <UserCircle className="h-3.5 w-3.5 text-neutral-500 dark:text-neutral-400" />
                <span>{isKhmer ? "គណនី" : "Profile"}</span>
              </a>
            </div>
          )}

          {/* Header Label */}
          {flattenedApps.length > 0 && (
            <div className="mb-1 flex items-center justify-between px-2 pt-1">
              <span className="text-[10.5px] font-medium uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
                {isKhmer ? "ឧបករណ៍ និងមុខងារបន្ថែម" : "More Tools"}
              </span>
              <span className="font-mono text-[10px] text-neutral-400 dark:text-neutral-500">
                {flattenedApps.length}
              </span>
            </div>
          )}

          {/* Clean 2-Column Monochrome Tool Grid */}
          {flattenedApps.length > 0 && (
            <div className="grid max-h-[calc(100dvh-13.5rem)] grid-cols-2 gap-1 overflow-y-auto py-0.5 sm:max-h-[18rem]">
              {flattenedApps.map((item) => {
                const { Icon, isNotification } = resolveAppTileMeta(item.href);
                const showUnread = Boolean(isNotification && unreadCount > 0);
                return (
                  <a
                    key={`${item.sectionTitle}-${item.href}`}
                    href={item.href}
                    role="menuitem"
                    className={cn(
                      "group flex min-w-0 items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs transition-colors",
                      item.active
                        ? "bg-neutral-100 font-semibold text-neutral-950 dark:bg-neutral-800 dark:text-white"
                        : "font-medium text-neutral-700 hover:bg-neutral-100/80 hover:text-neutral-950 dark:text-neutral-300 dark:hover:bg-neutral-800/70 dark:hover:text-white",
                    )}
                  >
                    <span
                      className={cn(
                        "relative flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border transition-colors",
                        item.active
                          ? "border-neutral-300 bg-white text-neutral-950 shadow-[0_1px_2px_rgba(0,0,0,0.04)] dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
                          : "border-neutral-200/80 bg-neutral-50 text-neutral-500 group-hover:border-neutral-300 group-hover:bg-white group-hover:text-neutral-900 dark:border-neutral-800 dark:bg-neutral-950/60 dark:text-neutral-400 dark:group-hover:border-neutral-700 dark:group-hover:text-white",
                      )}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {showUnread && (
                        <span className="absolute -right-1 -top-1 flex h-3.5 min-w-[14px] items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white ring-2 ring-white dark:ring-neutral-900">
                          {unreadCount}
                        </span>
                      )}
                    </span>

                    <span className="truncate leading-snug">{item.label}</span>
                  </a>
                );
              })}
            </div>
          )}

          {/* Footer Bar */}
          {bootstrap.user?.id && bootstrap.urls.logout && (
            <div className="mt-2 flex items-center justify-between gap-2 border-t border-neutral-200/80 pt-2 dark:border-neutral-800">
              <a
                href={bootstrap.urls.loginActivity || "/users/login-activity"}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-950 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white"
              >
                <MonitorSmartphone className="h-3.5 w-3.5 text-neutral-400 dark:text-neutral-500" />
                <span>{isKhmer ? "ឧបករណ៍" : "Devices"}</span>
              </a>
              <a
                href={bootstrap.urls.logout}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-neutral-600 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:text-neutral-400 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>{isKhmer ? "ចាកចេញ" : "Sign out"}</span>
              </a>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
