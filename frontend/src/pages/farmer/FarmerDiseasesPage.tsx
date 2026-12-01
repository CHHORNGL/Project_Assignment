import React, { useMemo, useState } from "react";
import { BookOpen, ChevronRight, Search, Sprout, X } from "lucide-react";
import type { AppBootstrap } from "@/types/app";
import { WorkspaceShell } from "@/components/layout/WorkspaceShell";
import { buildNavSections } from "@/lib/navigation";
import { cn } from "@/lib/utils";

interface AtlasData {
  crops: Array<{ id: number; name: string; description: string; diagnoseUrl: string }>;
  diseases: Array<{
    id: number;
    cropId: number | null;
    cropName: string;
    name: string;
    description: string;
    treatment: string;
    severity: string;
  }>;
}

const SURFACE_CLASS =
  "rounded-2xl border border-neutral-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:border-neutral-800 dark:bg-neutral-900/75 dark:shadow-none";

function severityBadgeClass(severity: string): { dot: string; badge: string } {
  const lower = severity.toLowerCase();
  if (lower.includes("high") || lower.includes("severe") || lower.includes("critical")) {
    return {
      dot: "bg-rose-500",
      badge:
        "border-rose-200/80 bg-rose-50/70 text-rose-800 dark:border-rose-500/25 dark:bg-rose-500/10 dark:text-rose-300",
    };
  }
  if (lower.includes("low") || lower.includes("mild")) {
    return {
      dot: "bg-emerald-500",
      badge:
        "border-emerald-200/80 bg-emerald-50/70 text-emerald-800 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-300",
    };
  }
  return {
    dot: "bg-amber-500",
    badge:
      "border-amber-200/80 bg-amber-50/70 text-amber-800 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-300",
  };
}

