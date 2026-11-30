"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/fi";

type Line = { kind: "in" | "out" | "err"; text: string };

type Props = {
  lang: Locale;
  labels: Dictionary["terminal"];
  hint: string;
  stack: string[];
  projects: { slug: string; title: string }[];
};

const routes: Record<string, string> = {
  projects: "/projects",
  tools: "/tools",
  blog: "/blog",
  contact: "/contact",
  uses: "/uses",
};

export function Terminal({ lang, labels, hint, stack, projects }: Props) {
  const router = useRouter();
  const [lines, setLines] = useState<Line[]>([{ kind: "out", text: labels.welcome }]);
  const [value, setValue] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [cursor, setCursor] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight });
  }, [lines]);

  const print = (...out: Line[]) => setLines((l) => [...l, ...out]);

  function execute(raw: string) {
    const cmd = raw.trim().toLowerCase();
    const [name, arg] = cmd.split(/\s+/);
    const input: Line = { kind: "in", text: raw };
    if (!name) return print(input);

    switch (name) {
      case "help":
        return print(input, { kind: "out", text: labels.help });
      case "about":
      case "whoami":
        return print(input, { kind: "out", text: labels.about });
      case "stack":
        return print(input, { kind: "out", text: stack.join(" · ") });
      case "clear":
        return setLines([]);
      case "ls":
        return print(input, ...projects.map((p) => ({ kind: "out" as const, text: `./${p.slug}` })));
      case "lang": {
        const target = arg === "fi" || arg === "en" ? arg : lang === "fi" ? "en" : "fi";
        print(input, { kind: "out", text: `${labels.opening} /${target}…` });
        document.cookie = `NEXT_LOCALE=${target}; path=/; max-age=31536000; samesite=lax`;
        return router.push(`/${target}`);
      }
      case "sudo":
        return print(input, { kind: "err", text: "nice try 😄" });
      default:
        if (routes[name]) {
          print(input, { kind: "out", text: `${labels.opening} ${routes[name]}…` });
          return router.push(`/${lang}${routes[name]}`);
        }
        if (name === "cd" && arg && projects.some((p) => p.slug === arg.replace(/^\.\//, ""))) {
          const slug = arg.replace(/^\.\//, "");
          print(input, { kind: "out", text: `${labels.opening} ${slug}…` });
          return router.push(`/${lang}/projects/${slug}`);
        }
        return print(input, { kind: "err", text: `${labels.notFound} ${name}` });
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    execute(value);
    if (value.trim()) setHistory((h) => [value, ...h].slice(0, 30));
    setValue("");
    setCursor(-1);
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowUp" && history.length) {
      e.preventDefault();
      const next = Math.min(cursor + 1, history.length - 1);
      setCursor(next);
      setValue(history[next]);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      const next = cursor - 1;
      setCursor(next);
      setValue(next >= 0 ? history[next] : "");
    } else if (e.key === "Tab") {
      const all = ["help", "about", "stack", "ls", "clear", "lang", ...Object.keys(routes)];
      const match = all.find((c) => value && c.startsWith(value.toLowerCase()));
      if (match) {
        e.preventDefault();
        setValue(match);
      }
    }
  }

  return (
    <div
      className="overflow-hidden rounded-2xl border border-border-strong bg-bg-elevated/90 shadow-2xl shadow-black/50 backdrop-blur"
      onClick={() => inputRef.current?.focus()}
    >
      <div className="flex items-center gap-2 border-b border-border px-4 py-3">
        <span className="size-3 rounded-full bg-[#ff5f57]" />
        <span className="size-3 rounded-full bg-[#febc2e]" />
        <span className="size-3 rounded-full bg-[#28c840]" />
        <span className="ml-3 font-mono text-xs text-fg-subtle">user@m-code: ~</span>
      </div>
      <div
        ref={bodyRef}
        className="h-64 overflow-y-auto px-4 py-3 font-mono text-[13px] leading-relaxed sm:h-72"
        role="log"
        aria-live="polite"
      >
        {lines.map((line, i) => (
          <p
            key={i}
            className={
              line.kind === "in" ? "text-fg" : line.kind === "err" ? "text-danger" : "text-fg-muted"
            }
          >
            {line.kind === "in" && <span className="text-accent">❯ </span>}
            {line.text}
          </p>
        ))}
        <form onSubmit={onSubmit} className="flex items-center">
          <span className="text-accent">❯&nbsp;</span>
          <label htmlFor="terminal-input" className="sr-only">
            Terminal
          </label>
          <input
            ref={inputRef}
            id="terminal-input"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={onKeyDown}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            placeholder={hint}
            className="w-full bg-transparent text-fg caret-accent outline-none placeholder:text-fg-subtle"
          />
        </form>
      </div>
    </div>
  );
}
