import React from "react";
import {
  History,
  Home,
  MessageSquare,
  Stethoscope,
  User,
  type LucideIcon,
} from "lucide-react";
import type { FarmerBottomNavId, FarmerBottomNavItem } from "@/lib/navigation";
import { cn } from "@/lib/utils";

const TAB_ICON_MAP: Record<FarmerBottomNavId, LucideIcon> = {
  home: Home,
  diagnose: Stethoscope,
  "ask-ai": MessageSquare,
  history: History,
  profile: User,
};

export function FarmerBottomNav({
  items,
  ariaLabel = "Farmer navigation",
}: {
  items: FarmerBottomNavItem[];
  ariaLabel?: string;
}) {
  if (!items.length) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-3 pb-[calc(0.625rem+env(safe-area-inset-bottom))] lg:hidden">
      <nav
        aria-label={ariaLabel}
        className="pointer-events-auto mx-auto flex w-full max-w-[430px] items-center gap-1 rounded-2xl border border-neutral-200/90 bg-white/95 p-1.5 shadow-[0_8px_30px_rgba(0,0,0,0.08),0_1px_3px_rgba(0,0,0,0.05)] backdrop-blur-2xl dark:border-neutral-800/90 dark:bg-[#111114]/95 dark:shadow-[0_14px_36px_rgba(0,0,0,0.65)]"
      >
        {items.map((item) => {
          const Icon = TAB_ICON_MAP[item.id];
          return (
            <a
              key={item.id}
              href={item.href}
              aria-current={item.active ? "page" : undefined}
              className={cn(
                "group relative flex min-h-[46px] min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900/20 dark:focus-visible:ring-white/25",
                item.active
                  ? "bg-neutral-950 text-white shadow-sm dark:bg-white dark:text-neutral-950"
                  : "text-neutral-500 hover:bg-neutral-100/80 hover:text-neutral-950 dark:text-neutral-400 dark:hover:bg-white/[0.06] dark:hover:text-neutral-100",
              )}
            >
              <Icon
                className="h-[17px] w-[17px] shrink-0"
                strokeWidth={item.active ? 2.15 : 1.75}
              />
              <span
                className={cn(
                  "max-w-full truncate text-[10px] leading-none",
                  item.active ? "font-semibold" : "font-medium",
                )}
              >
                {item.label}
              </span>
            </a>
          );
        })}
      </nav>
    </div>
  );
}
