"use client";

import { useState } from "react";
import type { Locale } from "@/i18n/config";
import type { DevStrings } from "@/i18n/tools/dev";
import { CRON_EXAMPLES, CronError, describeCron, nextRuns, parseCron } from "@/lib/cron";
import { useNow } from "@/lib/use-now";
import { cn } from "@/lib/cn";
import { Chip, CopyButton, Panel, textInput } from "./shared";

export function CronTool({ t, lang }: { t: DevStrings; lang: Locale }) {
  const [expr, setExpr] = useState("30 8 * * 1-5");
  const now = useNow(60_000);
  const locale = lang === "fi" ? "fi-FI" : "en-GB";

  let result: { text: string; runs: Date[] } | null = null;
  let error: string | null = null;
  let badField = -1;
  try {
    const cron = parseCron(expr);
    result = { text: describeCron(cron, lang), runs: now ? nextRuns(cron, new Date(now), 6) : [] };
  } catch (e) {
    if (e instanceof CronError) {
      badField = e.field;
      error = e.field < 0 ? t.cron.errorCount : `${t.cron.errorField}: ${t.cron.fields[e.field]} (“${e.message}”)`;
    } else error = t.cron.error;
  }

  const parts = expr.trim().split(/\s+/);
  const fmt = new Intl.DateTimeFormat(locale, { weekday: "short", day: "numeric", month: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" });

  return (
    <div className="space-y-4">
      <Panel title={t.cron.expression} action={<CopyButton value={expr} label={t.copy} copiedLabel={t.copied} />}>
        <input
          className={cn(textInput, "h-14 text-center text-2xl tracking-[0.2em] sm:text-3xl", error && "border-danger/60")}
          value={expr}
          onChange={(e) => setExpr(e.target.value)}
          spellCheck={false}
          autoCapitalize="off"
          aria-label={t.cron.expression}
          aria-invalid={!!error}
        />
        {/* Field legend under the expression */}
        {parts.length === 5 && (
          <div className="grid grid-cols-5 gap-2 text-center font-mono text-[11px]">
            {t.cron.fields.map((f, i) => (
              <div key={f} className={cn("rounded-md border px-1 py-1.5", i === badField ? "border-danger/60 text-danger" : "border-border text-fg-subtle")}>
                <div className="truncate text-fg">{parts[i]}</div>
                <div className="truncate">{f}</div>
              </div>
            ))}
          </div>
        )}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-xs text-fg-subtle">{t.cron.examples}:</span>
          {CRON_EXAMPLES.map((ex) => (
            <Chip key={ex} active={ex === expr} onClick={() => setExpr(ex)}>
              <span className="font-mono">{ex}</span>
            </Chip>
          ))}
        </div>
      </Panel>

      <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
        <Panel title={t.cron.meaning}>
          <p aria-live="polite" className={cn("text-2xl font-semibold tracking-tight text-balance", error ? "text-danger" : "text-fg")}>
            {error ?? result?.text}
          </p>
          <p className="text-xs text-fg-subtle">{t.cron.tzNote}</p>
        </Panel>
        <Panel title={t.cron.next}>
          <ol className="space-y-1.5 font-mono text-sm">
            {result?.runs.map((d, i) => (
              <li key={d.getTime()} className="flex gap-3">
                <span className="text-fg-subtle">{i + 1}.</span>
                <span className={i === 0 ? "text-accent" : "text-fg"}>{fmt.format(d)}</span>
              </li>
            ))}
            {!result && <li className="text-fg-subtle">–</li>}
          </ol>
        </Panel>
      </div>

      <Panel title={t.cron.syntax}>
        <pre className="overflow-x-auto font-mono text-xs leading-relaxed text-fg-muted">{`┌───────────── ${t.cron.fields[0]} (0–59)
│ ┌─────────── ${t.cron.fields[1]} (0–23)
│ │ ┌───────── ${t.cron.fields[2]} (1–31)
│ │ │ ┌─────── ${t.cron.fields[3]} (1–12 / JAN–DEC)
│ │ │ │ ┌───── ${t.cron.fields[4]} (0–6 / SUN–SAT, 7 = SUN)
│ │ │ │ │
* * * * *     *  ,  -  /  @hourly @daily @weekly @monthly @yearly`}</pre>
      </Panel>
    </div>
  );
}
