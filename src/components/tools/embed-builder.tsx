"use client";

import { useEffect, useState, type ReactNode } from "react";
import { ArrowDown, ArrowUp, Check, Copy, Plus, RotateCcw, Send, Trash2, Upload } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { EmbedStrings } from "@/i18n/tools/embed";
import {
  embedCharCount,
  emptyState,
  exampleState,
  fromPayload,
  LIMITS,
  newId,
  toPayload,
  WEBHOOK_RE,
  type EmbedField,
  type EmbedState,
} from "@/lib/discord";
import { useNow } from "@/lib/use-now";
import { cn } from "@/lib/cn";
import { DiscordMarkdown } from "./discord-markdown";

const STORAGE_KEY = "mcode:embed-builder";

const input =
  "w-full rounded-lg border border-border bg-bg-elevated px-3 py-2 text-sm text-fg outline-none transition-colors placeholder:text-fg-subtle hover:border-border-strong focus:border-accent";

export function EmbedBuilder({ lang, t }: { lang: Locale; t: EmbedStrings }) {
  const [s, setS] = useState<EmbedState>(() => exampleState(lang));
  const [loaded, setLoaded] = useState(false);
  const now = useNow(60_000);

  // Restore the draft once in the browser (localStorage isn't available during prerender)
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const parsed = saved ? fromPayload(JSON.parse(saved)) : null;
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time sync from browser storage
      if (parsed) setS({ ...parsed, color: JSON.parse(saved!).__color ?? parsed.color });
    } catch {}
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...toPayload(s), __color: s.color }));
    } catch {}
  }, [s, loaded]);

  const set = <K extends keyof EmbedState>(key: K, value: EmbedState[K]) => setS((prev) => ({ ...prev, [key]: value }));
  const setField = (id: string, patch: Partial<EmbedField>) =>
    setS((prev) => ({ ...prev, fields: prev.fields.map((f) => (f.id === id ? { ...f, ...patch } : f)) }));
  const moveField = (idx: number, dir: -1 | 1) =>
    setS((prev) => {
      const fields = [...prev.fields];
      const target = idx + dir;
      if (target < 0 || target >= fields.length) return prev;
      [fields[idx], fields[target]] = [fields[target], fields[idx]];
      return { ...prev, fields };
    });

  const payload = toPayload(s, now ? new Date(now) : new Date(0));
  const json = JSON.stringify(payload, null, 2);
  const total = embedCharCount(s);
  const isEmpty = !payload.content && !payload.embeds;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-start">
      {/* ───── Editor ───── */}
      <div className="space-y-4">
        <Section title={t.message}>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label={t.username} count={[s.username.length, LIMITS.username]}>
              <input className={input} value={s.username} onChange={(e) => set("username", e.target.value)} placeholder="Captain Hook" />
            </Field>
            <Field label={t.avatarUrl}>
              <input className={input} value={s.avatarUrl} onChange={(e) => set("avatarUrl", e.target.value)} placeholder="https://…" inputMode="url" />
            </Field>
          </div>
          <Field label={t.content} count={[s.content.length, LIMITS.content]}>
            <textarea className={cn(input, "min-h-20 resize-y")} value={s.content} onChange={(e) => set("content", e.target.value)} />
          </Field>
        </Section>

        <Section title={t.author}>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label={t.authorName} count={[s.authorName.length, LIMITS.author]}>
              <input className={input} value={s.authorName} onChange={(e) => set("authorName", e.target.value)} />
            </Field>
            <Field label={t.authorUrl}>
              <input className={input} value={s.authorUrl} onChange={(e) => set("authorUrl", e.target.value)} placeholder="https://…" inputMode="url" />
            </Field>
          </div>
          <Field label={t.authorIcon}>
            <input className={input} value={s.authorIcon} onChange={(e) => set("authorIcon", e.target.value)} placeholder="https://…" inputMode="url" />
          </Field>
        </Section>

        <Section title={t.embed}>
          <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
            <Field label={t.embedTitle} count={[s.title.length, LIMITS.title]}>
              <input className={input} value={s.title} onChange={(e) => set("title", e.target.value)} />
            </Field>
            <Field label={t.color}>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={s.color}
                  onChange={(e) => set("color", e.target.value)}
                  className="h-9 w-12 cursor-pointer rounded-lg border border-border bg-bg-elevated p-1"
                  aria-label={t.color}
                />
                <input className={cn(input, "w-24 font-mono")} value={s.color} onChange={(e) => /^#[0-9a-f]{0,6}$/i.test(e.target.value) && set("color", e.target.value)} />
              </div>
            </Field>
          </div>
          <Field label={t.embedUrl}>
            <input className={input} value={s.url} onChange={(e) => set("url", e.target.value)} placeholder="https://…" inputMode="url" />
          </Field>
          <Field label={t.embedDescription} count={[s.description.length, LIMITS.description]} hint={t.markdownHint}>
            <textarea className={cn(input, "min-h-32 resize-y")} value={s.description} onChange={(e) => set("description", e.target.value)} />
          </Field>
        </Section>

        <Section title={`${t.fields} (${s.fields.length}/${LIMITS.fields})`}>
          <ul className="space-y-3">
            {s.fields.map((f, i) => (
              <li key={f.id} className="space-y-2 rounded-xl border border-border bg-bg-elevated/50 p-3">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs text-fg-subtle">#{i + 1}</span>
                  <label className="ml-auto flex items-center gap-1.5 text-xs text-fg-muted">
                    <input type="checkbox" checked={f.inline} onChange={(e) => setField(f.id, { inline: e.target.checked })} className="accent-[var(--accent)]" />
                    {t.inline}
                  </label>
                  <IconButton label={t.moveUp} onClick={() => moveField(i, -1)} disabled={i === 0}>
                    <ArrowUp className="size-3.5" />
                  </IconButton>
                  <IconButton label={t.moveDown} onClick={() => moveField(i, 1)} disabled={i === s.fields.length - 1}>
                    <ArrowDown className="size-3.5" />
                  </IconButton>
                  <IconButton label={t.remove} onClick={() => set("fields", s.fields.filter((x) => x.id !== f.id))}>
                    <Trash2 className="size-3.5" />
                  </IconButton>
                </div>
                <Field label={t.fieldName} count={[f.name.length, LIMITS.fieldName]}>
                  <input className={input} value={f.name} onChange={(e) => setField(f.id, { name: e.target.value })} />
                </Field>
                <Field label={t.fieldValue} count={[f.value.length, LIMITS.fieldValue]}>
                  <textarea className={cn(input, "min-h-16 resize-y")} value={f.value} onChange={(e) => setField(f.id, { value: e.target.value })} />
                </Field>
              </li>
            ))}
          </ul>
          <button
            type="button"
            disabled={s.fields.length >= LIMITS.fields}
            onClick={() => set("fields", [...s.fields, { id: newId(), name: "", value: "", inline: true }])}
            className="inline-flex items-center gap-2 rounded-lg border border-dashed border-border-strong px-3 py-2 text-sm text-fg-muted transition-colors hover:border-accent hover:text-fg disabled:opacity-40"
          >
            <Plus className="size-4" /> {t.addField}
          </button>
        </Section>

        <Section title={t.images}>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label={t.imageUrl}>
              <input className={input} value={s.imageUrl} onChange={(e) => set("imageUrl", e.target.value)} placeholder="https://…" inputMode="url" />
            </Field>
            <Field label={t.thumbnailUrl}>
              <input className={input} value={s.thumbnailUrl} onChange={(e) => set("thumbnailUrl", e.target.value)} placeholder="https://…" inputMode="url" />
            </Field>
          </div>
        </Section>

        <Section title={t.footer}>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label={t.footerText} count={[s.footerText.length, LIMITS.footer]}>
              <input className={input} value={s.footerText} onChange={(e) => set("footerText", e.target.value)} />
            </Field>
            <Field label={t.footerIcon}>
              <input className={input} value={s.footerIcon} onChange={(e) => set("footerIcon", e.target.value)} placeholder="https://…" inputMode="url" />
            </Field>
          </div>
          <label className="flex items-center gap-2 text-sm text-fg-muted">
            <input type="checkbox" checked={s.timestamp} onChange={(e) => set("timestamp", e.target.checked)} className="accent-[var(--accent)]" />
            {t.timestamp}
          </label>
        </Section>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setS(emptyState())}
            className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm text-fg-muted transition-colors hover:border-danger/60 hover:text-fg"
          >
            <RotateCcw className="size-4" /> {t.reset}
          </button>
          <p className="text-xs text-fg-subtle">{t.autosave}</p>
        </div>
      </div>

      {/* ───── Preview, JSON, send ───── */}
      <div className="min-w-0 space-y-4 lg:sticky lg:top-20">
        <Section title={t.preview}>
          <div className="rounded-xl bg-[#313338] p-4 text-[15px] leading-[1.375] text-[#dbdee1]">
            {isEmpty ? (
              <p className="text-sm text-[#949ba4]">{t.empty}</p>
            ) : (
              <Preview s={s} t={t} now={now} lang={lang} />
            )}
          </div>
          <p className={cn("font-mono text-xs", total > LIMITS.total ? "text-danger" : "text-fg-subtle")}>
            {t.total}: {total}/{LIMITS.total}
          </p>
        </Section>

        <JsonPanel json={json} t={t} onImport={setS} />
        <SendPanel payload={payload} disabled={isEmpty} t={t} />
      </div>
    </div>
  );
}

