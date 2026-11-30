"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { ArrowLeftRight } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/fi";
import { aspects, percentDiff, rims, severity, tireMetrics, widths, type Severity, type TireSize } from "@/lib/tire";
import { cn } from "@/lib/cn";

const severityColor: Record<Severity, string> = {
  small: "text-accent",
  medium: "text-warn",
  large: "text-danger",
};
const severityBg: Record<Severity, string> = {
  small: "bg-accent",
  medium: "bg-warn",
  large: "bg-danger",
};

function TireVisual({ size, scale, label }: { size: TireSize; scale: number; label: string }) {
  const m = tireMetrics(size);
  const rimRatio = (size.rim * 25.4) / m.diameter;
  const px = 180 * scale;
  return (
    <div className="flex flex-col items-center gap-3">
      <motion.div
        className="relative grid place-items-center rounded-full bg-[#1b1e26] shadow-[inset_0_0_0_6px_#262a35,inset_0_0_0_10px_#15171d]"
        animate={{ width: px, height: px }}
        transition={{ type: "spring", stiffness: 160, damping: 20 }}
        aria-hidden
      >
        <motion.div
          className="rounded-full border-2 border-fg-subtle/60 bg-gradient-to-br from-[#3a3f4d] to-[#1d2028]"
          animate={{ width: px * rimRatio, height: px * rimRatio }}
          transition={{ type: "spring", stiffness: 160, damping: 20 }}
        />
      </motion.div>
      <span className="font-mono text-sm text-fg-muted">{label}</span>
    </div>
  );
}

function SizeSelect({
  id,
  label,
  value,
  options,
  onChange,
}: {
  id: string;
  label: string;
  value: number;
  options: number[];
  onChange: (v: number) => void;
}) {
  return (
    <label htmlFor={id} className="flex flex-col gap-1.5">
      <span className="font-mono text-[11px] tracking-wider text-fg-subtle uppercase">{label}</span>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-11 rounded-lg border border-border bg-bg-elevated px-3 font-mono text-fg outline-none transition-colors hover:border-border-strong focus:border-accent"
      >
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </label>
  );
}

const fmt = (n: number, lang: Locale, digits = 1) =>
  n.toLocaleString(lang === "fi" ? "fi-FI" : "en-GB", { minimumFractionDigits: digits, maximumFractionDigits: digits });

const signed = (n: number, lang: Locale, digits = 1) => `${n > 0 ? "+" : n < 0 ? "−" : "±"}${fmt(Math.abs(n), lang, digits)}`;

