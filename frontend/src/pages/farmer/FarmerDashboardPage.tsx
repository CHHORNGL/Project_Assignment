import React from "react";
import {
  Activity,
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Crown,
  MessageSquare,
  Newspaper,
  Sprout,
  Stethoscope,
} from "lucide-react";
import type { AppBootstrap } from "@/types/app";
import { WorkspaceShell } from "@/components/layout/WorkspaceShell";
import { buildNavSections } from "@/lib/navigation";
import {
  AnnouncementMarquee,
  type MarqueeBannerItem,
} from "@/components/farmer/AnnouncementMarquee";
import { WeatherIntelligenceCard } from "@/components/farmer/WeatherIntelligenceCard";
import { cn } from "@/lib/utils";

interface FarmerDashboardData {
  totalDiagnoses: number;
  averageConfidence: number;
  diagnoses: Array<{
    id: number;
    cropName: string;
    diseaseName: string;
    status: string;
    statusLabel: string;
    confidence: number;
    createdAt?: string | null;
    resultUrl: string;
  }>;
  aiQuestions: Array<{
    id: number;
    message: string;
    createdAt?: string | null;
    chatUrl: string;
    title: string;
  }>;
  crops: Array<{ id: number; name: string; diagnoseUrl: string }>;
  marquees: MarqueeBannerItem[];
  isPremium: boolean;
  aiCredits: number;
  upgradeUrl: string;
  historyUrl: string;
  diseasesUrl: string;
  newsUrl?: string;
  diagnoseClassicUrl?: string;
  weather: {
    endpoint: string;
    lang: "en" | "km";
    fallbackLat: number;
    fallbackLon: number;
  };
}

function statusBadgeMeta(status?: string): { dot: string; badge: string } {
  const s = String(status || "").toUpperCase();
  if (s === "APPROVED") {
    return {
      dot: "bg-emerald-500",
      badge:
        "border-emerald-200/80 bg-emerald-50/70 text-emerald-800 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-300",
    };
  }
  if (s === "REJECTED") {
    return {
      dot: "bg-rose-500",
      badge:
        "border-rose-200/80 bg-rose-50/70 text-rose-800 dark:border-rose-500/25 dark:bg-rose-500/10 dark:text-rose-300",
    };
  }
  if (s === "PENDING") {
    return {
      dot: "bg-amber-500",
      badge:
        "border-amber-200/80 bg-amber-50/70 text-amber-800 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-300",
    };
  }
  return {
    dot: "bg-neutral-400",
    badge:
      "border-neutral-200 bg-neutral-100/80 text-neutral-700 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-300",
  };
}

function normalizePct(val: number): number {
  const pct = val <= 1 ? val * 100 : val;
  return Math.max(0, Math.min(100, Math.round(pct)));
}

function formatDateLabel(raw?: string | null): string {
  if (!raw) return "";
  return raw.slice(0, 16).replace("T", " ");
}