/* ───────────────────────── Preview ───────────────────────── */

function Preview({ s, t, now, lang }: { s: EmbedState; t: EmbedStrings; now: number | null; lang: Locale }) {
  const time = now
    ? new Intl.DateTimeFormat(lang === "fi" ? "fi-FI" : "en-GB", { hour: "2-digit", minute: "2-digit" }).format(now)
    : "";
  const hasEmbed =
    s.title || s.description || s.fields.length || s.authorName || s.footerText || s.imageUrl || s.thumbnailUrl;

  // Group inline fields into rows of up to 3, like Discord does
  const rows: EmbedField[][] = [];
  for (const f of s.fields) {
    const last = rows[rows.length - 1];
    if (f.inline && last && last.length < 3 && last.every((x) => x.inline)) last.push(f);
    else rows.push([f]);
  }

  return (
    <div className="flex gap-4">
      <Avatar src={s.avatarUrl} name={s.username || "Webhook"} />
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-baseline gap-x-1.5">
          <span className="font-medium text-[#f2f3f5]">{s.username || "Webhook"}</span>
          <span className="rounded bg-[#5865f2] px-1 text-[10px] leading-4 font-semibold text-white">BOT</span>
          <span className="text-xs text-[#949ba4]">
            {t.today} {time}
          </span>
        </p>
        {s.content && <DiscordMarkdown text={s.content} className="break-words" />}

        {hasEmbed && (
          <div
            className="mt-1 grid max-w-[520px] rounded border-l-4 bg-[#2b2d31] py-2 pr-4 pl-3"
            style={{ borderLeftColor: s.color || "#202225" }}
          >
            <div className="flex gap-4">
              <div className="min-w-0 flex-1 space-y-2">
                {s.authorName && (
                  <p className="flex items-center gap-2 text-sm font-semibold text-[#f2f3f5]">
                    {s.authorIcon && <Img src={s.authorIcon} className="size-6 rounded-full" />}
                    {s.authorUrl ? (
                      <a href={s.authorUrl} target="_blank" rel="noopener noreferrer nofollow" className="hover:underline">
                        {s.authorName}
                      </a>
                    ) : (
                      s.authorName
                    )}
                  </p>
                )}
                {s.title &&
                  (s.url ? (
                    <a href={s.url} target="_blank" rel="noopener noreferrer nofollow" className="block font-semibold text-[#00a8fc] hover:underline">
                      <DiscordMarkdown text={s.title} />
                    </a>
                  ) : (
                    <DiscordMarkdown text={s.title} className="font-semibold text-[#f2f3f5]" />
                  ))}
                {s.description && <DiscordMarkdown text={s.description} className="text-sm break-words" />}
                {rows.length > 0 && (
                  <div className="space-y-2">
                    {rows.map((row, i) => (
                      <div key={i} className="grid gap-x-4 gap-y-2" style={{ gridTemplateColumns: `repeat(${row.length}, minmax(0, 1fr))` }}>
                        {row.map((f) => (
                          <div key={f.id} className="min-w-0 text-sm">
                            <DiscordMarkdown text={f.name || "​"} className="font-semibold text-[#f2f3f5]" />
                            <DiscordMarkdown text={f.value || "​"} className="break-words" />
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                )}
              </div>
              {s.thumbnailUrl && <Img src={s.thumbnailUrl} className="size-20 shrink-0 rounded object-cover" />}
            </div>
            {s.imageUrl && <Img src={s.imageUrl} className="mt-3 max-h-80 w-full rounded object-contain" />}
            {(s.footerText || s.timestamp) && (
              <p className="mt-2 flex items-center gap-2 text-xs text-[#b5bac1]">
                {s.footerIcon && <Img src={s.footerIcon} className="size-5 rounded-full" />}
                {s.footerText}
                {s.footerText && s.timestamp && <span>•</span>}
                {s.timestamp && `${t.today} ${time}`}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function Img({ src, className }: { src: string; className?: string }) {
  if (!/^https?:\/\//i.test(src)) return null;
  // User-supplied external URLs: a plain <img> is intentional (no optimisation, no remote patterns)
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" loading="lazy" referrerPolicy="no-referrer" className={className} />;
}

function Avatar({ src, name }: { src: string; name: string }) {
  return /^https?:\/\//i.test(src) ? (
    <Img src={src} className="size-10 shrink-0 rounded-full object-cover" />
  ) : (
    <div className="grid size-10 shrink-0 place-items-center rounded-full bg-[#5865f2] font-semibold text-white" aria-hidden>
      {name.slice(0, 1).toUpperCase()}
    </div>
  );
}

/* ───────────────────────── JSON & send ───────────────────────── */

function JsonPanel({ json, t, onImport }: { json: string; t: EmbedStrings; onImport: (s: EmbedState) => void }) {
  const [copied, setCopied] = useState(false);
  const [importing, setImporting] = useState(false);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState(false);

  return (
    <Section
      title={t.json}
      action={
        <div className="flex gap-2">
          <SmallButton onClick={() => setImporting((v) => !v)}>
            <Upload className="size-3.5" /> {t.import}
          </SmallButton>
          <SmallButton
            onClick={async () => {
              await navigator.clipboard.writeText(json);
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            }}
          >
            {copied ? <Check className="size-3.5 text-accent" /> : <Copy className="size-3.5" />} {copied ? t.copied : t.copy}
          </SmallButton>
        </div>
      }
    >
      {importing && (
        <div className="space-y-2">
          <textarea className={cn(input, "min-h-28 font-mono text-xs")} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder='{ "content": "…", "embeds": [ … ] }' />
          {error && <p className="text-xs text-danger">{t.importError}</p>}
          <SmallButton
            onClick={() => {
              try {
                const parsed = fromPayload(JSON.parse(draft));
                if (!parsed) throw new Error();
                onImport(parsed);
                setImporting(false);
                setDraft("");
                setError(false);
              } catch {
                setError(true);
              }
            }}
          >
            {t.importApply}
          </SmallButton>
        </div>
      )}
      <pre className="max-h-72 overflow-auto rounded-lg border border-border bg-bg-elevated p-3 font-mono text-xs leading-relaxed text-fg-muted">{json}</pre>
    </Section>
  );
}

function SendPanel({ payload, disabled, t }: { payload: Record<string, unknown>; disabled: boolean; t: EmbedStrings }) {
  const [url, setUrl] = useState("");
  const [status, setStatus] = useState<{ kind: "idle" | "sending" | "ok" | "error"; msg?: string }>({ kind: "idle" });
  const valid = WEBHOOK_RE.test(url.trim());

  async function send() {
    setStatus({ kind: "sending" });
    try {
      const res = await fetch(`${url.trim()}?wait=true`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) return setStatus({ kind: "ok" });
      const body = await res.json().catch(() => null);
      setStatus({ kind: "error", msg: `${res.status}${body?.message ? ` · ${body.message}` : ""}` });
    } catch (e) {
      setStatus({ kind: "error", msg: e instanceof Error ? e.message : undefined });
    }
  }

  return (
    <Section title={t.send}>
      <Field label={t.webhookUrl} hint={t.webhookHint}>
        <input
          className={cn(input, "font-mono text-xs")}
          type="password"
          autoComplete="off"
          spellCheck={false}
          value={url}
          onChange={(e) => {
            setUrl(e.target.value);
            setStatus({ kind: "idle" });
          }}
          placeholder="https://discord.com/api/webhooks/…"
        />
      </Field>
      {url && !valid && <p className="text-xs text-danger">{t.invalidWebhook}</p>}
      <div className="flex items-center gap-3">
        <button
          type="button"
          disabled={!valid || disabled || status.kind === "sending"}
          onClick={send}
          className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2 text-sm font-medium text-accent-fg transition-all hover:shadow-[0_0_32px_-4px_var(--accent)] disabled:opacity-40 disabled:hover:shadow-none"
        >
          <Send className="size-4" /> {status.kind === "sending" ? t.sending : t.send}
        </button>
        <p aria-live="polite" className={cn("text-sm", status.kind === "ok" ? "text-accent" : "text-danger")}>
          {status.kind === "ok" && t.sent}
          {status.kind === "error" && `${t.sendError}${status.msg ? `: ${status.msg}` : ""}`}
        </p>
      </div>
    </Section>
  );
}

/* ───────────────────────── Small building blocks ───────────────────────── */

function Section({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="space-y-3 rounded-2xl border border-border bg-surface p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-mono text-xs tracking-wider text-fg-subtle uppercase">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

function Field({ label, count, hint, children }: { label: string; count?: [number, number]; hint?: string; children: ReactNode }) {
  const over = count && count[0] > count[1];
  return (
    <label className="block space-y-1.5">
      <span className="flex items-baseline justify-between gap-2 text-xs text-fg-muted">
        {label}
        {count && count[0] > 0 && (
          <span className={cn("font-mono tabular-nums", over ? "text-danger" : "text-fg-subtle")}>
            {count[0]}/{count[1]}
          </span>
        )}
      </span>
      {children}
      {hint && <span className="block text-[11px] text-fg-subtle">{hint}</span>}
    </label>
  );
}

function IconButton({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled?: boolean; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className="grid size-7 place-items-center rounded-md border border-border text-fg-muted transition-colors hover:border-border-strong hover:text-fg disabled:opacity-30"
    >
      {children}
    </button>
  );
}

function SmallButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1.5 rounded-md border border-border px-2.5 py-1 text-xs text-fg-muted transition-colors hover:border-border-strong hover:text-fg"
    >
      {children}
    </button>
  );
}
