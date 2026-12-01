import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Bell,
  Bot,
  History,
  Home,
  MessageSquare,
  Stethoscope,
  User,
  type LucideIcon,
} from "lucide-react";
import type { AppBootstrap } from "@/types/app";
import { buildFarmerBottomNav, type FarmerBottomNavId } from "@/lib/navigation";
import {
  getNotificationHref,
  getNotificationMessage,
  getNotificationTimeLabel,
  isNotificationRead,
} from "@/lib/notificationHelpers";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { LanguageSwitcher } from "@/components/ui/LanguageSwitcher";
import { cn } from "@/lib/utils";
import { AiCopilotDrawer } from "./AiCopilotDrawer";
import { AppsGridMenu } from "./AppsGridMenu";
import { FarmerBottomNav } from "./FarmerBottomNav";
import { PhoenixWorkspaceShell } from "./PhoenixWorkspaceShell";

export interface ShellNavItem {
  label: string;
  href: string;
  active?: boolean;
  badge?: string | number;
}

export interface ShellNavSection {
  title: string;
  items: ShellNavItem[];
}

const DESKTOP_NAV_ICON_MAP: Record<FarmerBottomNavId, LucideIcon> = {
  home: Home,
  diagnose: Stethoscope,
  "ask-ai": MessageSquare,
  history: History,
  profile: User,
};

const PAGES_NEEDING_DESKTOP_HEADER = new Set([
  "farmer-diseases",
  "farmer-diagnose-classic",
  "farmer-diagnose-wizard",
]);

