import React, { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  CloudRain,
  Droplets,
  Loader2,
  MapPin,
  RefreshCw,
  SunMedium,
  Wind,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { WeatherIntelligenceSkeleton } from "@/components/ui/Skeleton";
import {
  buildOfflineWeatherPayload,
  loadCachedWeatherPayload,
  resolveWeatherOutcome,
  saveCachedWeatherPayload,
  type WeatherAttribution,
  type WeatherPayload,
} from "@/lib/weatherHelpers";

interface WeatherProps {
  endpoint: string;
  lang: "en" | "km";
  fallbackLat: number;
  fallbackLon: number;
  labels: Record<string, string>;
}

export function WeatherIntelligenceCard({
  endpoint,
  lang,
  fallbackLat,
  fallbackLon,
  labels,
}: WeatherProps) {
  const isKhmer = lang === "km";
  const storage = typeof window !== "undefined" ? window.localStorage : null;
  const retryTimerRef = useRef<number | null>(null);
  const [payload, setPayload] = useState<WeatherPayload | null>(() =>
    loadCachedWeatherPayload(storage, lang),
  );
  const [loading, setLoading] = useState(!payload);
  const [statusText, setStatusText] = useState<string>(
    labels.loadingWeather || "Syncing local weather...",
  );
  const [attribution, setAttribution] = useState<WeatherAttribution | null>(null);

  const fetchWeather = async () => {
    if (retryTimerRef.current !== null && typeof window !== "undefined") {
      window.clearTimeout(retryTimerRef.current);
      retryTimerRef.current = null;
    }
    setLoading(true);
    let lat = fallbackLat || 11.5564;
    let lon = fallbackLon || 104.9282;

    if (typeof navigator !== "undefined" && navigator.geolocation) {
      await new Promise<void>((resolve) => {
        const timer = window.setTimeout(() => resolve(), 3500);
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            window.clearTimeout(timer);
            lat = pos.coords.latitude;
            lon = pos.coords.longitude;
            resolve();
          },
          () => {
            window.clearTimeout(timer);
            resolve();
          },
          { timeout: 3500, maximumAge: 600000 },
        );
      });
    }

    const coords = { lat, lon };
    try {
      const sep = endpoint.includes("?") ? "&" : "?";
      const resp = await fetch(`${endpoint}${sep}lat=${lat}&lon=${lon}&lang=${lang}`, {
        credentials: "include",
      });
      if (!resp.ok) throw new Error("Weather request failed");
      const data = (await resp.json()) as WeatherPayload;
      const saved = loadCachedWeatherPayload(storage, lang, coords);
      const outcome = resolveWeatherOutcome(data, saved, lang);
      setPayload(outcome.displayPayload);
      setStatusText(outcome.statusText);
      setAttribution(outcome.attribution);
      saveCachedWeatherPayload(storage, lang, data);
      if (outcome.retryDelayMs !== null && typeof window !== "undefined") {
        retryTimerRef.current = window.setTimeout(
          () => void fetchWeather(),
          outcome.retryDelayMs,
        );
      }
    } catch {
      const fallback = loadCachedWeatherPayload(storage, lang, coords);
      if (fallback) {
        setPayload(fallback);
        setStatusText(
          isKhmer
            ? "គ្មានអ៊ីនធឺណិត | បង្ហាញទិន្នន័យចុងក្រោយ"
            : "Offline | Showing last weather snapshot",
        );
      } else {
        setPayload(buildOfflineWeatherPayload(lang));
        setAttribution(null);
        setStatusText(
          isKhmer
            ? "មិនអាចភ្ជាប់សេវាអាកាសធាតុ"
            : "Weather service temporarily unavailable",
        );
      }
      if (typeof window !== "undefined") {
        retryTimerRef.current = window.setTimeout(() => void fetchWeather(), 60_000);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchWeather();
    return () => {
      if (retryTimerRef.current !== null && typeof window !== "undefined") {
        window.clearTimeout(retryTimerRef.current);
      }
    };
  }, [endpoint, lang]);

  const current = payload?.current || {};
  const analytics = payload?.analytics || {};
  const alerts = payload?.alerts || [];
  const forecast = payload?.forecast || [];
  const recommendations = payload?.recommendations || [];

  return (
    <div
      id="weather-intelligence-card"
      className="overflow-hidden rounded-2xl border border-neutral-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:border-neutral-800 dark:bg-neutral-900/75 dark:shadow-none"
    >
      {/* Clean Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200/80 px-4 py-3.5 dark:border-neutral-800 sm:px-5">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <SunMedium className="h-4 w-4 shrink-0 text-neutral-500 dark:text-neutral-400" />
            <h2 className="font-display text-sm font-semibold text-neutral-950 dark:text-white sm:text-[15px]">
              {labels.title || (isKhmer ? "ព័ត៌មានអាកាសធាតុ" : "Field Weather")}
            </h2>
            {payload?.location?.name && (
              <span className="hidden items-center gap-1 text-xs text-neutral-500 dark:text-neutral-400 sm:inline-flex">
                <span>·</span>
                <MapPin className="h-3 w-3" />
                <span className="truncate">{payload.location.name}</span>
              </span>
            )}
          </div>
          <p className="mt-0.5 truncate text-xs text-neutral-500 dark:text-neutral-400">
            {statusText}
          </p>
        </div>

        <button
          type="button"
          onClick={fetchWeather}
          disabled={loading}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 text-xs font-medium text-neutral-700 transition hover:bg-neutral-50 disabled:opacity-50 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800"
        >
          {loading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <RefreshCw className="h-3.5 w-3.5" />
          )}
          <span>{isKhmer ? "ផ្ទុកឡើងវិញ" : "Refresh"}</span>
        </button>
      </div>

      {loading && !payload ? (
        <WeatherIntelligenceSkeleton label={statusText} />
      ) : (
        <div className="grid gap-6 p-4 sm:p-5 md:grid-cols-12">
          {/* Left: Current Conditions + Rainfall + Advisories */}
          <div className="min-w-0 space-y-5 md:col-span-7">
            {/* Current Reading Panel (Calm monochrome surface, zero gradient glow) */}
            <div className="rounded-xl border border-neutral-200/80 bg-neutral-50/70 p-4 dark:border-neutral-800 dark:bg-neutral-950/60">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div className="flex items-baseline gap-3">
                  <span className="font-display text-4xl font-semibold tracking-tight tabular-nums text-neutral-950 dark:text-white">
                    {current.temp_c !== undefined ? `${current.temp_c}°C` : "--"}
                  </span>
                  <span className="text-sm font-medium text-neutral-600 dark:text-neutral-300">
                    {current.condition || "--"}
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 text-xs text-neutral-500 dark:text-neutral-400">
                  <MapPin className="h-3 w-3 shrink-0" />
                  <span>
                    {payload?.location?.name || (isKhmer ? "ទីតាំងកសិដ្ឋាន" : "Farm Location")}
                  </span>
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 border-t border-neutral-200/80 pt-3.5 text-xs dark:border-neutral-800 sm:grid-cols-4">
                <div className="min-w-0">
                  <span className="flex items-center gap-1 text-[11px] text-neutral-500 dark:text-neutral-400">
                    <Droplets className="h-3 w-3 shrink-0" />
                    <span className="truncate">{labels.humidity || "Humidity"}</span>
                  </span>
                  <p className="mt-1 font-mono font-semibold tabular-nums text-neutral-900 dark:text-neutral-100">
                    {current.humidity_pct !== undefined
                      ? `${Number(current.humidity_pct).toFixed(0)}%`
                      : "--"}
                  </p>
                </div>
                <div className="min-w-0">
                  <span className="flex items-center gap-1 text-[11px] text-neutral-500 dark:text-neutral-400">
                    <Wind className="h-3 w-3 shrink-0" />
                    <span className="truncate">{labels.wind || "Wind"}</span>
                  </span>
                  <p className="mt-1 font-mono font-semibold tabular-nums text-neutral-900 dark:text-neutral-100">
                    {current.wind_kph !== undefined
                      ? `${Number(current.wind_kph).toFixed(1)} km/h`
                      : "--"}
                  </p>
                </div>
                <div className="min-w-0">
                  <span className="flex items-center gap-1 text-[11px] text-neutral-500 dark:text-neutral-400">
                    <CloudRain className="h-3 w-3 shrink-0" />
                    <span className="truncate">{labels.next24hRain || "24h Rain"}</span>
                  </span>
                  <p className="mt-1 font-mono font-semibold tabular-nums text-neutral-900 dark:text-neutral-100">
                    {analytics.rain_next_24h_mm !== undefined
                      ? `${analytics.rain_next_24h_mm.toFixed(1)} mm`
                      : "--"}
                  </p>
                </div>
                <div className="min-w-0">
                  <span className="flex items-center gap-1 text-[11px] text-neutral-500 dark:text-neutral-400">
                    <CloudRain className="h-3 w-3 shrink-0" />
                    <span className="truncate">{labels.weeklyRain || "7d Rain"}</span>
                  </span>
                  <p className="mt-1 font-mono font-semibold tabular-nums text-neutral-900 dark:text-neutral-100">
                    {analytics.weekly_rain_mm !== undefined
                      ? `${analytics.weekly_rain_mm.toFixed(1)} mm`
                      : "--"}
                  </p>
                </div>
              </div>
            </div>

            {/* Advisories */}
            <div className="space-y-2.5">
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                {labels.alertsTitle || (isKhmer ? "ការណែនាំចម្ការ" : "Field Advisories")}
              </h3>

              {alerts.length === 0 ? (
                <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200/75 bg-emerald-50/50 px-3.5 py-3 text-xs text-emerald-900 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-200">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                  <div>
                    <p className="font-semibold">
                      {isKhmer ? "អាកាសធាតុមានស្ថិរភាព" : "Stable field conditions"}
                    </p>
                    <p className="mt-0.5 text-emerald-800/80 dark:text-emerald-300/80">
                      {isKhmer
                        ? "មិនមានការព្រមានអាកាសធាតុធ្ងន់ធ្ងរទេ។"
                        : "No severe weather alerts active for your location."}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  {alerts.slice(0, 3).map((al, i) => (
                    <div
                      key={i}
                      className={cn(
                        "rounded-xl border px-3.5 py-2.5 text-xs",
                        al.color === "red"
                          ? "border-rose-200/80 bg-rose-50/70 text-rose-900 dark:border-rose-500/25 dark:bg-rose-500/10 dark:text-rose-200"
                          : al.color === "orange"
                            ? "border-amber-200/80 bg-amber-50/70 text-amber-900 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-200"
                            : "border-neutral-200 bg-neutral-50 text-neutral-800 dark:border-neutral-800 dark:bg-neutral-800/50 dark:text-neutral-200",
                      )}
                    >
                      <p className="flex items-center gap-1.5 font-semibold">
                        <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                        <span>{al.title || "Advisory"}</span>
                      </p>
                      <p className="mt-1 leading-relaxed opacity-85">
                        {al.recommendation || al.message}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {recommendations.length > 0 && (
                <ul className="space-y-1.5 pt-1 text-xs text-neutral-600 dark:text-neutral-300">
                  {recommendations.slice(0, 3).map((rec, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-neutral-400 dark:bg-neutral-500" />
                      <span className="leading-relaxed">{rec}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Right: 7-Day Outlook */}
          <div className="min-w-0 space-y-2.5 md:col-span-5">
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
              {labels.forecastTitle || (isKhmer ? "ព្យាករណ៍ ៧ ថ្ងៃ" : "7-Day Forecast")}
            </h3>
            {forecast.length === 0 ? (
              <p className="text-xs text-neutral-400">
                {isKhmer ? "កំពុងរង់ចាំទិន្នន័យព្យាករណ៍..." : "Forecast will load shortly..."}
              </p>
            ) : (
              <div className="divide-y divide-neutral-200/75 rounded-xl border border-neutral-200/80 dark:divide-neutral-800 dark:border-neutral-800">
                {forecast.slice(0, 7).map((day, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between gap-2 px-3.5 py-2.5 text-xs"
                  >
                    <span className="min-w-0 truncate font-medium text-neutral-800 dark:text-neutral-200">
                      {day.date
                        ? new Date(`${day.date}T00:00:00`).toLocaleDateString(
                            isKhmer ? "km-KH" : "en-US",
                            {
                              weekday: "short",
                              month: "short",
                              day: "numeric",
                            },
                          )
                        : `Day ${idx + 1}`}
                    </span>
                    <span className="shrink-0 font-mono text-[11px] tabular-nums text-neutral-400">
                      {day.rain_mm !== undefined ? `${day.rain_mm} mm` : "--"}
                    </span>
                    <span className="shrink-0 font-mono font-semibold tabular-nums text-neutral-900 dark:text-neutral-100">
                      {day.temp_max_c ?? "--"}°{" "}
                      <span className="font-normal text-neutral-400">
                        / {day.temp_min_c ?? "--"}°
                      </span>
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {attribution && (
        <div className="border-t border-neutral-200/80 px-4 py-2.5 text-[11px] text-neutral-400 dark:border-neutral-800 sm:px-5">
          {attribution.prefix}{" "}
          <a
            href={attribution.providerUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-neutral-700 dark:hover:text-neutral-200"
          >
            {attribution.providerName}
          </a>{" "}
          ·{" "}
          <a
            href={attribution.licenseUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-neutral-700 dark:hover:text-neutral-200"
          >
            {attribution.licenseLabel}
          </a>
          {attribution.note ? ` · ${attribution.note}` : ""}
        </div>
      )}
    </div>
  );
}
