"use client";

import { useState } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import type { DevStrings } from "@/i18n/tools/dev";
import { cn } from "@/lib/cn";
import { Chip, CopyButton, Panel, textarea } from "./shared";

const SAMPLE = `{"name":"M-Dash","version":"1.4.0","features":["economy","logs","users"],"auth":{"provider":"discord","library":"better-auth"},"public":false,"players":{"online":4,"max":100}}`;

type Mode = "format2" | "format4" | "minify";

function sortDeep(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(sortDeep);
  if (v && typeof v === "object")
    return Object.fromEntries(
      Object.keys(v as object)
        .sort()
        .map((k) => [k, sortDeep((v as Record<string, unknown>)[k])]),
    );
  return v;
}

function stats(v: unknown, depth = 1): { keys: number; depth: number } {
  if (Array.isArray(v)) {
    return v.reduce<{ keys: number; depth: number }>(
      (acc, x) => {
        const s = stats(x, depth + 1);
        return { keys: acc.keys + s.keys, depth: Math.max(acc.depth, s.depth) };
      },
      { keys: 0, depth },
    );
  }
  if (v && typeof v === "object") {
    return Object.values(v).reduce<{ keys: number; depth: number }>(
      (acc, x) => {
        const s = stats(x, depth + 1);
        return { keys: acc.keys + 1 + s.keys, depth: Math.max(acc.depth, s.depth) };
      },
      { keys: 0, depth },
    );
  }
  return { keys: 0, depth: depth - 1 };
}

/**
 * Offset of the first syntax error, found with a tiny recursive-descent scanner.
 * Used because some engines' JSON.parse messages don't include a position.
 */