export function WorkspaceShell({
  bootstrap,
  navSections = [],
  pageTitle,
  pageSubtitle,
  headerActions,
  children,
}: {
  bootstrap: AppBootstrap<any>;
  navSections?: ShellNavSection[];
  pageTitle?: string;
  pageSubtitle?: string;
  headerActions?: React.ReactNode;
  children: React.ReactNode;
}) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const isPhoenixWorkspace =
    bootstrap.page.scope === "admin" ||
    bootstrap.page.scope === "expert" ||
    bootstrap.path.startsWith("/admin") ||
    bootstrap.path.startsWith("/expert");

  useEffect(() => {
    if (isPhoenixWorkspace) return undefined;
    const onDocClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (notifRef.current && !notifRef.current.contains(target)) setNotifOpen(false);
      if (menuRef.current && !menuRef.current.contains(target)) setMenuOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setNotifOpen(false);
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isPhoenixWorkspace]);

  const bottomNavItems = useMemo(
    () => (isPhoenixWorkspace ? [] : buildFarmerBottomNav(bootstrap)),
    [bootstrap, isPhoenixWorkspace],
  );

  // Primary tabs shown directly in the desktop top bar (Profile lives in the Account menu)
  const desktopNavItems = useMemo(
    () => bottomNavItems.filter((item) => item.id !== "profile"),
    [bottomNavItems],
  );

  // Exclude the 5 primary navigation hrefs from the secondary workspace menu to avoid duplication
  const extraSections = useMemo(() => {
    const primaryHrefs = new Set(bottomNavItems.map((item) => item.href.split("?")[0]));
    return navSections
      .map((sec) => ({
        ...sec,
        items: sec.items.filter((item) => !primaryHrefs.has(item.href)),
      }))
      .filter((sec) => sec.items.length > 0);
  }, [navSections, bottomNavItems]);

  if (isPhoenixWorkspace) {
    return (
      <PhoenixWorkspaceShell
        bootstrap={bootstrap}
        navSections={navSections}
        pageTitle={pageTitle}
        pageSubtitle={pageSubtitle}
        headerActions={headerActions}
      >
        {children}
      </PhoenixWorkspaceShell>
    );
  }

  const isKhmer = bootstrap.lang === "km";
  const unreadCount = bootstrap.notifications?.unreadCount || 0;
  const notifItems = bootstrap.notifications?.items || [];
  const brandHref = bootstrap.user?.id ? "/farmer/dashboard" : bootstrap.urls.home || "/";
  const showDesktopPageTitle = Boolean(
    pageTitle && PAGES_NEEDING_DESKTOP_HEADER.has(bootstrap.page?.id || ""),
  );

  return (
    <div className="flex min-h-dvh flex-col bg-[#fafafa] text-neutral-900 dark:bg-[#09090b] dark:text-neutral-100">
      {/* Sticky Minimal Top Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-neutral-200/80 bg-white/85 backdrop-blur-xl transition-colors dark:border-neutral-800/80 dark:bg-[#09090b]/85">
        <div className="mx-auto flex h-14 w-full max-w-7xl items-center justify-between gap-2 px-3.5 sm:gap-3 sm:px-6">
          {/* Left: Brand Mark + Desktop Primary Tabs */}
          <div className="flex h-full min-w-0 items-center gap-3 lg:gap-5">
            <a
              href={brandHref}
              className="group flex min-w-0 shrink-0 items-center gap-2 focus:outline-none"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-neutral-200/90 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-colors group-hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-900 dark:group-hover:border-neutral-700">
                <img
                  src={bootstrap.urls.logoLight || "/static/img/newlogo.svg"}
                  alt="Agri System"
                  className="h-5 w-5 shrink-0 dark:hidden"
                />
                <img
                  src={bootstrap.urls.logoDark || "/static/img/newlogo-dark.svg"}
                  alt="Agri System"
                  className="hidden h-5 w-5 shrink-0 dark:block"
                />
              </span>
              <span className="hidden truncate font-display text-[13.5px] font-semibold tracking-tight text-neutral-950 dark:text-white min-[375px]:inline">
                AGRI SYSTEM
              </span>
            </a>

            {/* Compact Current Page Title on Tablet (sm -> md, while bottom dock handles navigation) */}
            {pageTitle && (
              <div className="hidden min-w-0 items-center gap-2.5 sm:flex lg:hidden">
                <span
                  aria-hidden="true"
                  className="h-4 w-px shrink-0 bg-neutral-200 dark:bg-neutral-800"
                />
                <span className="truncate font-display text-[13px] font-semibold text-neutral-700 dark:text-neutral-200">
                  {pageTitle}
                </span>
              </div>
            )}

            {/* Desktop Primary Navigation (lg+) */}
            {desktopNavItems.length > 0 && (
              <>
                <span
                  aria-hidden="true"
                  className="hidden h-4 w-px shrink-0 bg-neutral-200 dark:bg-neutral-800 lg:block"
                />
                <nav
                  aria-label={isKhmer ? "ការរុករកចម្បង" : "Primary navigation"}
                  className="hidden h-full items-center gap-0.5 lg:flex"
                >
                  {desktopNavItems.map((item) => {
                    const Icon = DESKTOP_NAV_ICON_MAP[item.id];
                    return (
                      <a
                        key={item.id}
                        href={item.href}
                        aria-current={item.active ? "page" : undefined}
                        className={cn(
                          "group relative inline-flex h-full items-center px-0.5 text-[13px] transition-colors focus:outline-none",
                          item.active
                            ? "font-medium text-neutral-950 dark:text-white"
                            : "font-normal text-neutral-500 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white",
                        )}
                      >
                        <span
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 transition-colors",
                            item.active
                              ? "bg-neutral-100/75 dark:bg-neutral-800/60"
                              : "group-hover:bg-neutral-100/70 dark:group-hover:bg-neutral-800/50",
                          )}
                        >
                          <Icon
                            className={cn(
                              "h-3.5 w-3.5 shrink-0 transition-colors",
                              item.active
                                ? "text-neutral-950 dark:text-white"
                                : "text-neutral-400 group-hover:text-neutral-700 dark:text-neutral-500 dark:group-hover:text-neutral-200",
                            )}
                            strokeWidth={item.active ? 2.1 : 1.75}
                          />
                          <span className="whitespace-nowrap">{item.label}</span>
                        </span>
                        {item.active && (
                          <span
                            aria-hidden="true"
                            className="absolute inset-x-2.5 bottom-0 h-[2px] rounded-full bg-neutral-950 dark:bg-white"
                          />
                        )}
                      </a>
                    );
                  })}
                </nav>
              </>
            )}
          </div>

          {/* Right: Aligned h-8 Utility Cluster */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {headerActions && (
              <div className="hidden items-center gap-2 md:flex">{headerActions}</div>
            )}

            <button
              type="button"
              onClick={() => setAiOpen((prev) => !prev)}
              aria-pressed={aiOpen}
              aria-label={isKhmer ? "ជំនួយការ AI" : "AI Copilot"}
              title={isKhmer ? "ជំនួយការ AI" : "AI Copilot"}
              className={cn(
                "inline-flex h-8 w-8 items-center justify-center gap-1.5 rounded-lg border text-xs font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900/15 dark:focus-visible:ring-white/20 xl:w-auto xl:px-2.5",
                aiOpen
                  ? "border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-neutral-950"
                  : "border-neutral-200/90 bg-white text-neutral-700 shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:border-neutral-300 hover:bg-neutral-50 hover:text-neutral-950 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:border-neutral-700 dark:hover:bg-neutral-800 dark:hover:text-white",
              )}
            >
              <span className="relative flex items-center justify-center">
                <Bot className="h-3.5 w-3.5 shrink-0" />
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full ring-1",
                    aiOpen
                      ? "bg-emerald-400 ring-neutral-900 dark:ring-white"
                      : "bg-emerald-500 ring-white dark:ring-neutral-900",
                  )}
                />
              </span>
              <span className="hidden xl:inline">{isKhmer ? "ជំនួយការ" : "Copilot"}</span>
            </button>

            <span
              aria-hidden="true"
              className="hidden h-4 w-px bg-neutral-200 dark:bg-neutral-800 sm:block"
            />

            <LanguageSwitcher
              lang={bootstrap.lang}
              enUrl={bootstrap.urls.updateLanguageEn}
              kmUrl={bootstrap.urls.updateLanguageKm}
            />
            <ThemeToggle />

            {/* Notifications Dropdown */}
            <div ref={notifRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((prev) => !prev);
                  setMenuOpen(false);
                }}
                aria-expanded={notifOpen}
                aria-label="Notifications"
                title={isKhmer ? "ការជូនដំណឹង" : "Notifications"}
                className={cn(
                  "relative flex h-8 w-8 items-center justify-center rounded-lg border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900/15 dark:focus-visible:ring-white/20",
                  notifOpen
                    ? "border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-neutral-950"
                    : "border-neutral-200/90 bg-white text-neutral-600 shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:border-neutral-300 hover:bg-neutral-50 hover:text-neutral-950 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400 dark:hover:border-neutral-700 dark:hover:bg-neutral-800 dark:hover:text-white",
                )}
              >
                <Bell className="h-3.5 w-3.5" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[9.5px] font-bold text-white ring-2 ring-white dark:ring-[#09090b]">
                    {unreadCount}
                  </span>
                )}
              </button>
              {notifOpen && (
                <div className="animate-slide-down fixed inset-x-3 top-[4.25rem] z-50 origin-top rounded-2xl border border-neutral-200/90 bg-white p-2.5 shadow-xl shadow-neutral-950/10 dark:border-neutral-800 dark:bg-neutral-900 dark:shadow-black/50 sm:absolute sm:inset-x-auto sm:right-0 sm:top-auto sm:mt-2 sm:w-80 sm:max-w-[calc(100vw-2rem)] sm:origin-top-right">
                  <div className="mb-2 flex items-center justify-between border-b border-neutral-200/80 px-1.5 pb-2 dark:border-neutral-800">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                        {isKhmer ? "ការជូនដំណឹង" : "Notifications"}
                      </span>
                      {unreadCount > 0 && (
                        <span className="rounded-md bg-neutral-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-neutral-700 dark:bg-neutral-800 dark:text-neutral-200">
                          {unreadCount}
                        </span>
                      )}
                    </div>
                    {bootstrap.notifications?.link && (
                      <a
                        href={bootstrap.notifications.link}
                        className="text-xs font-medium text-neutral-600 transition-colors hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
                      >
                        {isKhmer ? "មើលទាំងអស់" : "View all"}
                      </a>
                    )}
                  </div>
                  {notifItems.length === 0 ? (
                    <p className="px-2 py-5 text-center text-xs text-neutral-500 dark:text-neutral-400">
                      {isKhmer ? "មិនមានការជូនដំណឹងថ្មីទេ។" : "You're all caught up."}
                    </p>
                  ) : (
                    <ul className="max-h-72 space-y-1 overflow-y-auto">
                      {notifItems.map((n) => {
                        const msg = getNotificationMessage(n);
                        const href = getNotificationHref(n) || bootstrap.notifications?.link || "#";
                        const read = isNotificationRead(n);
                        const timeLabel = getNotificationTimeLabel(n, isKhmer);
                        return (
                          <li key={n.id}>
                            <a
                              href={href}
                              className="block rounded-xl p-2.5 text-xs transition-colors hover:bg-neutral-100/80 dark:hover:bg-neutral-800/70"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex min-w-0 items-center gap-1.5">
                                  {!read && (
                                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                                  )}
                                  <p className="truncate font-semibold text-neutral-900 dark:text-neutral-100">
                                    {n.title}
                                  </p>
                                </div>
                                {timeLabel && (
                                  <span className="shrink-0 font-mono text-[10px] text-neutral-400">
                                    {timeLabel}
                                  </span>
                                )}
                              </div>
                              {msg && (
                                <p className="mt-0.5 line-clamp-2 text-neutral-500 dark:text-neutral-400">
                                  {msg}
                                </p>
                              )}
                            </a>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              )}
            </div>

            {/* Account & Workspace Menu */}
            <AppsGridMenu
              bootstrap={bootstrap}
              extraSections={extraSections}
              open={menuOpen}
              unreadCount={unreadCount}
              isKhmer={isKhmer}
              menuRef={menuRef}
              onToggle={() => {
                setMenuOpen((prev) => !prev);
                setNotifOpen(false);
              }}
            />
          </div>
        </div>
      </header>

      {/* Main Content Area (mobile padded above Bottom Dock, clean breathing room on desktop) */}
      <main className="ai-enter mx-auto w-full max-w-7xl min-w-0 flex-1 px-3.5 pb-[calc(5.75rem+env(safe-area-inset-bottom))] pt-4 sm:px-6 sm:pt-6 lg:pb-12">
        {(pageTitle || headerActions) && (
          <div className="mb-4 flex min-w-0 flex-col gap-2.5 md:hidden">
            {pageTitle && bootstrap.page?.id !== "farmer-dashboard" && (
              <div className="min-w-0 sm:hidden">
                <h1 className="break-words font-display text-lg font-semibold tracking-tight text-neutral-950 dark:text-white">
                  {pageTitle}
                </h1>
                {pageSubtitle && (
                  <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
                    {pageSubtitle}
                  </p>
                )}
              </div>
            )}
            {headerActions && (
              <div className="flex flex-wrap items-center gap-2">{headerActions}</div>
            )}
          </div>
        )}

        {showDesktopPageTitle && (
          <div className="mb-5 hidden border-b border-neutral-200/80 pb-4 dark:border-neutral-800/80 lg:block">
            <h1 className="font-display text-xl font-semibold tracking-tight text-neutral-950 dark:text-white">
              {pageTitle}
            </h1>
            {pageSubtitle && (
              <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
                {pageSubtitle}
              </p>
            )}
          </div>
        )}

        {children}
      </main>

      {/* Mobile & Tablet Unified Bottom Navigation Dock (hidden on desktop where top nav is active) */}
      <FarmerBottomNav
        items={bottomNavItems}
        ariaLabel={isKhmer ? "ការរុករកកសិករ" : "Farmer navigation"}
      />

      {/* Floating AI Copilot & Live Support drawer */}
      <AiCopilotDrawer
        open={aiOpen}
        onClose={() => setAiOpen(false)}
        isKhmer={isKhmer}
        enableLiveSupport={bootstrap.page.scope === "farmer" && Boolean(bootstrap.user?.id)}
        currentUserId={bootstrap.user?.id ?? null}
        csrfToken={bootstrap.csrfToken}
        scope={bootstrap.page.scope}
        userName={bootstrap.user?.full_name || bootstrap.user?.username}
        bottomOffsetClass="bottom-[calc(5.25rem+env(safe-area-inset-bottom))] right-3 lg:bottom-5 lg:right-5"
      />
    </div>
  );
}
