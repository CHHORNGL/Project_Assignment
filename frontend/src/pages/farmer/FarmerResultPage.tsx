import React, { useState } from "react";
import {
  Check,
  CheckCircle2,
  ExternalLink,
  ListChecks,
  MessageSquare,
  RotateCcw,
  ShieldAlert,
  Sprout,
  ThumbsDown,
  ThumbsUp,
} from "lucide-react";
import type { AppBootstrap } from "@/types/app";
import { WorkspaceShell } from "@/components/layout/WorkspaceShell";
import { buildNavSections } from "@/lib/navigation";
import { useToast } from "@/context/ToastContext";
import { cn } from "@/lib/utils";

interface ResultBootstrapData {
  diagnosis: {
    id: number;
    diseaseLabel: string;
    cropLabel: string;
    createdAt?: string | null;
    status: string;
    statusLabel: string;
    confidencePercent: number | null;
    confidenceLevelLabel: string;
    categoryLabel: string;
    confirmedSymptoms: string[];
    causeText: string;
    treatmentSteps: string[];
    preventionTips: string[];
    references: string[];
    knowledgeImageUrl?: string | null;
    feedbackRating: string;
    feedbackComment: string;
    feedbackUrl: string;
  };
  symptomBreakdown: Array<{ name?: string; contribution?: number }>;
  rankedCandidates: Array<{
    diseaseName: string;
    matchedSymptoms: string[];
    matchPercent: number;
    tierLabel: string;
    treatment: string;
  }>;
  possibleDiseases: Array<{ id?: number; name: string }>;
  actions: {
    newDiagnosisUrl: string;
    chatUrl: string;
    historyUrl: string;
  };
}

const SURFACE_CLASS =
  "rounded-2xl border border-neutral-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:border-neutral-800 dark:bg-neutral-900/75 dark:shadow-none";

