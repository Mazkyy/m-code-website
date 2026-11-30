"use client";

import { useState } from "react";
import { ShieldAlert } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { DevStrings } from "@/i18n/tools/dev";
import { useNow } from "@/lib/use-now";
import { cn } from "@/lib/cn";
import { Chip, CopyButton, Panel, textarea } from "./shared";

function b64urlDecode(part: string): string {
  const b64 = part.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(part.length / 4) * 4, "=");
  const bin = atob(b64);
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

function b64urlEncode(obj: unknown): string {
  const bytes = new TextEncoder().encode(JSON.stringify(obj));
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/** An unsigned demo token so the tool shows something useful immediately. */
function sampleToken() {
  const now = Math.floor(Date.now() / 1000);
  return [
    b64urlEncode({ alg: "HS256", typ: "JWT" }),
    b64urlEncode({ sub: "1234567890", name: "Demo User", role: "admin", iat: now - 600, nbf: now - 600, exp: now + 3000 }),
    "demo-signature-not-verified",
  ].join(".");
}

type Decoded = { header: Record<string, unknown>; payload: Record<string, unknown>; signature: string };

function decode(token: string): Decoded | null {
  const parts = token.trim().split(".");
  if (parts.length !== 3) return null;
  try {
    return { header: JSON.parse(b64urlDecode(parts[0])), payload: JSON.parse(b64urlDecode(parts[1])), signature: parts[2] };
  } catch {
    return null;
  }
}

export function JwtTool({ t, lang }: { t: DevStrings; lang: Locale }) {
  const [token, setToken] = useState("");
  const now = useNow(1000);
  const decoded = token.trim() ? decode(token) : null;
  const locale = lang === "fi" ? "fi-FI" : "en-GB";
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });

  const relative = (sec: number) => {
    if (!now) return "";
    const diff = sec - now / 1000;
    const abs = Math.abs(diff);
    if (abs < 60) return rtf.format(Math.round(diff), "second");
    if (abs < 3600) return rtf.format(Math.round(diff / 60), "minute");
    if (abs < 86400) return rtf.format(Math.round(diff / 3600), "hour");
    return rtf.format(Math.round(diff / 86400), "day");
  };

  const p = decoded?.payload;
  const num = (v: unknown) => (typeof v === "number" ? v : undefined);
  const exp = num(p?.exp);
  const nbf = num(p?.nbf);
  const nowSec = now ? now / 1000 : null;
  const status =
    !decoded || nowSec === null
      ? null
      : exp !== undefined && exp < nowSec
        ? "expired"
        : nbf !== undefined && nbf > nowSec
          ? "notYet"
          : "valid";

  return (
    <div className="space-y-4">
      <Panel
        title={t.jwt.token}
        action={
          <div className="flex gap-2">
            <Chip onClick={() => setToken(sampleToken())}>{t.sample}</Chip>
            <Chip onClick={() => setToken("")}>{t.clear}</Chip>
          </div>
        }
      >
        <textarea
          className={cn(textarea, "h-32 resize-y break-all")}
          value={token}
          onChange={(e) => setToken(e.target.value)}
          placeholder={t.jwt.placeholder}
          spellCheck={false}
          aria-label={t.jwt.token}
        />
        {token.trim() && !decoded && <p className="text-sm text-danger">{t.jwt.invalid}</p>}
        <p className="flex items-start gap-2 text-xs text-fg-subtle">
          <ShieldAlert className="mt-0.5 size-3.5 shrink-0" /> {t.jwt.signatureNote}
        </p>
      </Panel>

      {decoded && (
        <>
          <div className="grid gap-4 lg:grid-cols-[1fr_1.4fr]">
            <Panel title={t.jwt.header} action={<CopyButton value={JSON.stringify(decoded.header, null, 2)} label={t.copy} copiedLabel={t.copied} />}>
              <pre className={cn(textarea, "overflow-auto text-[#7cc7ff]")}>{JSON.stringify(decoded.header, null, 2)}</pre>
              {typeof decoded.header.alg === "string" && (
                <p className="font-mono text-xs text-fg-subtle">
                  {t.jwt.alg}: <span className="text-fg">{decoded.header.alg}</span>
                </p>
              )}
            </Panel>
            <Panel title={t.jwt.payload} action={<CopyButton value={JSON.stringify(decoded.payload, null, 2)} label={t.copy} copiedLabel={t.copied} />}>
              <pre className={cn(textarea, "overflow-auto text-accent")}>{JSON.stringify(decoded.payload, null, 2)}</pre>
            </Panel>
          </div>

          <Panel
            title={t.jwt.claims}
            action={
              status && (
                <span
                  className={cn(
                    "rounded-full px-2.5 py-0.5 font-mono text-xs",
                    status === "valid" ? "bg-accent-soft text-accent" : "bg-danger/15 text-danger",
                  )}
                >
                  ● {t.jwt[status]}
                </span>
              )
            }
          >
            <dl className="grid gap-3 sm:grid-cols-3">
              {(["exp", "iat", "nbf"] as const).map((k) => {
                const v = num(p?.[k]);
                return (
                  <div key={k} className="rounded-xl border border-border bg-bg-elevated p-4">
                    <dt className="font-mono text-[11px] tracking-wider text-fg-subtle uppercase">{t.jwt[k]}</dt>
                    <dd className="mt-1.5 font-mono text-sm text-fg">
                      {v === undefined ? "–" : new Date(v * 1000).toLocaleString(locale)}
                    </dd>
                    {v !== undefined && <dd className="text-xs text-fg-muted">{relative(v)}</dd>}
                  </div>
                );
              })}
            </dl>
            <p className="font-mono text-xs break-all text-fg-subtle">
              {t.jwt.signature}: {decoded.signature}
            </p>
          </Panel>
        </>
      )}
    </div>
  );
}
