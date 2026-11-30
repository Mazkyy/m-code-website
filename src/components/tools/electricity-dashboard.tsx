"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Clock, Zap } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { ElectricityStrings } from "@/i18n/tools/electricity";
import { average, cheapestWindow, dayKey, toHourly, TZ, type PricePoint } from "@/lib/electricity";
import { useNow } from "@/lib/use-now";
import { cn } from "@/lib/cn";

type Props = { points: PricePoint[]; lang: Locale; t: ElectricityStrings };

export function ElectricityDashboard({ points, lang, t }: Props) {
  const now = useNow(60_000);
  const locale = lang === "fi" ? "fi-FI" : "en-GB";

  const fmtPrice = (v: number, digits = 2) =>
    v.toLocaleString(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits });
  const fmtTime = (ms: number) =>
    new Intl.DateTimeFormat(locale, { timeZone: TZ, hour: "2-digit", minute: "2-digit" }).format(ms);
  const fmtDay = (ms: number) =>
    new Intl.DateTimeFormat(locale, { timeZone: TZ, weekday: "short", day: "numeric", month: "numeric" }).format(ms);

  const [dayOffset, setDayOffset] = useState<0 | 1>(0);
  const [hourly, setHourly] = useState(false);
  const [asTable, setAsTable] = useState(false);
  const [hours, setHours] = useState(2);
  const [kwh, setKwh] = useState(1);

  const todayKey = now ? dayKey(now) : null;
  const tomorrowKey = now ? dayKey(now + 24 * 3_600_000) : null;
  const byDay = (key: string | null) => (key ? points.filter((p) => dayKey(p.start) === key) : []);
  const today = byDay(todayKey);
  const tomorrow = byDay(tomorrowKey);

  if (points.length === 0) {
    return <p className="rounded-2xl border border-border bg-surface p-8 text-fg-muted">{t.unavailable}</p>;
  }
  if (now === null) {
    return <div className="h-[36rem] animate-pulse rounded-2xl border border-border bg-surface" aria-busy="true" aria-label={t.loading} />;
  }

  const current = points.find((p) => p.start <= now && now < p.end);
  const nextHour = points.filter((p) => p.start >= (current?.end ?? now) && p.start < (current?.end ?? now) + 3_600_000);
  const dayPoints = dayOffset === 0 ? today : tomorrow;
  const shown = hourly ? toHourly(dayPoints) : dayPoints;
  const minP = today.length ? today.reduce((a, b) => (b.price < a.price ? b : a)) : null;
  const maxP = today.length ? today.reduce((a, b) => (b.price > a.price ? b : a)) : null;
  const best = cheapestWindow(points, hours * 60, now);

  const tiles = [
    { icon: Zap, label: t.now, value: current ? fmtPrice(current.price) : "–", sub: current ? `${fmtTime(current.start)}–${fmtTime(current.end)}` : "", accent: true },
    { icon: Clock, label: t.nextHour, value: nextHour.length ? fmtPrice(average(nextHour)) : "–", sub: nextHour.length ? `${fmtTime(nextHour[0].start)}–${fmtTime(nextHour[nextHour.length - 1].end)}` : "" },
    { icon: ArrowDown, label: `${t.cheapest} · ${t.today.toLowerCase()}`, value: minP ? fmtPrice(minP.price) : "–", sub: minP ? fmtTime(minP.start) : "" },
    { icon: ArrowUp, label: `${t.priciest} · ${t.today.toLowerCase()}`, value: maxP ? fmtPrice(maxP.price) : "–", sub: maxP ? fmtTime(maxP.start) : "" },
  ];

  return (
    <div className="space-y-6">
      {/* Tiles */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {tiles.map(({ icon: Icon, label, value, sub, accent }) => (
          <div key={label} className={cn("rounded-2xl border bg-surface p-5", accent ? "border-accent/40" : "border-border")}>
            <p className="flex items-center gap-2 font-mono text-[11px] tracking-wider text-fg-subtle uppercase">
              <Icon className={cn("size-3.5", accent && "text-accent")} aria-hidden />
              {label}
            </p>
            <p className="mt-3 font-mono text-3xl font-semibold tabular-nums text-fg sm:text-4xl">
              {value}
              <span className="ml-1.5 text-sm font-normal text-fg-subtle">{t.unit}</span>
            </p>
            <p className="mt-1 font-mono text-xs text-fg-muted">{sub}</p>
          </div>
        ))}
      </div>

      {/* Chart / table */}
      <section className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-fg">
              {t.chartTitle} · {dayPoints[0] ? fmtDay(dayPoints[0].start) : dayOffset === 0 ? t.today : t.tomorrow}
            </h2>
            <p className="text-sm text-fg-muted">
              {t.todayAvg}: <span className="font-mono text-fg">{dayPoints.length ? fmtPrice(average(dayPoints)) : "–"}</span> {t.unit}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Segmented
              value={dayOffset}
              onChange={setDayOffset}
              options={[
                { value: 0, label: t.today },
                { value: 1, label: t.tomorrow, disabled: tomorrow.length === 0 },
              ]}
            />
            <Segmented
              value={hourly ? 1 : 0}
              onChange={(v) => setHourly(v === 1)}
              options={[
                { value: 0, label: t.res15 },
                { value: 1, label: t.res60 },
              ]}
            />
            <button
              type="button"
              onClick={() => setAsTable((v) => !v)}
              className="rounded-lg border border-border px-3 py-1.5 text-xs text-fg-muted transition-colors hover:border-border-strong hover:text-fg"
            >
              {asTable ? t.showChart : t.showTable}
            </button>
          </div>
        </div>

        {dayOffset === 1 && tomorrow.length === 0 ? (
          <p className="py-16 text-center text-fg-muted">{t.tomorrowPending}</p>
        ) : asTable ? (
          <PriceTable points={shown} now={now} t={t} fmtTime={fmtTime} fmtPrice={fmtPrice} />
        ) : (
          <PriceChart points={shown} now={now} highlight={best} t={t} fmtTime={fmtTime} fmtPrice={fmtPrice} />
        )}

        {dayOffset === 0 && tomorrow.length === 0 && (
          <p className="mt-4 text-xs text-fg-subtle">{t.tomorrowPending}</p>
        )}
      </section>

      {/* Cheapest window finder */}
      <section className="grid gap-6 rounded-2xl border border-border bg-surface p-5 sm:p-6 lg:grid-cols-[1.2fr_1fr]">
        <div className="space-y-4">
          <div>
            <h2 className="text-lg font-semibold text-fg">{t.finderTitle}</h2>
            <p className="mt-1 text-sm text-fg-muted">{t.finderLead}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {t.presets.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setHours(p.hours);
                  setKwh(p.kwh);
                }}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-sm transition-colors",
                  hours === p.hours && kwh === p.kwh
                    ? "border-accent bg-accent-soft text-fg"
                    : "border-border text-fg-muted hover:border-border-strong hover:text-fg",
                )}
              >
                {p.label}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <NumberField id="el-hours" label={`${t.duration} (${t.hours})`} value={hours} min={0.25} max={12} step={0.25} onChange={setHours} />
            <NumberField id="el-kwh" label={`${t.consumption} (kWh)`} value={kwh} min={0} max={200} step={0.5} onChange={setKwh} />
          </div>
        </div>

        <div className="flex flex-col justify-center rounded-xl border border-border bg-bg-elevated p-5" aria-live="polite">
          {best ? (
            <>
              <p className="font-mono text-[11px] tracking-wider text-fg-subtle uppercase">{t.result}</p>
              <p className="mt-2 font-mono text-2xl font-semibold text-accent">
                {fmtDay(best.start)} {fmtTime(best.start)}–{fmtTime(best.end)}
              </p>
              <p className="mt-1 text-sm text-fg-muted">
                {t.avgPrice} <span className="font-mono text-fg">{fmtPrice(best.avg)}</span> {t.unit}
              </p>
              <div className="mt-4 border-t border-border pt-4">
                <p className="text-sm text-fg-muted">{t.cost}</p>
                <p className="font-mono text-3xl font-semibold text-fg">
                  {(kwh * (best.avg / 100)).toLocaleString(locale, { style: "currency", currency: "EUR" })}
                </p>
              </div>
            </>
          ) : (
            <p className="text-fg-muted">{t.noWindow}</p>
          )}
        </div>
      </section>
    </div>
  );
}