function getGreeting(isKhmer: boolean): string {
  if (isKhmer) return "សួស្តី";
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export default function FarmerDashboardPage({
  bootstrap,
}: {
  bootstrap: AppBootstrap<FarmerDashboardData>;
}) {
  const isKhmer = bootstrap.lang === "km";
  const d = bootstrap.data;
  const ui = bootstrap.ui as Record<string, any>;
  const metrics = ui.metrics || {};
  const sections = ui.sections || {};
  const table = ui.table || {};

  const entryCards = (ui.entryCards || []) as Array<{
    title: string;
    description: string;
    href: string;
    primary?: boolean;
  }>;

  const firstName = (
    bootstrap.user?.full_name ||
    bootstrap.user?.username ||
    (isKhmer ? "កសិករ" : "Farmer")
  )
    .trim()
    .split(/\s+/)[0];

  const primaryAction = entryCards[0] || {
    title: isKhmer ? "ចាប់ផ្តើមវិនិច្ឆ័យ" : "Start Diagnosis",
    href: "/farmer/diagnose/rule-based",
  };

  const avgConfPct = normalizePct(d.averageConfidence || 0);
  const todayLabel = new Date().toLocaleDateString(isKhmer ? "km-KH" : "en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
  });

  const stats = [
    {
      label: metrics.diagnoses || (isKhmer ? "វិនិច្ឆ័យសរុប" : "Total Diagnoses"),
      meta: isKhmer ? "កំណត់ត្រាវិនិច្ឆ័យ" : "Saved field reports",
      value: d.totalDiagnoses,
      href: d.historyUrl,
      icon: Activity,
    },
    {
      label: metrics.crops || (isKhmer ? "ដំណាំគាំទ្រ" : "Tracked Crops"),
      meta: isKhmer ? "ដំណាំក្នុងប្រព័ន្ធ" : "Available in catalog",
      value: d.crops.length,
      href: primaryAction.href,
      icon: Sprout,
    },
    {
      label: metrics.questions || (isKhmer ? "សំណួរកសិកម្ម" : "Expert Chats"),
      meta: isKhmer ? "ការសន្ទនាកសិកម្មថ្មីៗ" : "Recent agronomy threads",
      value: d.aiQuestions.length,
      href: "/farmer/chat",
      icon: MessageSquare,
    },
    {
      label: metrics.confidence || (isKhmer ? "ភាពជឿជាក់មធ្យម" : "Avg. Confidence"),
      meta: isKhmer ? "ផ្អែកលើកំណត់ត្រាបច្ចុប្បន្ន" : "Across recorded diagnoses",
      value: `${avgConfPct}%`,
      progress: avgConfPct,
      icon: CheckCircle2,
    },
  ];

  const surfaceClass =
    "rounded-2xl border border-neutral-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:border-neutral-800 dark:bg-neutral-900/75 dark:shadow-none";

  return (
    <WorkspaceShell
      bootstrap={bootstrap}
      navSections={buildNavSections(bootstrap)}
      pageTitle={bootstrap.ui.pageTitle}
      pageSubtitle={bootstrap.ui.pageSubtitle}
      headerActions={
        !d.isPremium ? (
          <a
            href={d.upgradeUrl}
            aria-label={`${d.aiCredits} ${isKhmer ? "ក្រេឌីត AI · ដំឡើង Pro" : "AI Credits · Upgrade"}`}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-2.5 text-xs font-medium text-neutral-800 transition hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800 sm:px-3"
          >
            <Crown className="h-3.5 w-3.5 shrink-0 text-amber-500" />
            <span className="font-mono font-semibold tabular-nums">{d.aiCredits}</span>
            <span className="hidden text-neutral-500 dark:text-neutral-400 sm:inline">
              {isKhmer ? "ក្រេឌីត · ដំឡើង Pro" : "credits · Upgrade"}
            </span>
          </a>
        ) : (
          <span className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-emerald-200/80 bg-emerald-50/80 px-2.5 text-xs font-semibold text-emerald-800 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-300">
            <Crown className="h-3.5 w-3.5" />
            <span>{isKhmer ? "Pro សកម្ម" : "Pro Plan"}</span>
          </span>
        )
      }
    >
      <div className="space-y-6">
        {/* Announcement Marquee */}
        <AnnouncementMarquee
          marquees={d.marquees}
          isKhmer={isKhmer}
          badgeLabel={isKhmer ? "ព័ត៌មានថ្មី" : "Update"}
        />

        {/* Editorial Workspace Header (No gradient hero box) */}
        <section className="flex flex-col justify-between gap-4 border-b border-neutral-200/80 pb-5 dark:border-neutral-800/80 sm:flex-row sm:items-end">
          <div className="min-w-0 space-y-1">
            <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
              {todayLabel}
            </p>
            <h2 className="font-display text-2xl font-semibold tracking-tight text-neutral-950 dark:text-white sm:text-[1.75rem]">
              {getGreeting(isKhmer)}, {firstName}
            </h2>
            <p className="max-w-xl text-sm text-neutral-500 dark:text-neutral-400">
              {isKhmer
                ? "តាមដានសុខភាពដំណាំ ប្រវត្តិវិនិច្ឆ័យ ព័ត៌មានអាកាសធាតុ និងការប្រឹក្សាកសិកម្មរបស់អ្នក។"
                : "Monitor crop health records, field weather conditions, and agronomy consultations."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={primaryAction.href}
              className="inline-flex h-9 flex-1 items-center justify-center gap-2 rounded-lg bg-neutral-900 px-4 text-xs font-semibold text-white transition hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200 sm:flex-initial"
            >
              <Stethoscope className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{primaryAction.title}</span>
            </a>
            <a
              href="/farmer/chat"
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3.5 text-xs font-semibold text-neutral-800 transition hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
            >
              <MessageSquare className="h-3.5 w-3.5 shrink-0 text-neutral-500 dark:text-neutral-400" />
              <span>{isKhmer ? "សួរអ្នកជំនាញ AI" : "Ask Agricultural Expert"}</span>
            </a>
          </div>
        </section>

        {/* Clean 4-Metric KPI Strip */}
        <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {stats.map((st) => {
            const Icon = st.icon;
            const inner = (
              <div
                className={cn(
                  surfaceClass,
                  "flex h-full min-w-0 flex-col justify-between p-3.5 sm:p-5 transition-colors",
                  st.href && "hover:border-neutral-300 dark:hover:border-neutral-700",
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-xs font-medium text-neutral-500 dark:text-neutral-400">
                    {st.label}
                  </span>
                  <Icon className="h-4 w-4 shrink-0 text-neutral-400 dark:text-neutral-500" />
                </div>

                <div className="mt-2.5">
                  <p className="font-display text-2xl font-semibold tracking-tight tabular-nums text-neutral-950 dark:text-white">
                    {st.value}
                  </p>
                  <p className="mt-1 truncate text-[11px] text-neutral-500 dark:text-neutral-400">
                    {st.meta}
                  </p>
                </div>

                {typeof st.progress === "number" && (
                  <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-800">
                    <div
                      className={cn(
                        "h-full rounded-full transition-all duration-500",
                        st.progress >= 75
                          ? "bg-emerald-600 dark:bg-emerald-400"
                          : st.progress >= 45
                            ? "bg-amber-500"
                            : "bg-neutral-400",
                      )}
                      style={{ width: `${st.progress}%` }}
                    />
                  </div>
                )}
              </div>
            );

            return st.href ? (
              <a key={st.label} href={st.href} className="block min-w-0 focus:outline-none">
                {inner}
              </a>
            ) : (
              <div key={st.label} className="min-w-0">
                {inner}
              </div>
            );
          })}
        </section>

        {/* Compact Quick Workflows Strip */}
        {entryCards.length > 0 && (
          <section className="grid gap-3 sm:grid-cols-3">
            {entryCards.map((card, i) => {
              const Icon = i === 0 ? Stethoscope : i === 1 ? ClipboardList : MessageSquare;
              return (
                <a
                  key={card.href}
                  href={card.href}
                  className={cn(
                    surfaceClass,
                    "group flex min-w-0 items-center justify-between gap-3 px-4 py-3.5 transition-colors hover:border-neutral-300 hover:bg-neutral-50/70 dark:hover:border-neutral-700 dark:hover:bg-neutral-900",
                  )}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-neutral-200/80 bg-neutral-50 text-neutral-700 dark:border-neutral-800 dark:bg-neutral-800/70 dark:text-neutral-200">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                        {card.title}
                      </h3>
                      <p className="mt-0.5 truncate text-xs text-neutral-500 dark:text-neutral-400">
                        {card.description}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0 text-neutral-400 transition-transform group-hover:translate-x-0.5 group-hover:text-neutral-700 dark:group-hover:text-neutral-200" />
                </a>
              );
            })}
          </section>
        )}

        {/* Main Operational Workspace: Primary Records + Weather (Left 8) & Consultations + Crops (Right 4) */}
        <section className="grid items-start gap-6 lg:grid-cols-12">
          {/* Left Primary Column */}
          <div className="min-w-0 space-y-6 lg:col-span-8">
            {/* Recent Diagnoses Table */}
            <div className={cn(surfaceClass, "min-w-0 overflow-hidden")}>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200/80 px-4 py-3.5 dark:border-neutral-800 sm:px-5">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h2 className="font-display text-sm font-semibold text-neutral-950 dark:text-white sm:text-[15px]">
                      {sections.diagnosisHistory || "Recent Diagnoses"}
                    </h2>
                    {d.diagnoses.length > 0 && (
                      <span className="rounded-md bg-neutral-100 px-1.5 py-0.5 font-mono text-[11px] font-medium text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
                        {d.diagnoses.length}
                      </span>
                    )}
                  </div>
                  {sections.diagnosisHistorySubtitle && (
                    <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
                      {sections.diagnosisHistorySubtitle}
                    </p>
                  )}
                </div>
                <a
                  href={d.historyUrl}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-neutral-200 bg-white px-3 text-xs font-medium text-neutral-700 transition hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800"
                >
                  <span>{isKhmer ? "មើលទាំងអស់" : "View all"}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>
              </div>

              {d.diagnoses.length === 0 ? (
                <div className="px-6 py-12 text-center">
                  <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl border border-neutral-200 bg-neutral-50 text-neutral-500 dark:border-neutral-800 dark:bg-neutral-800/70 dark:text-neutral-400">
                    <Stethoscope className="h-4 w-4" />
                  </div>
                  <p className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                    {table.emptyTitle || (isKhmer ? "មិនទាន់មានប្រវត្តិវិនិច្ឆ័យ" : "No diagnosis records yet")}
                  </p>
                  <p className="mx-auto mt-1 max-w-sm text-xs text-neutral-500 dark:text-neutral-400">
                    {table.emptyText ||
                      "Start a guided symptom diagnosis to log crop issues and treatment recommendations here."}
                  </p>
                  <a
                    href={primaryAction.href}
                    className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-lg bg-neutral-900 px-4 text-xs font-semibold text-white transition hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
                  >
                    <Stethoscope className="h-3.5 w-3.5" />
                    <span>{isKhmer ? "ចាប់ផ្តើមវិនិច្ឆ័យដំបូង" : "Start diagnosis"}</span>
                  </a>
                </div>
              ) : (
                <>
                  {/* Mobile Card List */}
                  <div className="divide-y divide-neutral-200/80 dark:divide-neutral-800 sm:hidden">
                    {d.diagnoses.map((row) => {
                      const pct = normalizePct(row.confidence || 0);
                      const statusStyle = statusBadgeMeta(row.status);
                      return (
                        <div key={row.id} className="space-y-2.5 p-4 text-xs">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <span className="inline-flex items-center rounded-md border border-neutral-200 bg-neutral-50 px-2 py-0.5 text-[11px] font-medium text-neutral-700 dark:border-neutral-800 dark:bg-neutral-800/70 dark:text-neutral-300">
                                {row.cropName}
                              </span>
                              <p className="mt-1.5 break-words text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                                {row.diseaseName}
                              </p>
                              {row.createdAt && (
                                <p className="mt-0.5 inline-flex items-center gap-1 font-mono text-[11px] text-neutral-400">
                                  <Calendar className="h-3 w-3" />
                                  {formatDateLabel(row.createdAt)}
                                </p>
                              )}
                            </div>
                            <span
                              className={cn(
                                "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10.5px] font-medium",
                                statusStyle.badge,
                              )}
                            >
                              <span className={cn("h-1.5 w-1.5 rounded-full", statusStyle.dot)} />
                              {row.statusLabel}
                            </span>
                          </div>

                          <div className="flex items-center justify-between gap-3 pt-1">
                            <div className="flex min-w-0 flex-1 items-center gap-2">
                              <div className="h-1.5 max-w-[110px] flex-1 overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-800">
                                <div
                                  className={cn(
                                    "h-full rounded-full",
                                    pct >= 80
                                      ? "bg-emerald-600 dark:bg-emerald-400"
                                      : pct >= 50
                                        ? "bg-amber-500"
                                        : "bg-neutral-400",
                                  )}
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                              <span className="font-mono text-xs font-semibold tabular-nums text-neutral-700 dark:text-neutral-200">
                                {pct}%
                              </span>
                            </div>
                            <a
                              href={row.resultUrl}
                              className="inline-flex h-7 items-center gap-1 rounded-md border border-neutral-200 bg-white px-2.5 text-xs font-medium text-neutral-700 transition hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200"
                            >
                              <span>{table.viewResult || (isKhmer ? "បើក" : "View")}</span>
                              <ArrowRight className="h-3 w-3" />
                            </a>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Desktop Table */}
                  <div className="hidden overflow-x-auto sm:block">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-neutral-200/80 bg-neutral-50/80 text-[11px] font-medium uppercase tracking-wider text-neutral-500 dark:border-neutral-800 dark:bg-neutral-950/50 dark:text-neutral-400">
                        <tr>
                          <th className="px-5 py-2.5 font-medium">{table.crop || (isKhmer ? "ដំណាំ" : "Crop")}</th>
                          <th className="px-4 py-2.5 font-medium">{isKhmer ? "លទ្ធផលវិនិច្ឆ័យ" : "Diagnosis"}</th>
                          <th className="px-4 py-2.5 font-medium">{table.status || (isKhmer ? "ស្ថានភាព" : "Status")}</th>
                          <th className="px-4 py-2.5 font-medium">{table.confidence || (isKhmer ? "ភាពជឿជាក់" : "Confidence")}</th>
                          <th className="px-5 py-2.5 text-right font-medium">{table.open || (isKhmer ? "សកម្មភាព" : "Action")}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-200/70 dark:divide-neutral-800/80">
                        {d.diagnoses.map((row) => {
                          const pct = normalizePct(row.confidence || 0);
                          const statusStyle = statusBadgeMeta(row.status);
                          return (
                            <tr
                              key={row.id}
                              className="transition-colors hover:bg-neutral-50/75 dark:hover:bg-neutral-800/35"
                            >
                              <td className="px-5 py-3.5 font-medium text-neutral-900 dark:text-neutral-100">
                                {row.cropName}
                              </td>
                              <td className="px-4 py-3.5">
                                <div className="font-medium text-neutral-900 dark:text-neutral-100">
                                  {row.diseaseName}
                                </div>
                                {row.createdAt && (
                                  <div className="mt-0.5 font-mono text-[11px] text-neutral-400">
                                    {formatDateLabel(row.createdAt)}
                                  </div>
                                )}
                              </td>
                              <td className="px-4 py-3.5">
                                <span
                                  className={cn(
                                    "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium",
                                    statusStyle.badge,
                                  )}
                                >
                                  <span className={cn("h-1.5 w-1.5 rounded-full", statusStyle.dot)} />
                                  {row.statusLabel}
                                </span>
                              </td>
                              <td className="px-4 py-3.5">
                                <div className="flex items-center gap-2.5">
                                  <div className="h-1.5 w-14 overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-800">
                                    <div
                                      className={cn(
                                        "h-full rounded-full",
                                        pct >= 80
                                          ? "bg-emerald-600 dark:bg-emerald-400"
                                          : pct >= 50
                                            ? "bg-amber-500"
                                            : "bg-rose-500",
                                      )}
                                      style={{ width: `${pct}%` }}
                                    />
                                  </div>
                                  <span className="font-mono font-medium tabular-nums text-neutral-700 dark:text-neutral-200">
                                    {pct}%
                                  </span>
                                </div>
                              </td>
                              <td className="px-5 py-3.5 text-right">
                                <a
                                  href={row.resultUrl}
                                  className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-neutral-600 transition hover:bg-neutral-100 hover:text-neutral-950 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-white"
                                >
                                  <span>{table.viewResult || (isKhmer ? "បើក" : "View")}</span>
                                  <ChevronRight className="h-3.5 w-3.5" />
                                </a>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>

            {/* Weather & Field Conditions */}
            <WeatherIntelligenceCard
              endpoint={d.weather.endpoint}
              lang={d.weather.lang}
              fallbackLat={d.weather.fallbackLat}
              fallbackLon={d.weather.fallbackLon}
              labels={bootstrap.ui.weather || {}}
            />
          </div>

          {/* Right Sidebar Column */}
          <div className="min-w-0 space-y-6 lg:col-span-4">
            {/* Recent Agronomy Questions */}
            <div className={cn(surfaceClass, "min-w-0 overflow-hidden")}>
              <div className="flex items-center justify-between gap-2 border-b border-neutral-200/80 px-4 py-3.5 dark:border-neutral-800 sm:px-5">
                <h2 className="font-display text-sm font-semibold text-neutral-950 dark:text-white">
                  {sections.aiQuestions || (isKhmer ? "សំណួរកសិកម្មថ្មីៗ" : "Recent Consultations")}
                </h2>
                <a
                  href="/farmer/chat"
                  className="text-xs font-medium text-neutral-600 transition hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white"
                >
                  {isKhmer ? "សន្ទនាថ្មី" : "New chat"}
                </a>
              </div>

              {d.aiQuestions.length === 0 ? (
                <div className="px-5 py-8 text-center text-xs">
                  <p className="text-neutral-500 dark:text-neutral-400">
                    {sections.noAiQuestions || (isKhmer ? "មិនទាន់មានសំណួរថ្មីៗទេ។" : "No agronomy questions yet.")}
                  </p>
                  <a
                    href="/farmer/chat"
                    className="mt-3 inline-flex h-8 items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 text-xs font-medium text-neutral-800 transition hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
                  >
                    <MessageSquare className="h-3.5 w-3.5 text-neutral-500" />
                    <span>{isKhmer ? "សួរអ្នកជំនាញ AI" : "Ask Agricultural Expert"}</span>
                  </a>
                </div>
              ) : (
                <ul className="divide-y divide-neutral-200/75 dark:divide-neutral-800">
                  {d.aiQuestions.map((q) => (
                    <li key={q.id}>
                      <a
                        href={q.chatUrl}
                        className="group block px-4 py-3.5 text-xs transition-colors hover:bg-neutral-50/80 dark:hover:bg-neutral-800/40 sm:px-5"
                      >
                        <p className="line-clamp-2 font-medium leading-relaxed text-neutral-900 dark:text-neutral-100">
                          {q.message}
                        </p>
                        <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-neutral-500 dark:text-neutral-400">
                          <span className="truncate font-medium text-neutral-700 group-hover:text-neutral-950 dark:text-neutral-300 dark:group-hover:text-white">
                            {q.title || (isKhmer ? "បន្តការសន្ទនា" : "Open conversation")}
                          </span>
                          {q.createdAt && (
                            <span className="shrink-0 font-mono text-[10.5px] text-neutral-400">
                              {formatDateLabel(q.createdAt)}
                            </span>
                          )}
                        </div>
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Quick Crop Launch & Field Resources */}
            <div className={cn(surfaceClass, "min-w-0 overflow-hidden")}>
              <div className="flex items-center justify-between gap-2 border-b border-neutral-200/80 px-4 py-3.5 dark:border-neutral-800 sm:px-5">
                <h2 className="font-display text-sm font-semibold text-neutral-950 dark:text-white">
                  {sections.crops || (isKhmer ? "វិនិច្ឆ័យរហ័សតាមដំណាំ" : "Diagnose by Crop")}
                </h2>
                <span className="font-mono text-[11px] text-neutral-400">
                  {d.crops.length}
                </span>
              </div>

              <div className="p-4 sm:p-5">
                {d.crops.length === 0 ? (
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    {sections.noCrops || "No crops available yet."}
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {d.crops.map((crop) => (
                      <a
                        key={crop.id}
                        href={crop.diagnoseUrl}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-neutral-50/70 px-3 py-1.5 text-xs font-medium text-neutral-800 transition hover:border-neutral-300 hover:bg-neutral-100 dark:border-neutral-800 dark:bg-neutral-800/60 dark:text-neutral-200 dark:hover:border-neutral-700 dark:hover:bg-neutral-800"
                      >
                        <Sprout className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                        <span>{crop.name}</span>
                      </a>
                    ))}
                  </div>
                )}
              </div>

              {/* Quiet Utility Footer Links */}
              <div className="grid grid-cols-2 divide-x divide-neutral-200/80 border-t border-neutral-200/80 text-xs dark:divide-neutral-800 dark:border-neutral-800">
                <a
                  href={d.diseasesUrl}
                  className="flex items-center justify-center gap-1.5 py-3 font-medium text-neutral-600 transition hover:bg-neutral-50 hover:text-neutral-950 dark:text-neutral-400 dark:hover:bg-neutral-800/40 dark:hover:text-white"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>{isKhmer ? "បញ្ជីជំងឺ" : "Disease Atlas"}</span>
                </a>
                {d.newsUrl ? (
                  <a
                    href={d.newsUrl}
                    className="flex items-center justify-center gap-1.5 py-3 font-medium text-neutral-600 transition hover:bg-neutral-50 hover:text-neutral-950 dark:text-neutral-400 dark:hover:bg-neutral-800/40 dark:hover:text-white"
                  >
                    <Newspaper className="h-3.5 w-3.5" />
                    <span>{isKhmer ? "ព័ត៌មានកសិកម្ម" : "Agri News"}</span>
                  </a>
                ) : (
                  <a
                    href={d.historyUrl}
                    className="flex items-center justify-center gap-1.5 py-3 font-medium text-neutral-600 transition hover:bg-neutral-50 hover:text-neutral-950 dark:text-neutral-400 dark:hover:bg-neutral-800/40 dark:hover:text-white"
                  >
                    <ClipboardList className="h-3.5 w-3.5" />
                    <span>{isKhmer ? "ប្រវត្តិ" : "History"}</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </section>
      </div>
    </WorkspaceShell>
  );
}
