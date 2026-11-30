import { Fragment, type ReactNode } from "react";

/**
 * A small, safe renderer for the Discord markdown subset used in messages and embeds.
 * Produces React nodes only (never raw HTML), so user input can't inject markup.
 */

type Rule = { re: RegExp; render: (m: RegExpExecArray, key: string) => ReactNode };

const SAFE_URL = /^https?:\/\//i;

const inlineRules: Rule[] = [
  { re: /`([^`\n]+)`/, render: (m, k) => <code key={k} className="rounded bg-[#2b2d31] px-1 py-0.5 font-mono text-[0.85em]">{m[1]}</code> },
  {
    re: /\[([^\]\n]+)\]\(([^)\s]+)\)/,
    render: (m, k) =>
      SAFE_URL.test(m[2]) ? (
        <a key={k} href={m[2]} target="_blank" rel="noopener noreferrer nofollow" className="text-[#00a8fc] hover:underline">
          {inline(m[1], k)}
        </a>
      ) : (
        <Fragment key={k}>{m[0]}</Fragment>
      ),
  },
  { re: /\*\*([\s\S]+?)\*\*/, render: (m, k) => <strong key={k} className="font-bold">{inline(m[1], k)}</strong> },
  { re: /__([\s\S]+?)__/, render: (m, k) => <u key={k}>{inline(m[1], k)}</u> },
  { re: /~~([\s\S]+?)~~/, render: (m, k) => <s key={k}>{inline(m[1], k)}</s> },
  { re: /\|\|([\s\S]+?)\|\|/, render: (m, k) => <span key={k} className="rounded bg-[#1e1f22] px-0.5">{inline(m[1], k)}</span> },
  { re: /\*([^*\n]+)\*/, render: (m, k) => <em key={k}>{inline(m[1], k)}</em> },
  { re: /(?<![\w])_([^_\n]+)_(?![\w])/, render: (m, k) => <em key={k}>{inline(m[1], k)}</em> },
  {
    re: /https?:\/\/[^\s<]+[^\s<.,:;"')\]]/,
    render: (m, k) => (
      <a key={k} href={m[0]} target="_blank" rel="noopener noreferrer nofollow" className="text-[#00a8fc] hover:underline">
        {m[0]}
      </a>
    ),
  },
];

function inline(text: string, keyPrefix = "i"): ReactNode[] {
  const out: ReactNode[] = [];
  let rest = text;
  let n = 0;
  while (rest) {
    let best: { m: RegExpExecArray; rule: Rule } | null = null;
    for (const rule of inlineRules) {
      const m = rule.re.exec(rest);
      if (m && (!best || m.index < best.m.index)) best = { m, rule };
    }
    if (!best) {
      out.push(rest);
      break;
    }
    if (best.m.index > 0) out.push(rest.slice(0, best.m.index));
    out.push(best.rule.render(best.m, `${keyPrefix}-${n++}`));
    rest = rest.slice(best.m.index + best.m[0].length);
  }
  return out;
}

export function DiscordMarkdown({ text, className }: { text: string; className?: string }) {
  // Split out fenced code blocks first, then handle lines (quotes, line breaks).
  const parts = text.split(/```(?:\w+\n)?([\s\S]*?)```/g);
  return (
    <div className={className}>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <pre key={i} className="my-1 overflow-x-auto rounded border border-[#1e1f22] bg-[#2b2d31] p-2 font-mono text-[0.85em] whitespace-pre-wrap">
            {part.replace(/\n$/, "")}
          </pre>
        ) : (
          <Fragment key={i}>
            {part.split("\n").map((line, j, arr) => {
              const quote = /^>\s?(.*)$/.exec(line);
              const node = quote ? (
                <span className="block border-l-4 border-[#4e5058] pl-3">{inline(quote[1], `${i}-${j}`)}</span>
              ) : (
                inline(line, `${i}-${j}`)
              );
              return (
                <Fragment key={j}>
                  {node}
                  {j < arr.length - 1 && !quote && <br />}
                </Fragment>
              );
            })}
          </Fragment>
        ),
      )}
    </div>
  );
}
