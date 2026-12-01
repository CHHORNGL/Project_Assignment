import { Check } from "lucide-react";

export interface SymptomItem {
  id: string;
  name: string;
  name_kh?: string;
}

export interface SymptomCardProps {
  symptom: SymptomItem;
  selected: boolean;
  onToggle: () => void;
  isKhmer: boolean;
  selectedText: string;
  unselectedText: string;
}

export default function SymptomCard({
  symptom,
  selected,
  onToggle,
  isKhmer,
  selectedText,
  unselectedText,
}: SymptomCardProps) {
  const name = isKhmer && symptom.name_kh ? symptom.name_kh : symptom.name;
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onToggle}
      className={[
        "diag-symptom-card",
        selected ? "diag-symptom-card-selected" : "",
      ].join(" ")}
    >
      <div className="flex items-start gap-3">
        <div
          className={[
            "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors duration-150",
            selected
              ? "border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-neutral-950"
              : "border-neutral-300 bg-white dark:border-neutral-700 dark:bg-neutral-950",
          ].join(" ")}
        >
          {selected ? <Check className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" /> : null}
        </div>
        <div className="min-w-0 flex-1">
          <p
            className={
              selected
                ? "text-[13px] font-semibold text-neutral-950 dark:text-white"
                : "text-[13px] font-medium text-neutral-800 dark:text-neutral-200"
            }
          >
            {name}
          </p>
          <p
            className={
              selected
                ? "mt-0.5 text-[11px] leading-relaxed text-emerald-700 dark:text-emerald-400"
                : "mt-0.5 text-[11px] leading-relaxed text-neutral-500 dark:text-neutral-400"
            }
          >
            {selected ? selectedText : unselectedText}
          </p>
        </div>
      </div>
    </button>
  );
}