export default function FarmerResultPage({
  bootstrap,
}: {
  bootstrap: AppBootstrap<ResultBootstrapData>;
}) {
  const isKhmer = bootstrap.lang === "km";
  const d = bootstrap.data;
  const diag = d.diagnosis;
  const { pushToast } = useToast();

  const [rating, setRating] = useState(diag.feedbackRating || "");
  const [comment, setComment] = useState(diag.feedbackComment || "");
  const [submittingFeedback, setSubmittingFeedback] = useState(false);

  const confidenceVal =
    diag.confidencePercent !== null
      ? Math.max(0, Math.min(100, Number(diag.confidencePercent) || 0))
      : null;

  const confidenceBarColor =
    confidenceVal === null
      ? "bg-neutral-400"
      : confidenceVal >= 75
        ? "bg-emerald-600 dark:bg-emerald-400"
        : confidenceVal >= 45
          ? "bg-amber-500"
          : "bg-rose-500";

  const handleFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rating) return;
    setSubmittingFeedback(true);
    try {
      const formData = new FormData();
      formData.append("csrf_token", bootstrap.csrfToken);
      formData.append("rating", rating);
      formData.append("comment", comment);
      const res = await fetch(diag.feedbackUrl, {
        method: "POST",
        credentials: "include",
        body: formData,
      });
      if (res.ok) {
        pushToast("success", isKhmer ? "បានរក្សាទុកមតិយោបល់។ សូមអរគុណ!" : "Feedback saved. Thank you!");
      } else {
        pushToast("danger", isKhmer ? "មិនអាចរក្សាទុកមតិយោបល់បានទេ។" : "Could not save feedback.");
      }
    } finally {
      setSubmittingFeedback(false);
    }
  };

  return (
    <WorkspaceShell
      bootstrap={bootstrap}
      navSections={buildNavSections(bootstrap)}
      pageTitle={bootstrap.ui.pageTitle}
      pageSubtitle={bootstrap.ui.pageSubtitle}
      headerActions={
        <div className="flex flex-wrap items-center gap-2">
          <a
            href={d.actions.chatUrl}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-neutral-200/90 bg-white px-3 text-xs font-medium text-neutral-800 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-colors hover:border-neutral-300 hover:bg-neutral-50 hover:text-neutral-950 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:border-neutral-700 dark:hover:bg-neutral-800"
          >
            <MessageSquare className="h-3.5 w-3.5 text-neutral-500 dark:text-neutral-400" />
            <span>{isKhmer ? "សួរអ្នកជំនាញ" : "Ask Expert"}</span>
          </a>
          <a
            href={d.actions.newDiagnosisUrl}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-neutral-900 px-3 text-xs font-semibold text-white transition-colors hover:bg-neutral-800 dark:bg-white dark:text-neutral-950 dark:hover:bg-neutral-200"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{isKhmer ? "វិនិច្ឆ័យថ្មី" : "New Diagnosis"}</span>
          </a>
        </div>
      }
    >
      <div className="space-y-6">
        {/* Editorial Diagnosis Summary Card */}
        <section className={cn(SURFACE_CLASS, "grid gap-5 p-4 sm:gap-6 sm:p-6 lg:grid-cols-12")}>
          <div className="min-w-0 space-y-3.5 lg:col-span-8">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-md border border-neutral-200/90 bg-neutral-50 px-2.5 py-1 text-xs font-medium text-neutral-800 dark:border-neutral-800 dark:bg-neutral-800/70 dark:text-neutral-200">
                <Sprout className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>{diag.cropLabel}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50/70 px-2.5 py-1 text-xs font-medium text-emerald-800 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                <span>{diag.statusLabel}</span>
              </span>
              {diag.categoryLabel && (
                <span className="rounded-md bg-neutral-100 px-2.5 py-1 text-xs font-medium text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
                  {diag.categoryLabel}
                </span>
              )}
              <span className="font-mono text-xs text-neutral-400">#{diag.id}</span>
            </div>

            <h2 className="break-words font-display text-xl font-semibold tracking-tight text-neutral-950 dark:text-white sm:text-2xl">
              {diag.diseaseLabel}
            </h2>

            {diag.causeText && (
              <p className="break-words text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
                {diag.causeText}
              </p>
            )}

            {diag.confirmedSymptoms.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {diag.confirmedSymptoms.map((sym) => (
                  <span
                    key={sym}
                    className="inline-flex max-w-full items-center gap-1.5 rounded-md border border-neutral-200/80 bg-neutral-50/70 px-2.5 py-1 text-xs font-medium text-neutral-700 dark:border-neutral-800 dark:bg-neutral-950/60 dark:text-neutral-300"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    <span className="break-words">{sym}</span>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Clean Confidence Telemetry Panel */}
          <div className="flex min-w-0 flex-col justify-between rounded-xl border border-neutral-200/90 bg-neutral-50/80 p-4 dark:border-neutral-800 dark:bg-neutral-950/60 sm:p-5 lg:col-span-4">
            <div>
              <div className="flex items-center justify-between gap-2">
                <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                  {bootstrap.ui.sections?.confidence || "Confidence"}
                </p>
                {diag.confidenceLevelLabel && (
                  <span className="rounded-md bg-white px-2 py-0.5 text-[11px] font-medium text-neutral-700 ring-1 ring-neutral-200/80 dark:bg-neutral-900 dark:text-neutral-300 dark:ring-neutral-800">
                    {diag.confidenceLevelLabel}
                  </span>
                )}
              </div>

              <p className="mt-2 font-display text-3xl font-semibold tracking-tight tabular-nums text-neutral-950 dark:text-white sm:text-4xl">
                {confidenceVal !== null ? `${confidenceVal}%` : "--"}
              </p>

              {confidenceVal !== null && (
                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-neutral-200/80 dark:bg-neutral-800">
                  <div
                    className={cn("h-full rounded-full transition-all duration-500", confidenceBarColor)}
                    style={{ width: `${confidenceVal}%` }}
                  />
                </div>
              )}
            </div>

            {diag.knowledgeImageUrl && (
              <img
                src={diag.knowledgeImageUrl}
                alt={diag.diseaseLabel}
                className="mt-4 h-32 w-full rounded-lg border border-neutral-200/80 object-cover dark:border-neutral-800"
              />
            )}
          </div>
        </section>

        {/* Treatment & Prevention */}
        <section className="grid gap-5 sm:gap-6 md:grid-cols-2">
          <div className={cn(SURFACE_CLASS, "min-w-0 overflow-hidden")}>
            <div className="flex items-center gap-2 border-b border-neutral-200/80 px-4 py-3.5 dark:border-neutral-800 sm:px-5">
              <ListChecks className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <h3 className="font-display text-sm font-semibold text-neutral-950 dark:text-white">
                {bootstrap.ui.sections?.treatment || "Treatment Steps"}
              </h3>
            </div>
            <div className="p-4 sm:p-5">
              {diag.treatmentSteps.length === 0 ? (
                <p className="text-xs text-neutral-500 dark:text-neutral-400">
                  {bootstrap.ui.labels?.noTreatment || "Consult an expert before applying treatment."}
                </p>
              ) : (
                <ol className="space-y-3 text-sm text-neutral-700 dark:text-neutral-300">
                  {diag.treatmentSteps.map((step, i) => (
                    <li key={i} className="flex min-w-0 gap-3">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-neutral-100 font-mono text-[11px] font-semibold text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300">
                        {i + 1}
                      </span>
                      <span className="min-w-0 break-words leading-relaxed">{step}</span>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </div>

          <div className={cn(SURFACE_CLASS, "min-w-0 overflow-hidden")}>
            <div className="flex items-center gap-2 border-b border-neutral-200/80 px-4 py-3.5 dark:border-neutral-800 sm:px-5">
              <ShieldAlert className="h-4 w-4 shrink-0 text-amber-500" />
              <h3 className="font-display text-sm font-semibold text-neutral-950 dark:text-white">
                {bootstrap.ui.sections?.prevention || "Prevention Tips"}
              </h3>
            </div>
            <div className="p-4 sm:p-5">
              {diag.preventionTips.length === 0 ? (
                <p className="text-xs text-neutral-500 dark:text-neutral-400">
                  {bootstrap.ui.labels?.noPrevention || "Follow integrated crop management guidelines."}
                </p>
              ) : (
                <ul className="space-y-2.5 text-sm text-neutral-700 dark:text-neutral-300">
                  {diag.preventionTips.map((tip, i) => (
                    <li key={i} className="flex min-w-0 items-start gap-2.5">
                      <span className="mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
                        <Check className="h-2.5 w-2.5" strokeWidth={2.5} />
                      </span>
                      <span className="min-w-0 break-words leading-relaxed">{tip}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>

        {/* Differential Match Ranking */}
        {d.rankedCandidates.length > 0 && (
          <section className={cn(SURFACE_CLASS, "min-w-0 overflow-hidden")}>
            <div className="flex items-center justify-between gap-2 border-b border-neutral-200/80 px-4 py-3.5 dark:border-neutral-800 sm:px-5">
              <h3 className="font-display text-sm font-semibold text-neutral-950 dark:text-white">
                {bootstrap.ui.sections?.ranking || "Differential Match Ranking"}
              </h3>
              <span className="font-mono text-[11px] text-neutral-400">
                {d.rankedCandidates.length}
              </span>
            </div>
            <div className="divide-y divide-neutral-200/80 dark:divide-neutral-800">
              {d.rankedCandidates.map((cand, idx) => (
                <div key={idx} className="min-w-0 p-4 sm:px-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-neutral-100 font-mono text-[10.5px] font-semibold text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
                        #{idx + 1}
                      </span>
                      <span className="min-w-0 break-words font-display text-sm font-semibold text-neutral-950 dark:text-white">
                        {cand.diseaseName}
                      </span>
                    </div>
                    <span className="shrink-0 rounded-md border border-neutral-200/90 bg-neutral-50 px-2 py-0.5 font-mono text-xs font-medium tabular-nums text-neutral-700 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-300">
                      {cand.matchPercent}% · {cand.tierLabel}
                    </span>
                  </div>
                  {cand.treatment && (
                    <p className="mt-1.5 break-words text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">
                      {cand.treatment}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* References + Feedback */}
        <section className="grid gap-5 sm:gap-6 md:grid-cols-2">
          {diag.references.length > 0 && (
            <div className={cn(SURFACE_CLASS, "min-w-0 overflow-hidden")}>
              <div className="border-b border-neutral-200/80 px-4 py-3.5 dark:border-neutral-800 sm:px-5">
                <h3 className="font-display text-sm font-semibold text-neutral-950 dark:text-white">
                  {bootstrap.ui.sections?.references || "References"}
                </h3>
              </div>
              <ul className="space-y-2 p-4 text-xs sm:p-5">
                {diag.references.map((ref, i) => (
                  <li key={i} className="min-w-0">
                    <a
                      href={ref}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex max-w-full items-start gap-1.5 break-all font-medium text-neutral-700 transition-colors hover:text-neutral-950 hover:underline dark:text-neutral-300 dark:hover:text-white"
                    >
                      <span>{ref}</span>
                      <ExternalLink className="mt-0.5 h-3 w-3 shrink-0 text-neutral-400" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <form onSubmit={handleFeedback} className={cn(SURFACE_CLASS, "min-w-0 overflow-hidden")}>
            <div className="border-b border-neutral-200/80 px-4 py-3.5 dark:border-neutral-800 sm:px-5">
              <h3 className="font-display text-sm font-semibold text-neutral-950 dark:text-white">
                {bootstrap.ui.labels?.feedbackQuestion || "Was this diagnosis helpful?"}
              </h3>
            </div>
            <div className="space-y-3 p-4 sm:p-5">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setRating("helpful")}
                  className={cn(
                    "inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border px-4 text-xs font-medium transition-colors sm:flex-initial",
                    rating === "helpful"
                      ? "border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-neutral-950"
                      : "border-neutral-200/90 bg-white text-neutral-700 hover:border-neutral-300 hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300",
                  )}
                >
                  <ThumbsUp className="h-3.5 w-3.5" />
                  <span>{isKhmer ? "មានប្រយោជន៍" : "Helpful"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRating("not_helpful")}
                  className={cn(
                    "inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border px-4 text-xs font-medium transition-colors sm:flex-initial",
                    rating === "not_helpful"
                      ? "border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-neutral-950"
                      : "border-neutral-200/90 bg-white text-neutral-700 hover:border-neutral-300 hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300",
                  )}
                >
                  <ThumbsDown className="h-3.5 w-3.5" />
                  <span>{isKhmer ? "ត្រូវការពិនិត្យបន្ថែម" : "Needs Review"}</span>
                </button>
              </div>
              <input
                type="text"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder={isKhmer ? "មតិយោបល់បន្ថែម (ជាជម្រើស)..." : "Optional comment..."}
                className="diag-input h-9 text-xs"
              />
              <button
                type="submit"
                disabled={!rating || submittingFeedback}
                className="diag-primary-button h-9 px-4"
              >
                {isKhmer ? "ផ្ញើមតិយោបល់" : "Submit Feedback"}
              </button>
            </div>
          </form>
        </section>
      </div>
    </WorkspaceShell>
  );
}
