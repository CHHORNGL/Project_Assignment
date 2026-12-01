import React, { useEffect, useMemo, useState } from "react";
import {
  Check,
  ChevronRight,
  ClipboardList,
  ImagePlus,
  Search,
  Sprout,
  Stethoscope,
  X,
} from "lucide-react";
import type { AppBootstrap } from "@/types/app";
import { WorkspaceShell } from "@/components/layout/WorkspaceShell";
import { buildNavSections } from "@/lib/navigation";
import { postJson } from "@/lib/api";
import { selectCropState } from "@/lib/diagnosisHelpers";
import { cn } from "@/lib/utils";

interface SymptomOption {
  id?: number;
  name: string;
  name_kh?: string;
}

interface ClassicDiagnoseData {
  postUrl: string;
  liveEvalUrl: string;
  guidedUrl: string;
  selectedCropId?: number | null;
  crops: Array<{ id: number; name: string }>;
  cropSymptoms: Record<string, Array<SymptomOption | string>>;
  recentDiagnoses: Array<{
    id: number;
    cropName: string;
    diseaseName: string;
    status: string;
    confidence: number;
    resultUrl: string;
  }>;
}

export default function FarmerDiagnoseClassicPage({
  bootstrap,
}: {
  bootstrap: AppBootstrap<ClassicDiagnoseData>;
}) {
  const isKhmer = bootstrap.lang === "km";
  const d = bootstrap.data;

  const [cropId, setCropId] = useState<string>(
    d.selectedCropId ? String(d.selectedCropId) : d.crops[0] ? String(d.crops[0].id) : "",
  );
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [attachedFileNames, setAttachedFileNames] = useState<string[]>([]);
  const [livePreview, setLivePreview] = useState<{ top_disease?: string; confidence?: number } | null>(
    null,
  );

  const rawSymptoms = useMemo(() => d.cropSymptoms[String(cropId)] || [], [d.cropSymptoms, cropId]);
  const normalizedSymptoms = useMemo(
    () =>
      rawSymptoms.map((item) => {
        if (typeof item === "string") return { key: item, label: item };
        const label = isKhmer && item.name_kh ? item.name_kh : item.name;
        return { key: item.name, label };
      }),
    [rawSymptoms, isKhmer],
  );

  const filteredSymptoms = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return normalizedSymptoms;
    return normalizedSymptoms.filter(
      (s) => s.label.toLowerCase().includes(q) || s.key.toLowerCase().includes(q),
    );
  }, [normalizedSymptoms, search]);

  const handleSelectCrop = (nextId: string) => {
    const nextState = selectCropState(
      { cropId, selectedNames: selected, searchQuery: search },
      nextId,
    );
    if (nextState.cropId !== cropId) {
      setLivePreview(null);
    }
    setCropId(nextState.cropId);
    setSelected(nextState.selectedNames);
    setSearch(nextState.searchQuery);
  };

  useEffect(() => {
    if (!cropId || selected.length === 0) {
      setLivePreview(null);
      return;
    }
    const timer = window.setTimeout(async () => {
      try {
        const res = await postJson<{
          top_candidate?: { disease_name?: string; confidence_percent?: number };
          candidates?: Array<{ disease_name?: string; confidence_percent?: number }>;
        }>(d.liveEvalUrl, { crop_id: Number(cropId), symptoms: selected }, bootstrap.csrfToken);
        const top = res.data.top_candidate || res.data.candidates?.[0];
        if (top) {
          setLivePreview({ top_disease: top.disease_name, confidence: top.confidence_percent });
        }
      } catch {
        // Optional live evaluation
      }
    }, 250);
    return () => window.clearTimeout(timer);
  }, [cropId, selected]);

  const toggleSymptom = (name: string) => {
    setSelected((prev) =>
      prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name],
    );
  };

  const surfaceClass =
    "rounded-2xl border border-neutral-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:border-neutral-800 dark:bg-neutral-900/75 dark:shadow-none";

  return (
    <WorkspaceShell
      bootstrap={bootstrap}
      navSections={buildNavSections(bootstrap)}
      pageTitle={bootstrap.ui.pageTitle}
      pageSubtitle={bootstrap.ui.pageSubtitle}
      headerActions={
        <a
          href={d.guidedUrl}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-neutral-200/90 bg-white px-3 text-xs font-medium text-neutral-800 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-colors hover:border-neutral-300 hover:bg-neutral-50 hover:text-neutral-950 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:border-neutral-700 dark:hover:bg-neutral-800"
        >
          <ClipboardList className="h-3.5 w-3.5 text-neutral-500 dark:text-neutral-400" />
          <span>{isKhmer ? "ប្តូរទៅ Wizard 4 ជំហាន" : "4-Step Guided Wizard"}</span>
        </a>
      }
    >
      <div className="grid min-w-0 items-start gap-5 sm:gap-6 lg:grid-cols-12">
        {/* Main Structured Form */}
        <form
          method="post"
          action={d.postUrl}
          encType="multipart/form-data"
          className={cn(surfaceClass, "min-w-0 divide-y divide-neutral-200/80 overflow-hidden dark:divide-neutral-800 lg:col-span-8")}
        >
          <input type="hidden" name="csrf_token" value={bootstrap.csrfToken} />
          <input type="hidden" name="crop_id" value={cropId} />
          <input type="hidden" name="symptoms" value={selected.join(", ")} />

          {/* Section 01: Crop Selection */}
          <div className="p-4 sm:p-6">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-5 items-center rounded-md bg-neutral-100 px-1.5 font-mono text-[10.5px] font-semibold text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
                  01
                </span>
                <label className="font-display text-sm font-semibold text-neutral-950 dark:text-white">
                  {isKhmer ? "ជ្រើសរើសដំណាំ" : "Select Crop"}
                </label>
              </div>
              <span className="font-mono text-[11px] text-neutral-400">
                {d.crops.length} {isKhmer ? "ដំណាំ" : "available"}
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {d.crops.map((crop) => {
                const active = String(crop.id) === cropId;
                return (
                  <button
                    key={crop.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleSelectCrop(String(crop.id))}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
                      active
                        ? "border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-neutral-950"
                        : "border-neutral-200/90 bg-white text-neutral-700 hover:border-neutral-300 hover:bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:border-neutral-700",
                    )}
                  >
                    <Sprout
                      className={cn(
                        "h-3.5 w-3.5",
                        active ? "text-emerald-400 dark:text-emerald-600" : "text-emerald-600 dark:text-emerald-400",
                      )}
                    />
                    <span>{crop.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section 02: Symptoms */}
          <div className="p-4 sm:p-6">
            <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-5 items-center rounded-md bg-neutral-100 px-1.5 font-mono text-[10.5px] font-semibold text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
                  02
                </span>
                <label className="font-display text-sm font-semibold text-neutral-950 dark:text-white">
                  {isKhmer ? "ជ្រើសរើសរោគសញ្ញា" : "Select Observed Symptoms"}
                </label>
                {selected.length > 0 && (
                  <span className="rounded-md bg-neutral-900 px-1.5 py-0.5 font-mono text-[10.5px] font-semibold tabular-nums text-white dark:bg-white dark:text-neutral-950">
                    {selected.length}
                  </span>
                )}
              </div>

              <div className="flex w-full items-center gap-2 sm:w-auto">
                <div className="relative flex-1 sm:w-56 sm:flex-initial">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder={isKhmer ? "ស្វែងរករោគសញ្ញា..." : "Filter symptoms..."}
                    className="diag-input h-8 py-1 pl-9 pr-8 text-xs"
                  />
                  {search && (
                    <button
                      type="button"
                      onClick={() => setSearch("")}
                      aria-label="Clear symptom filter"
                      className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
                {selected.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSelected([])}
                    className="shrink-0 text-xs font-medium text-neutral-500 transition-colors hover:text-rose-600 dark:text-neutral-400 dark:hover:text-rose-400"
                  >
                    {isKhmer ? "សម្អាត" : "Clear"}
                  </button>
                )}
              </div>
            </div>

            {filteredSymptoms.length === 0 ? (
              <p className="rounded-xl border border-dashed border-neutral-300 bg-neutral-50/50 p-5 text-center text-xs text-neutral-500 dark:border-neutral-800 dark:bg-neutral-950/40 dark:text-neutral-400">
                {isKhmer ? "មិនទាន់មានរោគសញ្ញាសម្រាប់ដំណាំនេះទេ។" : "No symptoms listed for this crop yet."}
              </p>
            ) : (
              <div className="grid max-h-72 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
                {filteredSymptoms.map((sym) => {
                  const checked = selected.includes(sym.key);
                  return (
                    <button
                      key={sym.key}
                      type="button"
                      aria-pressed={checked}
                      onClick={() => toggleSymptom(sym.key)}
                      className={cn(
                        "flex min-w-0 items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left text-xs transition-colors",
                        checked
                          ? "border-neutral-900 bg-neutral-50/90 font-semibold text-neutral-950 ring-1 ring-neutral-900/10 dark:border-neutral-200 dark:bg-neutral-800/80 dark:text-white dark:ring-white/15"
                          : "border-neutral-200/90 bg-white font-medium text-neutral-700 hover:border-neutral-300 hover:bg-neutral-50/60 dark:border-neutral-800 dark:bg-neutral-900/50 dark:text-neutral-300 dark:hover:border-neutral-700",
                      )}
                    >
                      <span
                        className={cn(
                          "flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors",
                          checked
                            ? "border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-neutral-950"
                            : "border-neutral-300 bg-white dark:border-neutral-700 dark:bg-neutral-950",
                        )}
                      >
                        {checked && <Check className="h-3 w-3" strokeWidth={2.5} />}
                      </span>
                      <span className="min-w-0 break-words">{sym.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Section 03: Optional Field Photos */}
          <div className="p-4 sm:p-6">
            <div className="mb-3 flex items-center gap-2">
              <span className="inline-flex h-5 items-center rounded-md bg-neutral-100 px-1.5 font-mono text-[10.5px] font-semibold text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
                03
              </span>
              <label className="font-display text-sm font-semibold text-neutral-950 dark:text-white">
                {isKhmer ? "ភ្ជាប់រូបភាពចម្ការ (ជាជម្រើស)" : "Field Reference Photos (Optional)"}
              </label>
            </div>
            <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-dashed border-neutral-300 bg-neutral-50/60 p-4 text-xs transition-colors hover:border-neutral-400 hover:bg-neutral-100/50 dark:border-neutral-700 dark:bg-neutral-950/50 dark:hover:border-neutral-600">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-neutral-200/90 bg-white text-neutral-500 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400">
                  <ImagePlus className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="font-medium text-neutral-800 dark:text-neutral-200">
                    {attachedFileNames.length > 0
                      ? `${attachedFileNames.length} ${isKhmer ? "រូបភាពត្រូវបានជ្រើសរើស" : attachedFileNames.length === 1 ? "photo selected" : "photos selected"}`
                      : isKhmer
                        ? "បញ្ចូលរូបភាព JPG / PNG / WEBP"
                        : "Attach JPG, PNG, or WEBP field photos"}
                  </p>
                  <p className="mt-0.5 truncate text-[11px] text-neutral-500 dark:text-neutral-400">
                    {attachedFileNames.length > 0
                      ? attachedFileNames.join(", ")
                      : isKhmer
                        ? "រក្សាទុកជាមួយកំណត់ត្រាវិនិច្ឆ័យរបស់អ្នក"
                        : "Saved alongside your diagnosis record for future reference"}
                  </p>
                </div>
              </div>
              <input
                type="file"
                name="diagnosis_image"
                accept=".jpg,.jpeg,.png,.webp,.gif"
                multiple
                onChange={(e) => {
                  const files = Array.from(e.target.files || []);
                  setAttachedFileNames(files.map((f) => f.name));
                }}
                className="hidden"
              />
            </label>
          </div>

          {/* Submit Footer */}
          <div className="flex flex-col gap-3 bg-neutral-50/70 px-4 py-3.5 dark:bg-neutral-950/40 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              {selected.length > 0
                ? isKhmer
                  ? `បានជ្រើសរើស ${selected.length} រោគសញ្ញា — រួចរាល់សម្រាប់វិនិច្ឆ័យ។`
                  : `${selected.length} symptom${selected.length === 1 ? "" : "s"} selected — ready to run rule analysis.`
                : isKhmer
                  ? "សូមជ្រើសរើសរោគសញ្ញាយ៉ាងតិច ១ ដើម្បីដំណើរការ។"
                  : "Select at least one observed symptom to continue."}
            </p>
            <button
              type="submit"
              disabled={!cropId || selected.length === 0}
              className="diag-primary-button h-9 w-full px-5 sm:w-auto"
            >
              <Stethoscope className="h-3.5 w-3.5" />
              <span>{isKhmer ? "ដំណើរការវិនិច្ឆ័យ" : "Run Diagnosis"}</span>
            </button>
          </div>
        </form>

        {/* Right Telemetry & History Rail */}
        <div className="min-w-0 space-y-5 lg:col-span-4">
          <div className={cn(surfaceClass, "min-w-0 overflow-hidden")}>
            <div className="flex items-center justify-between gap-2 border-b border-neutral-200/80 px-4 py-3.5 dark:border-neutral-800 sm:px-5">
              <h3 className="font-display text-sm font-semibold text-neutral-950 dark:text-white">
                {isKhmer ? "ការផ្គូផ្គងផ្ទាល់" : "Live Signal Match"}
              </h3>
              <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />
            </div>

            <div className="p-4 sm:p-5">
              {livePreview?.top_disease ? (
                <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/60 p-4 dark:border-emerald-500/25 dark:bg-emerald-500/10">
                  <p className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                    {isKhmer ? "លទ្ធផលសង្ស័យខ្ពស់" : "Top Candidate"}
                  </p>
                  <p className="mt-1 break-words font-display text-base font-semibold text-neutral-950 dark:text-white">
                    {livePreview.top_disease}
                  </p>
                  {livePreview.confidence !== undefined && (
                    <div className="mt-3 space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-neutral-600 dark:text-neutral-300">
                          {isKhmer ? "ភាពជឿជាក់" : "Confidence"}
                        </span>
                        <span className="font-mono font-semibold tabular-nums text-neutral-950 dark:text-white">
                          {Number(livePreview.confidence).toFixed(1)}%
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-emerald-200/70 dark:bg-emerald-950/60">
                        <div
                          className="h-full rounded-full bg-emerald-600 transition-all duration-300 dark:bg-emerald-400"
                          style={{
                            width: `${Math.max(0, Math.min(100, Number(livePreview.confidence) || 0))}%`,
                          }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">
                  {isKhmer
                    ? "ជ្រើសរើសរោគសញ្ញាយ៉ាងតិច ១ ដើម្បីមើលការផ្គូផ្គងជំងឺភ្លាមៗ។"
                    : "Select at least one symptom to preview rule candidates in real time."}
                </p>
              )}
            </div>
          </div>

          <div className={cn(surfaceClass, "min-w-0 overflow-hidden")}>
            <div className="flex items-center justify-between gap-2 border-b border-neutral-200/80 px-4 py-3.5 dark:border-neutral-800 sm:px-5">
              <h3 className="font-display text-sm font-semibold text-neutral-950 dark:text-white">
                {isKhmer ? "វិនិច្ឆ័យថ្មីៗ" : "Recent Diagnoses"}
              </h3>
              <span className="font-mono text-[11px] text-neutral-400">
                {d.recentDiagnoses.length}
              </span>
            </div>

            {d.recentDiagnoses.length === 0 ? (
              <p className="px-5 py-6 text-center text-xs text-neutral-500 dark:text-neutral-400">
                {isKhmer ? "មិនទាន់មានកំណត់ត្រាវិនិច្ឆ័យទេ។" : "No recent diagnoses yet."}
              </p>
            ) : (
              <ul className="divide-y divide-neutral-200/75 text-xs dark:divide-neutral-800">
                {d.recentDiagnoses.map((item) => (
                  <li key={item.id}>
                    <a
                      href={item.resultUrl}
                      className="group flex min-w-0 items-center justify-between gap-2 px-4 py-3 transition-colors hover:bg-neutral-50/80 dark:hover:bg-neutral-800/40 sm:px-5"
                    >
                      <div className="min-w-0">
                        <p className="break-words font-medium text-neutral-900 dark:text-neutral-100">
                          {item.diseaseName}
                        </p>
                        <p className="mt-0.5 truncate text-[11px] text-neutral-500 dark:text-neutral-400">
                          {item.cropName}
                        </p>
                      </div>
                      <ChevronRight className="h-3.5 w-3.5 shrink-0 text-neutral-400 transition-transform group-hover:translate-x-0.5 group-hover:text-neutral-700 dark:group-hover:text-neutral-200" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </WorkspaceShell>
  );
}
