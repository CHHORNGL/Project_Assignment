import { Check } from "lucide-react";

export interface StepItem {
  id: string;
  label: string;
  description?: string;
}

export interface StepperProps {
  steps: StepItem[];
  currentStep: number;
  title: string;
  stepProgressText: string;
  hint: string;
  onStepSelect?: (stepNumber: number) => void;
}

function stepState(stepNumber: number, currentStep: number): "complete" | "current" | "upcoming" {
  if (stepNumber < currentStep) return "complete";
  if (stepNumber === currentStep) return "current";
  return "upcoming";
}

export default function Stepper({
  steps,
  currentStep,
  title,
  stepProgressText,
  hint,
  onStepSelect,
}: StepperProps) {
  const progressPct = steps.length > 0 ? Math.round((currentStep / steps.length) * 100) : 0;

  return (
    <div className="diag-panel overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200/80 bg-neutral-50/70 px-4 py-2.5 dark:border-neutral-800 dark:bg-neutral-950/40 sm:px-5">
        <div className="flex items-center gap-2.5">
          <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
            {title}
          </span>
          <span aria-hidden="true" className="h-3.5 w-px bg-neutral-200 dark:bg-neutral-800" />
          <span className="font-mono text-xs font-semibold tabular-nums text-neutral-950 dark:text-white">
            {stepProgressText}
          </span>
        </div>
        <span className="text-xs text-neutral-500 dark:text-neutral-400">{hint}</span>
      </div>

      {/* Crisp hairline progress bar */}
      <div className="h-0.5 w-full bg-neutral-100 dark:bg-neutral-800">
        <div
          className="h-full bg-neutral-900 transition-[width] duration-300 ease-out dark:bg-white"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      <div className="p-2.5 sm:px-5 sm:py-3.5">
        <div className="grid grid-cols-2 gap-1.5 sm:gap-2.5 lg:grid-cols-4">
          {steps.map((step, index) => {
            const number = index + 1;
            const state = stepState(number, currentStep);
            const complete = state === "complete";
            const current = state === "current";
            const clickable = complete && typeof onStepSelect === "function";

            return (
              <button
                key={step.id}
                type="button"
                disabled={!clickable}
                onClick={() => {
                  if (clickable) onStepSelect(number);
                }}
                aria-current={current ? "step" : undefined}
                className={[
                  "flex min-w-0 items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition-colors duration-150 disabled:cursor-default disabled:opacity-100 sm:px-3.5 sm:py-2.5",
                  current
                    ? "border-neutral-900/20 bg-neutral-100/80 dark:border-neutral-700 dark:bg-neutral-800/80"
                    : complete
                      ? "border-neutral-200/80 bg-white hover:border-neutral-300 hover:bg-neutral-50/70 dark:border-neutral-800 dark:bg-neutral-900/50 dark:hover:border-neutral-700"
                      : "border-transparent bg-transparent opacity-65",
                ].join(" ")}
              >
                <span
                  className={[
                    "flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-semibold transition-colors sm:h-7 sm:w-7",
                    complete
                      ? "bg-emerald-600/12 text-emerald-700 ring-1 ring-emerald-600/25 dark:bg-emerald-500/15 dark:text-emerald-400 dark:ring-emerald-500/30"
                      : current
                        ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-950"
                        : "bg-neutral-100 text-neutral-500 dark:bg-neutral-800 dark:text-neutral-400",
                  ].join(" ")}
                >
                  {complete ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : number}
                </span>
                <div className="min-w-0">
                  <p
                    className={[
                      "truncate text-xs",
                      current
                        ? "font-semibold text-neutral-950 dark:text-white"
                        : complete
                          ? "font-medium text-neutral-800 dark:text-neutral-200"
                          : "font-medium text-neutral-500 dark:text-neutral-400",
                    ].join(" ")}
                  >
                    {step.label}
                  </p>
                  {step.description && (
                    <p className="mt-0.5 hidden truncate text-[11px] text-slate-500 dark:text-slate-400 sm:block">
                      {step.description}
                    </p>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
