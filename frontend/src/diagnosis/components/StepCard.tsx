import type { ReactNode } from "react";

export interface StepCardProps {
  eyebrow?: string;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  aside?: ReactNode;
}

export default function StepCard({
  eyebrow,
  title,
  description,
  children,
  footer,
  aside,
}: StepCardProps) {
  return (
    <section className="diag-step-card">
      <div className="flex flex-col gap-3 border-b border-neutral-200/80 pb-4 dark:border-neutral-800 lg:flex-row lg:items-start lg:justify-between">
        <div className="max-w-2xl">
          {eyebrow ? (
            <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
              {eyebrow}
            </p>
          ) : null}
          <h2 className="mt-1 font-display text-lg font-semibold tracking-tight text-neutral-950 dark:text-white sm:text-xl">
            {title}
          </h2>
          {description ? (
            <p className="mt-1 text-xs leading-relaxed text-neutral-500 dark:text-neutral-400 sm:text-[13px]">
              {description}
            </p>
          ) : null}
        </div>
        {aside ? <div className="shrink-0">{aside}</div> : null}
      </div>

      <div className="mt-5">{children}</div>

      {footer ? (
        <div className="mt-6 border-t border-neutral-200/80 pt-4 dark:border-neutral-800">{footer}</div>
      ) : null}
    </section>
  );
}