export default function FarmerDiseasesPage({
  bootstrap,
}: {
  bootstrap: AppBootstrap<AtlasData>;
}) {
  const isKhmer = bootstrap.lang === "km";
  const d = bootstrap.data;
  const [search, setSearch] = useState("");
  const [selectedCrop, setSelectedCrop] = useState<number | "ALL">("ALL");

  const filteredDiseases = useMemo(() => {
    const q = search.trim().toLowerCase();
    return d.diseases.filter((dis) => {
      if (selectedCrop !== "ALL" && dis.cropId !== selectedCrop) return false;
      if (!q) return true;
      return (
        dis.name.toLowerCase().includes(q) ||
        dis.cropName.toLowerCase().includes(q) ||
        dis.description.toLowerCase().includes(q)
      );
    });
  }, [d.diseases, search, selectedCrop]);

  return (
    <WorkspaceShell
      bootstrap={bootstrap}
      navSections={buildNavSections(bootstrap)}
      pageTitle={bootstrap.ui.pageTitle}
      pageSubtitle={bootstrap.ui.pageSubtitle}
    >
      <div className="space-y-6">
        {/* Clean Search & Crop Filter Bar */}
        <div
          className={cn(
            SURFACE_CLASS,
            "flex flex-col gap-3 p-3.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:p-4",
          )}
        >
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={isKhmer ? "ស្វែងរកជំងឺ ឬដំណាំ..." : "Search disease or crop..."}
              className="diag-input h-9 py-1.5 pl-9 pr-8 text-xs"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex w-full flex-nowrap items-center gap-1.5 overflow-x-auto pb-1 sm:w-auto sm:flex-wrap sm:overflow-visible sm:pb-0">
            <button
              type="button"
              onClick={() => setSelectedCrop("ALL")}
              className={cn(
                "inline-flex h-8 shrink-0 items-center whitespace-nowrap rounded-lg border px-3 text-xs font-medium transition-colors",
                selectedCrop === "ALL"
                  ? "border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-neutral-950"
                  : "border-neutral-200/90 bg-white text-neutral-600 hover:border-neutral-300 hover:text-neutral-950 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:border-neutral-700",
              )}
            >
              {isKhmer ? "ដំណាំទាំងអស់" : "All Crops"}
            </button>
            {d.crops.map((crop) => {
              const active = selectedCrop === crop.id;
              return (
                <button
                  key={crop.id}
                  type="button"
                  onClick={() => setSelectedCrop(crop.id)}
                  className={cn(
                    "inline-flex h-8 shrink-0 items-center whitespace-nowrap rounded-lg border px-3 text-xs font-medium transition-colors",
                    active
                      ? "border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-neutral-950"
                      : "border-neutral-200/90 bg-white text-neutral-600 hover:border-neutral-300 hover:text-neutral-950 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:border-neutral-700",
                  )}
                >
                  {crop.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Crops Quick-Diagnose Strip */}
        {d.crops.length > 0 && (
          <section className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
            {d.crops.map((crop) => (
              <div
                key={crop.id}
                className={cn(
                  SURFACE_CLASS,
                  "group flex min-w-0 flex-col justify-between p-4 transition-colors hover:border-neutral-300 dark:hover:border-neutral-700",
                )}
              >
                <div className="min-w-0">
                  <div className="mb-2 flex items-center gap-2">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-neutral-200/90 bg-neutral-50 text-emerald-600 dark:border-neutral-800 dark:bg-neutral-800/70 dark:text-emerald-400">
                      <Sprout className="h-3.5 w-3.5" />
                    </span>
                    <h3 className="min-w-0 truncate font-display text-sm font-semibold text-neutral-950 dark:text-white">
                      {crop.name}
                    </h3>
                  </div>
                  {crop.description && (
                    <p className="line-clamp-2 break-words text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">
                      {crop.description}
                    </p>
                  )}
                </div>
                <a
                  href={crop.diagnoseUrl}
                  className="mt-3.5 inline-flex items-center gap-1 text-xs font-medium text-neutral-700 transition-colors hover:text-neutral-950 dark:text-neutral-300 dark:hover:text-white"
                >
                  <span>
                    {isKhmer ? `វិនិច្ឆ័យ ${crop.name}` : `Diagnose ${crop.name}`}
                  </span>
                  <ChevronRight className="h-3.5 w-3.5 text-neutral-400 transition-transform group-hover:translate-x-0.5" />
                </a>
              </div>
            ))}
          </section>
        )}

        {/* Disease Atlas Directory */}
        <section className="space-y-3">
          <div className="flex items-center justify-between px-0.5">
            <h2 className="font-mono text-[11px] font-medium uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
              {isKhmer ? "បញ្ជីជំងឺដំណាំ" : "Disease Reference Directory"}
            </h2>
            <span className="font-mono text-[11px] tabular-nums text-neutral-400">
              {filteredDiseases.length} / {d.diseases.length}
            </span>
          </div>

          {filteredDiseases.length === 0 ? (
            <div className={cn(SURFACE_CLASS, "px-6 py-12 text-center")}>
              <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl border border-neutral-200 bg-neutral-50 text-neutral-400 dark:border-neutral-800 dark:bg-neutral-800/70">
                <BookOpen className="h-4 w-4" />
              </div>
              <p className="text-sm font-semibold text-neutral-900 dark:text-white">
                {isKhmer ? "រកមិនឃើញជំងឺដែលត្រូវគ្នាទេ" : "No matching diseases found"}
              </p>
              <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
                {isKhmer
                  ? "សាកល្បងពាក្យស្វែងរកផ្សេង ឬជ្រើសរើសដំណាំទាំងអស់។"
                  : "Try a different keyword or reset the crop filter."}
              </p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {filteredDiseases.map((dis) => {
                const sev = dis.severity ? severityBadgeClass(dis.severity) : null;
                return (
                  <article
                    key={dis.id}
                    className={cn(
                      SURFACE_CLASS,
                      "flex min-w-0 flex-col justify-between p-4 sm:p-5",
                    )}
                  >
                    <div className="min-w-0">
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="min-w-0">
                          <span className="font-mono text-[10.5px] font-medium uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                            {dis.cropName || (isKhmer ? "ទូទៅ" : "General")}
                          </span>
                          <h3 className="mt-1 flex items-start gap-2 break-words font-display text-[15px] font-semibold text-neutral-950 dark:text-white">
                            <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-neutral-400 dark:text-neutral-500" />
                            <span className="min-w-0 break-words">{dis.name}</span>
                          </h3>
                        </div>
                        {sev && (
                          <span
                            className={cn(
                              "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10.5px] font-medium",
                              sev.badge,
                            )}
                          >
                            <span className={cn("h-1.5 w-1.5 rounded-full", sev.dot)} />
                            {dis.severity}
                          </span>
                        )}
                      </div>

                      {dis.description && (
                        <p className="mt-2.5 break-words text-xs leading-relaxed text-neutral-600 dark:text-neutral-300">
                          {dis.description}
                        </p>
                      )}
                    </div>

                    {dis.treatment && (
                      <div className="mt-3.5 rounded-xl border border-neutral-200/80 bg-neutral-50/70 p-3 text-xs leading-relaxed text-neutral-700 dark:border-neutral-800 dark:bg-neutral-950/60 dark:text-neutral-300">
                        <span className="font-semibold text-neutral-950 dark:text-white">
                          {isKhmer ? "វិធីព្យាបាល៖ " : "Treatment: "}
                        </span>
                        <span className="break-words">{dis.treatment}</span>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </WorkspaceShell>
  );
}