function findErrorOffset(text: string): number {
  let i = 0;
  const ws = () => {
    while (i < text.length && " \t\n\r".includes(text[i])) i++;
  };
  const fail = (): never => {
    throw i;
  };
  const literal = (word: string) => {
    if (text.startsWith(word, i)) i += word.length;
    else fail();
  };
  const string = () => {
    i++; // opening quote
    while (i < text.length && text[i] !== '"') {
      if (text[i] === "\\") i++;
      else if (text.charCodeAt(i) < 0x20) fail();
      i++;
    }
    if (text[i] !== '"') fail();
    i++;
  };
  const number = () => {
    const m = /^-?(0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?/.exec(text.slice(i));
    if (!m) fail();
    i += m![0].length;
  };
  const value = (): void => {
    ws();
    const c = text[i];
    if (c === "{") {
      i++;
      ws();
      if (text[i] === "}") return void i++;
      for (;;) {
        ws();
        if (text[i] !== '"') fail();
        string();
        ws();
        if (text[i] !== ":") fail();
        i++;
        value();
        ws();
        if (text[i] === ",") i++;
        else if (text[i] === "}") return void i++;
        else fail();
      }
    }
    if (c === "[") {
      i++;
      ws();
      if (text[i] === "]") return void i++;
      for (;;) {
        value();
        ws();
        if (text[i] === ",") i++;
        else if (text[i] === "]") return void i++;
        else fail();
      }
    }
    if (c === '"') return string();
    if (c === "t") return literal("true");
    if (c === "f") return literal("false");
    if (c === "n") return literal("null");
    return number();
  };
  try {
    value();
    ws();
    return i < text.length ? i : -1;
  } catch (pos) {
    return typeof pos === "number" ? pos : -1;
  }
}

/** Line/column of a JSON.parse error: from the engine's message, or located by our scanner. */
function errorLocation(message: string, text: string) {
  const lc = /line (\d+) column (\d+)/i.exec(message);
  if (lc) return { line: Number(lc[1]), column: Number(lc[2]) };
  const pos = /position (\d+)/i.exec(message);
  const offset = pos ? Number(pos[1]) : findErrorOffset(text);
  if (offset < 0) return null;
  const lines = text.slice(0, offset).split("\n");
  return { line: lines.length, column: lines[lines.length - 1].length + 1 };
}

export function JsonTool({ t }: { t: DevStrings }) {
  const [input, setInput] = useState(SAMPLE);
  const [mode, setMode] = useState<Mode>("format2");
  const [sortKeys, setSortKeys] = useState(false);
  const [view, setView] = useState<"text" | "tree">("text");

  let parsed: unknown = undefined;
  let error: { message: string; line?: number; column?: number } | null = null;
  if (input.trim()) {
    try {
      parsed = JSON.parse(input);
    } catch (e) {
      const message = e instanceof Error ? e.message : String(e);
      error = { message, ...errorLocation(message, input) };
    }
  }

  const value = sortKeys && parsed !== undefined ? sortDeep(parsed) : parsed;
  const output =
    parsed === undefined ? "" : JSON.stringify(value, null, mode === "minify" ? undefined : mode === "format4" ? 4 : 2);
  const s = parsed !== undefined ? stats(parsed) : null;
  const bytes = new TextEncoder().encode(output).length;

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Panel
        title={t.json.input}
        action={
          <div className="flex gap-2">
            <Chip onClick={() => setInput(SAMPLE)}>{t.sample}</Chip>
            <Chip onClick={() => setInput("")}>{t.clear}</Chip>
          </div>
        }
      >
        <textarea
          className={cn(textarea, "h-[28rem] resize-y")}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={t.json.placeholder}
          spellCheck={false}
          aria-label={t.json.input}
          aria-invalid={!!error}
        />
        <div aria-live="polite" className="min-h-5 text-sm">
          {error ? (
            <p className="flex items-start gap-2 text-danger">
              <XCircle className="mt-0.5 size-4 shrink-0" />
              <span>
                {t.json.invalid}
                {error.line && (
                  <span className="font-mono">
                    {" "}
                    · {t.json.line} {error.line}, {t.json.column} {error.column}
                  </span>
                )}
                <span className="block text-xs text-fg-subtle">{error.message}</span>
              </span>
            </p>
          ) : parsed !== undefined ? (
            <p className="flex items-center gap-2 text-accent">
              <CheckCircle2 className="size-4" /> {t.json.valid}
            </p>
          ) : null}
        </div>
      </Panel>

      <Panel
        title={t.json.output}
        action={
          <div className="flex flex-wrap gap-2">
            <Chip active={view === "text"} onClick={() => setView("text")}>{t.json.text}</Chip>
            <Chip active={view === "tree"} onClick={() => setView("tree")}>{t.json.tree}</Chip>
            <CopyButton value={output} label={t.copy} copiedLabel={t.copied} />
          </div>
        }
      >
        <div className="flex flex-wrap gap-2">
          {(["format2", "format4", "minify"] as const).map((m) => (
            <Chip key={m} active={mode === m} onClick={() => setMode(m)}>
              {t.json[m]}
            </Chip>
          ))}
          <Chip active={sortKeys} onClick={() => setSortKeys((v) => !v)}>
            {t.json.sortKeys}
          </Chip>
        </div>
        {view === "text" ? (
          <pre className={cn(textarea, "h-[25.5rem] overflow-auto whitespace-pre", mode === "minify" && "whitespace-pre-wrap break-all")}>
            {output}
          </pre>
        ) : (
          <div className={cn(textarea, "h-[25.5rem] overflow-auto")}>
            {parsed !== undefined && <TreeNode value={value} t={t} depth={0} />}
          </div>
        )}
        {s && (
          <p className="font-mono text-xs text-fg-subtle">
            {t.json.size}: {bytes.toLocaleString()} B · {t.json.keys}: {s.keys} · {t.json.depth}: {s.depth}
          </p>
        )}
      </Panel>
    </div>
  );
}

function Primitive({ value }: { value: unknown }) {
  if (value === null) return <span className="text-fg-subtle">null</span>;
  if (typeof value === "string") return <span className="text-accent">&quot;{value}&quot;</span>;
  if (typeof value === "number") return <span className="text-[#7cc7ff]">{value}</span>;
  if (typeof value === "boolean") return <span className="text-warn">{String(value)}</span>;
  return <span>{String(value)}</span>;
}

function TreeNode({ value, name, depth, t }: { value: unknown; name?: string; depth: number; t: DevStrings }) {
  const label = name !== undefined && <span className="text-fg">{name}: </span>;
  if (value === null || typeof value !== "object") {
    return (
      <div className="pl-4">
        {label}
        <Primitive value={value} />
      </div>
    );
  }
  const entries = Array.isArray(value) ? value.map((v, i) => [String(i), v] as const) : Object.entries(value);
  const bracket = Array.isArray(value) ? ["[", "]"] : ["{", "}"];
  return (
    <details open={depth < 2} className="pl-4 [&>summary]:list-none">
      <summary className="-ml-4 cursor-pointer select-none hover:text-fg">
        <span className="inline-block w-4 text-fg-subtle">▸</span>
        {label}
        <span className="text-fg-subtle">
          {bracket[0]} {entries.length} {t.json.items} {bracket[1]}
        </span>
      </summary>
      {entries.map(([k, v]) => (
        <TreeNode key={k} name={k} value={v} depth={depth + 1} t={t} />
      ))}
    </details>
  );
}