function Segmented<T extends number>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string; disabled?: boolean }[];
}) {
  return (
    <div className="flex rounded-lg border border-border bg-bg-elevated p-0.5" role="group">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          disabled={o.disabled}
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "rounded-md px-3 py-1 text-xs transition-colors disabled:cursor-not-allowed disabled:opacity-40",
            value === o.value ? "bg-surface-2 text-fg" : "text-fg-muted hover:text-fg",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function NumberField({
  id,
  label,
  value,
  min,
  max,
  step,
  onChange,
}: {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
}) {
  return (
    <label htmlFor={id} className="flex flex-col gap-1.5">
      <span className="font-mono text-[11px] tracking-wider text-fg-subtle uppercase">{label}</span>
      <input
        id={id}
        type="number"
        inputMode="decimal"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => {
          const v = Number(e.target.value);
          if (Number.isFinite(v)) onChange(Math.min(max, Math.max(min, v)));
        }}
        className="h-11 rounded-lg border border-border bg-bg-elevated px-3 font-mono text-fg outline-none transition-colors hover:border-border-strong focus:border-accent"
      />
    </label>
  );
}

type ChartProps = {
  points: PricePoint[];
  now: number;
  highlight?: { start: number; end: number } | null;
  t: ElectricityStrings;
  fmtTime: (ms: number) => string;
  fmtPrice: (v: number, digits?: number) => string;
};

function niceStep(range: number) {
  const raw = range / 4;
  const pow = 10 ** Math.floor(Math.log10(raw || 1));
  const n = raw / pow;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * pow;
}

function PriceChart({ points, now, highlight, t, fmtTime, fmtPrice }: ChartProps) {
  const [hover, setHover] = useState<number | null>(null);
  if (!points.length) return null;

  const max = Math.max(...points.map((p) => p.price), 1);
  const min = Math.min(...points.map((p) => p.price), 0);
  const step = niceStep(max - min);
  const top = Math.ceil(max / step) * step;
  const bottom = Math.floor(min / step) * step;
  const span = top - bottom || 1;
  const y = (v: number) => ((top - v) / span) * 100; // % from top
  const ticks: number[] = [];
  for (let v = bottom; v <= top + 1e-9; v += step) ticks.push(Number(v.toFixed(4)));

  const slotMs = points[0].end - points[0].start;
  const labelEvery = slotMs < 3_600_000 ? 12 : 3; // every 3 hours
  const h = hover !== null ? points[hover] : null;

  return (
    <div className="mt-6">
      <div className="flex gap-3">
        {/* Y axis */}
        <div className="relative h-64 w-10 shrink-0 font-mono text-[11px] text-fg-subtle sm:h-72">
          {ticks.map((v) => (
            <span key={v} className="absolute right-0 -translate-y-1/2 tabular-nums" style={{ top: `${y(v)}%` }}>
              {v.toLocaleString()}
            </span>
          ))}
        </div>

        <div className="relative min-w-0 flex-1">
          {/* Plot */}
          <div className="relative h-64 sm:h-72" onPointerLeave={() => setHover(null)}>
            {ticks.map((v) => (
              <div
                key={v}
                aria-hidden
                className={cn("absolute inset-x-0 border-t", v === 0 ? "border-border-strong" : "border-border/60 border-dashed")}
                style={{ top: `${y(v)}%` }}
              />
            ))}

            <div className="absolute inset-0 flex gap-px sm:gap-[2px]" role="img" aria-label={`${t.chartTitle} (${t.unit})`}>
              {points.map((p, i) => {
                const isNow = p.start <= now && now < p.end;
                const inWindow = highlight && p.start >= highlight.start && p.end <= highlight.end;
                const past = p.end <= now;
                const barTop = y(Math.max(p.price, 0));
                const barBottom = 100 - y(Math.min(p.price, 0));
                return (
                  <div
                    key={p.start}
                    className="relative h-full flex-1"
                    onPointerEnter={() => setHover(i)}
                    onPointerDown={() => setHover(i)}
                  >
                    <div
                      className={cn(
                        "absolute inset-x-0 transition-colors",
                        p.price >= 0 ? "rounded-t-[3px]" : "rounded-b-[3px]",
                        isNow ? "bg-fg" : inWindow ? "bg-accent" : past ? "bg-fg-subtle/25" : "bg-fg-subtle/70",
                        hover === i && !isNow && "brightness-150",
                      )}
                      style={{ top: `${barTop}%`, bottom: `${barBottom}%`, minHeight: 1 }}
                    />
                  </div>
                );
              })}
            </div>

            {/* Now marker */}
            {(() => {
              const idx = points.findIndex((p) => p.start <= now && now < p.end);
              if (idx < 0) return null;
              return (
                <span
                  className="pointer-events-none absolute -top-5 -translate-x-1/2 font-mono text-[10px] font-semibold text-fg uppercase"
                  style={{ left: `${((idx + 0.5) / points.length) * 100}%` }}
                >
                  {t.nowMarker}
                </span>
              );
            })()}

            {/* Tooltip */}
            {h && hover !== null && (
              <div
                className="pointer-events-none absolute top-2 z-10 -translate-x-1/2 rounded-lg border border-border-strong bg-bg-elevated px-3 py-2 shadow-xl"
                style={{ left: `clamp(4.5rem, ${((hover + 0.5) / points.length) * 100}%, calc(100% - 4.5rem))` }}
              >
                <p className="font-mono text-[11px] whitespace-nowrap text-fg-subtle">
                  {fmtTime(h.start)}–{fmtTime(h.end)}
                </p>
                <p className="font-mono text-base font-semibold whitespace-nowrap text-fg">
                  {fmtPrice(h.price)} <span className="text-xs font-normal text-fg-subtle">{t.unit}</span>
                </p>
              </div>
            )}
          </div>

          {/* X axis */}
          <div className="relative mt-2 h-4 font-mono text-[11px] text-fg-subtle">
            {points.map((p, i) =>
              i % labelEvery === 0 ? (
                <span
                  key={p.start}
                  className="absolute -translate-x-1/2 tabular-nums"
                  style={{ left: `${(i / points.length) * 100}%` }}
                >
                  {fmtTime(p.start)}
                </span>
              ) : null,
            )}
          </div>
        </div>
      </div>

      {/* Key (identity is never colour-only) */}
      <div className="mt-5 flex flex-wrap gap-x-5 gap-y-1 text-xs text-fg-muted">
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm bg-fg" /> {t.nowMarker}
        </span>
        {highlight && (
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-sm bg-accent" /> {t.result}
          </span>
        )}
      </div>
    </div>
  );
}

function PriceTable({ points, now, t, fmtTime, fmtPrice }: Omit<ChartProps, "highlight">) {
  return (
    <div className="mt-6 max-h-96 overflow-y-auto rounded-xl border border-border">
      <table className="w-full text-sm">
        <thead className="sticky top-0 bg-bg-elevated">
          <tr className="text-left font-mono text-[11px] tracking-wider text-fg-subtle uppercase">
            <th className="px-4 py-2.5 font-normal">{t.time}</th>
            <th className="px-4 py-2.5 text-right font-normal">
              {t.price} ({t.unit})
            </th>
          </tr>
        </thead>
        <tbody className="font-mono tabular-nums">
          {points.map((p) => {
            const isNow = p.start <= now && now < p.end;
            return (
              <tr key={p.start} className={cn("border-t border-border", isNow && "bg-accent-soft")}>
                <td className="px-4 py-2 text-fg-muted">
                  {fmtTime(p.start)}–{fmtTime(p.end)} {isNow && <span className="ml-2 text-accent">● {t.nowMarker}</span>}
                </td>
                <td className="px-4 py-2 text-right text-fg">{fmtPrice(p.price)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