export function TireCalculator({ lang, t }: { lang: Locale; t: Dictionary["tire"] }) {
  const [a, setA] = useState<TireSize>({ width: 205, aspect: 55, rim: 16 });
  const [b, setB] = useState<TireSize>({ width: 215, aspect: 50, rim: 17 });
  const [shown, setShown] = useState(100);

  const ma = tireMetrics(a);
  const mb = tireMetrics(b);
  const diffPct = percentDiff(ma.diameter, mb.diameter);
  const sev = severity(diffPct);
  const actual = shown * (mb.circumference / ma.circumference);
  const maxD = Math.max(ma.diameter, mb.diameter);

  const label = (s: TireSize) => `${s.width}/${s.aspect} R${s.rim}`;

  const rows: { key: string; label: string; a: number; b: number; unit: string }[] = [
    { key: "d", label: t.diameter, a: ma.diameter, b: mb.diameter, unit: "mm" },
    { key: "c", label: t.circumference, a: ma.circumference, b: mb.circumference, unit: "mm" },
    { key: "s", label: t.sidewall, a: ma.sidewall, b: mb.sidewall, unit: "mm" },
  ];

  return (
    <div className="space-y-6">
      {/* Inputs */}
      <div className="grid gap-4 lg:grid-cols-[1fr_auto_1fr] lg:items-end">
        {(
          [
            ["a", t.original, a, setA],
            ["b", t.compare, b, setB],
          ] as const
        ).map(([key, title, size, set], idx) => (
          <fieldset
            key={key}
            className={cn("rounded-2xl border border-border bg-surface p-5", idx === 1 && "lg:order-3")}
          >
            <legend className="sr-only">{title}</legend>
            <div className="mb-4 flex items-center justify-between">
              <span className="font-medium text-fg">{title}</span>
              <span className="font-mono text-sm text-accent">{label(size)}</span>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <SizeSelect id={`${key}-w`} label={t.width} value={size.width} options={widths} onChange={(v) => set({ ...size, width: v })} />
              <SizeSelect id={`${key}-a`} label={t.aspect} value={size.aspect} options={aspects} onChange={(v) => set({ ...size, aspect: v })} />
              <SizeSelect id={`${key}-r`} label={t.rim} value={size.rim} options={rims} onChange={(v) => set({ ...size, rim: v })} />
            </div>
          </fieldset>
        ))}
        <button
          type="button"
          onClick={() => {
            setA(b);
            setB(a);
          }}
          className="mx-auto grid size-11 place-items-center rounded-full border border-border bg-surface text-fg-muted transition-colors hover:border-accent hover:text-accent lg:order-2 lg:mb-8"
          aria-label={t.swap}
          title={t.swap}
        >
          <ArrowLeftRight className="size-4" />
        </button>
      </div>

      {/* Result */}
      <div className="grid gap-4 lg:grid-cols-[1.1fr_1fr]">
        <div className="flex flex-col justify-between gap-8 rounded-2xl border border-border bg-surface p-6">
          <div className="flex items-end justify-center gap-6 sm:gap-12" style={{ minHeight: 200 }}>
            <TireVisual size={a} scale={ma.diameter / maxD} label={t.original} />
            <TireVisual size={b} scale={mb.diameter / maxD} label={t.compare} />
          </div>
          <div className="text-center">
            <p className="font-mono text-xs tracking-wider text-fg-subtle uppercase">
              {t.difference} · {t.diameter}
            </p>
            <p className={cn("mt-1 font-mono text-5xl font-semibold tabular-nums", severityColor[sev])} aria-live="polite">
              {signed(diffPct, lang, 2)} %
            </p>
            <p className="mt-2 text-sm text-fg-muted">{t[sev]}</p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="overflow-hidden rounded-2xl border border-border bg-surface">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left font-mono text-[11px] tracking-wider text-fg-subtle uppercase">
                  <th className="px-4 py-3 font-normal" />
                  <th className="px-4 py-3 text-right font-normal">{t.original}</th>
                  <th className="px-4 py-3 text-right font-normal">{t.compare}</th>
                  <th className="px-4 py-3 text-right font-normal">{t.difference}</th>
                </tr>
              </thead>
              <tbody className="font-mono tabular-nums">
                {rows.map((r) => (
                  <tr key={r.key} className="border-b border-border last:border-0">
                    <th scope="row" className="px-4 py-3 text-left font-sans font-normal text-fg-muted">
                      {r.label}
                    </th>
                    <td className="px-4 py-3 text-right text-fg">{fmt(r.a, lang)}</td>
                    <td className="px-4 py-3 text-right text-fg">{fmt(r.b, lang)}</td>
                    <td className="px-4 py-3 text-right text-fg-muted">
                      {signed(r.b - r.a, lang)}
                      <span className="block text-[11px] text-fg-subtle">{signed(percentDiff(r.a, r.b), lang, 2)} %</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="border-t border-border px-4 py-2 text-right font-mono text-[11px] text-fg-subtle">mm</p>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-5">
            <p className="font-mono text-[11px] tracking-wider text-fg-subtle uppercase">{t.speedo}</p>
            <label htmlFor="speedo" className="mt-3 block text-sm text-fg-muted">
              {t.speedoText.replace("{shown}", String(shown))}{" "}
              <span className={cn("font-mono text-lg font-semibold", severityColor[sev])}>{fmt(actual, lang)} km/h</span>
            </label>
            <input
              id="speedo"
              type="range"
              min={30}
              max={200}
              step={10}
              value={shown}
              onChange={(e) => setShown(Number(e.target.value))}
              className="mt-4 w-full accent-[var(--accent)]"
            />
          </div>

          <div className="rounded-2xl border border-border bg-surface p-5">
            <p className="font-mono text-[11px] tracking-wider text-fg-subtle uppercase">{t.scale}</p>
            <ul className="mt-3 space-y-1.5 text-sm">
              {(["small", "medium", "large"] as const).map((s) => (
                <li key={s} className={cn("flex items-center gap-2", s === sev ? "text-fg" : "text-fg-subtle")}>
                  <span className={cn("size-2 rounded-full", severityBg[s])} />
                  {t[s]}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <p className="text-xs text-fg-subtle">{t.note}</p>
    </div>
  );
}
