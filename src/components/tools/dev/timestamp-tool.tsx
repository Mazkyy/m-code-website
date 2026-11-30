"use client";

import { useState } from "react";
import type { Locale } from "@/i18n/config";
import type { DevStrings } from "@/i18n/tools/dev";
import { useNow } from "@/lib/use-now";
import { cn } from "@/lib/cn";
import { Chip, CopyButton, Panel, textInput } from "./shared";

/** Accepts unix seconds, unix milliseconds or anything Date can parse. */
function parseInput(raw: string): Date | null {
  const s = raw.trim();
  if (!s) return null;
  if (/^-?\d+(\.\d+)?$/.test(s)) {
    const n = Number(s);
    // > 1e11 is far beyond year 5000 in seconds, so treat it as milliseconds
    const ms = Math.abs(n) > 1e11 ? n : n * 1000;
    const d = new Date(ms);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? null : d;
}

/** Value for <input type="datetime-local"> in local time */
const toLocalInput = (d: Date) => {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
};

const DISCORD_FORMATS = ["t", "T", "d", "D", "f", "F", "R"] as const;

export function TimestampTool({ t, lang }: { t: DevStrings; lang: Locale }) {
  const now = useNow(1000);
  const [raw, setRaw] = useState("");
  const locale = lang === "fi" ? "fi-FI" : "en-GB";

  const date = raw.trim() ? parseInput(raw) : now ? new Date(now) : null;
  const invalid = raw.trim() !== "" && !date;
  const unix = date ? Math.floor(date.getTime() / 1000) : 0;

  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
  const relative = (d: Date) => {
    if (!now) return "";
    const diff = (d.getTime() - now) / 1000;
    const abs = Math.abs(diff);
    const [v, unit]: [number, Intl.RelativeTimeFormatUnit] =
      abs < 60 ? [diff, "second"] : abs < 3600 ? [diff / 60, "minute"] : abs < 86400 ? [diff / 3600, "hour"] : abs < 2629800 ? [diff / 86400, "day"] : abs < 31557600 ? [diff / 2629800, "month"] : [diff / 31557600, "year"];
    return rtf.format(Math.round(v), unit);
  };

  const discordPreview = (f: (typeof DISCORD_FORMATS)[number], d: Date) => {
    const o: Record<string, Intl.DateTimeFormatOptions> = {
      t: { hour: "2-digit", minute: "2-digit" },
      T: { hour: "2-digit", minute: "2-digit", second: "2-digit" },
      d: { day: "2-digit", month: "2-digit", year: "numeric" },
      D: { day: "numeric", month: "long", year: "numeric" },
      f: { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" },
      F: { weekday: "long", day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" },
    };
    return f === "R" ? relative(d) : new Intl.DateTimeFormat(locale, o[f]).format(d);
  };

  const rows = date
    ? [
        { label: t.timestamp.unixS, value: String(unix) },
        { label: t.timestamp.unixMs, value: String(date.getTime()) },
        { label: t.timestamp.local, value: date.toLocaleString(locale, { dateStyle: "medium", timeStyle: "medium" }) },
        { label: t.timestamp.utc, value: date.toLocaleString(locale, { dateStyle: "medium", timeStyle: "medium", timeZone: "UTC" }) },
        { label: t.timestamp.iso, value: date.toISOString() },
        { label: t.timestamp.relative, value: relative(date) },
      ]
    : [];

  return (
    <div className="space-y-4">
      {/* Live clock */}
      <div className="grid gap-4 sm:grid-cols-2">
        {[
          { label: `${t.timestamp.now} · ${t.timestamp.seconds}`, value: now ? String(Math.floor(now / 1000)) : "–" },
          { label: `${t.timestamp.now} · ${t.timestamp.millis}`, value: now ? String(now) : "–" },
        ].map((c) => (
          <div key={c.label} className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-surface p-5">
            <div className="min-w-0">
              <p className="font-mono text-[11px] tracking-wider text-fg-subtle uppercase">{c.label}</p>
              <p className="mt-1 truncate font-mono text-2xl font-semibold tabular-nums text-fg sm:text-3xl">{c.value}</p>
            </div>
            <CopyButton value={c.value} label={t.copy} copiedLabel={t.copied} />
          </div>
        ))}
      </div>

      <Panel title={t.timestamp.input} action={<Chip onClick={() => setRaw("")}>{t.timestamp.useNow}</Chip>}>
        <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
          <input
            className={cn(textInput, invalid && "border-danger/60")}
            value={raw}
            onChange={(e) => setRaw(e.target.value)}
            placeholder={now ? String(Math.floor(now / 1000)) : "1735689600"}
            spellCheck={false}
            aria-label={t.timestamp.input}
            aria-invalid={invalid}
          />
          <label className="flex items-center gap-2 text-xs text-fg-muted">
            <span className="whitespace-nowrap">{t.timestamp.pick}</span>
            <input
              type="datetime-local"
              className={cn(textInput, "w-auto [color-scheme:dark]")}
              value={date ? toLocalInput(date) : ""}
              onChange={(e) => {
                const d = new Date(e.target.value);
                if (!Number.isNaN(d.getTime())) setRaw(String(Math.floor(d.getTime() / 1000)));
              }}
            />
          </label>
        </div>
        <p className={cn("text-xs", invalid ? "text-danger" : "text-fg-subtle")}>{invalid ? t.timestamp.invalid : t.timestamp.inputHint}</p>
      </Panel>

      {date && (
        <div className="grid gap-4 lg:grid-cols-2">
          <Panel title={t.timestamp.local}>
            <dl className="divide-y divide-border">
              {rows.map((r) => (
                <div key={r.label} className="flex items-center gap-3 py-2.5">
                  <dt className="w-28 shrink-0 font-mono text-[11px] tracking-wider text-fg-subtle uppercase">{r.label}</dt>
                  <dd className="min-w-0 flex-1 truncate font-mono text-sm text-fg">{r.value}</dd>
                  <CopyButton value={r.value} label={t.copy} copiedLabel={t.copied} />
                </div>
              ))}
            </dl>
          </Panel>
          <Panel title={t.timestamp.discord}>
            <p className="text-xs text-fg-subtle">{t.timestamp.discordHint}</p>
            <dl className="divide-y divide-border">
              {DISCORD_FORMATS.map((f) => {
                const code = `<t:${unix}:${f}>`;
                return (
                  <div key={f} className="flex items-center gap-3 py-2.5">
                    <dt className="min-w-0 flex-1">
                      <span className="block truncate font-mono text-sm text-fg">{code}</span>
                      <span className="block truncate text-xs text-fg-muted">
                        {t.timestamp.formats[f]} · <span className="text-fg">{discordPreview(f, date)}</span>
                      </span>
                    </dt>
                    <dd>
                      <CopyButton value={code} label={t.copy} copiedLabel={t.copied} />
                    </dd>
                  </div>
                );
              })}
            </dl>
          </Panel>
        </div>
      )}
    </div>
  );
}
