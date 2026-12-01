import { Moon, Sun, Monitor } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { cn } from "@/lib/utils";

export function ThemeToggle({
  showSystem = false,
  variant = "default",
  className = "",
}: {
  showSystem?: boolean;
  variant?: "default" | "phoenix";
  className?: string;
}) {
  const { theme, isDark, setTheme, toggleDark } = useTheme();
  const isPhoenix = variant === "phoenix";

  if (showSystem) {
    return (
      <div
        className={cn(
          "inline-flex items-center gap-0.5 rounded-lg border border-neutral-200/90 bg-neutral-100/80 p-0.5 dark:border-neutral-800 dark:bg-neutral-900",
          className,
        )}
        role="group"
        aria-label="Theme mode"
      >
        {(
          [
            { id: "light", label: "Light", icon: Sun },
            { id: "system", label: "System", icon: Monitor },
            { id: "dark", label: "Dark", icon: Moon },
          ] as const
        ).map(({ id, label, icon: Icon }) => {
          const active = theme === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setTheme(id)}
              title={label}
              aria-label={label}
              aria-pressed={active}
              className={cn(
                "flex h-7 w-7 items-center justify-center rounded-md text-xs transition-all",
                active
                  ? "bg-white text-neutral-950 shadow-[0_1px_2px_rgba(0,0,0,0.06)] ring-1 ring-neutral-200/70 dark:bg-neutral-800 dark:text-white dark:ring-neutral-700"
                  : "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100",
              )}
            >
              <Icon className="h-3.5 w-3.5" />
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={toggleDark}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className={cn(
        isPhoenix
          ? "inline-flex h-9 w-9 items-center justify-center gap-2 rounded-lg border border-[#cbd0dd] bg-[#f5f7fa] text-xs font-semibold text-[#31374a] transition-colors hover:border-[#b3bac9] hover:bg-[#eff2f6] dark:border-[#373e53] dark:bg-[#181d2b] dark:text-[#eff2f6] dark:hover:border-[#4b546f] dark:hover:bg-[#22283a] xl:w-auto xl:px-2.5"
          : "inline-flex h-8 w-8 items-center justify-center rounded-lg border border-neutral-200/90 bg-white text-neutral-600 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-colors hover:border-neutral-300 hover:bg-neutral-50 hover:text-neutral-950 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400 dark:hover:border-neutral-700 dark:hover:bg-neutral-800 dark:hover:text-white",
        className,
      )}
    >
      {isDark ? (
        <>
          <Sun className={cn("h-3.5 w-3.5", isPhoenix ? "text-[#e5780b]" : "text-neutral-300")} />
          {isPhoenix && <span className="hidden xl:inline">Light</span>}
        </>
      ) : (
        <>
          <Moon className={cn("h-3.5 w-3.5", isPhoenix ? "text-[#3874ff]" : "text-neutral-600")} />
          {isPhoenix && <span className="hidden xl:inline">Dark</span>}
        </>
      )}
    </button>
  );
}
