import type { LanguageCode } from "@/types/app";
import { cn } from "@/lib/utils";

export function LanguageSwitcher({
  lang,
  enUrl = "/user/language/en",
  kmUrl = "/user/language/km",
  variant = "default",
  alwaysFull = false,
  className = "",
}: {
  lang: LanguageCode;
  enUrl?: string;
  kmUrl?: string;
  variant?: "default" | "phoenix";
  alwaysFull?: boolean;
  className?: string;
}) {
  const isPhoenix = variant === "phoenix";

  const options: Array<{ code: LanguageCode; label: string; href: string; flagClass: string }> = [
    { code: "en", label: "EN", href: enUrl, flagClass: "fi-us" },
    { code: "km", label: "KH", href: kmUrl, flagClass: "fi-kh" },
  ];

  const activeOption = options.find((opt) => opt.code === lang) || options[0];
  const nextOption = options.find((opt) => opt.code !== activeOption.code) || options[1];

  return (
    <>
      {/* Compact single toggle on narrow phones (< 640px) */}
      {!alwaysFull && (
        <a
          href={nextOption.href}
          aria-label={`Switch language to ${nextOption.label}`}
          title={`Switch to ${nextOption.label}`}
          className={cn(
            "inline-flex shrink-0 items-center gap-1.5 text-xs font-medium transition-colors sm:hidden",
            isPhoenix
              ? "h-9 rounded-lg border border-[#cbd0dd] bg-[#f5f7fa] px-2.5 font-semibold text-[#31374a] hover:bg-[#eff2f6] dark:border-[#373e53] dark:bg-[#181d2b] dark:text-[#eff2f6] dark:hover:bg-[#22283a]"
              : "h-8 rounded-lg border border-neutral-200/90 bg-white px-2 text-neutral-700 shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:border-neutral-300 hover:bg-neutral-50 hover:text-neutral-950 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:border-neutral-700 dark:hover:bg-neutral-800",
            className,
          )}
        >
          <span className={`fi ${nextOption.flagClass} rounded-[2px]`} aria-hidden="true" />
          <span>{nextOption.label}</span>
        </a>
      )}

      {/* Dual segmented switcher on sm+ (or always when alwaysFull is set) */}
      <div
        className={cn(
          alwaysFull ? "inline-flex items-center" : "hidden items-center sm:inline-flex",
          isPhoenix
            ? "h-9 gap-0.5 rounded-lg border border-[#cbd0dd] bg-[#f5f7fa] p-0.5 dark:border-[#373e53] dark:bg-[#0f111a]"
            : "h-8 gap-0.5 rounded-lg border border-neutral-200/90 bg-neutral-100/80 p-0.5 dark:border-neutral-800 dark:bg-neutral-900",
          className,
        )}
        role="navigation"
        aria-label="Language selector"
      >
        {options.map((opt) => {
          const active = lang === opt.code;
          return (
            <a
              key={opt.code}
              href={opt.href}
              aria-current={active ? "true" : undefined}
              className={cn(
                "inline-flex items-center gap-1.5 text-[11.5px] font-medium transition-all duration-150",
                alwaysFull && "flex-1 justify-center",
                isPhoenix
                  ? "h-7 rounded-md px-2.5 text-xs font-semibold"
                  : "h-[26px] rounded-[6px] px-2",
                active
                  ? isPhoenix
                    ? "bg-white text-[#141824] shadow-sm ring-1 ring-[#cbd0dd]/60 dark:bg-[#1e2436] dark:text-[#eff2f6] dark:ring-[#373e53]"
                    : "bg-white font-semibold text-neutral-950 shadow-[0_1px_2px_rgba(0,0,0,0.06)] ring-1 ring-neutral-200/70 dark:bg-neutral-800 dark:text-white dark:ring-neutral-700"
                  : isPhoenix
                    ? "text-[#6e7891] hover:text-[#141824] dark:text-[#8a94ad] dark:hover:text-[#eff2f6]"
                    : "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100",
              )}
            >
              <span className={`fi ${opt.flagClass} rounded-[2px]`} aria-hidden="true" />
              <span>{opt.label}</span>
            </a>
          );
        })}
      </div>
    </>
  );
}
