export type EmbedField = { id: string; name: string; value: string; inline: boolean };

export type EmbedState = {
  username: string;
  avatarUrl: string;
  content: string;
  authorName: string;
  authorUrl: string;
  authorIcon: string;
  title: string;
  url: string;
  description: string;
  color: string; // #rrggbb
  fields: EmbedField[];
  imageUrl: string;
  thumbnailUrl: string;
  footerText: string;
  footerIcon: string;
  timestamp: boolean;
};

/** Discord's documented limits */
export const LIMITS = {
  content: 2000,
  username: 80,
  title: 256,
  description: 4096,
  fields: 25,
  fieldName: 256,
  fieldValue: 1024,
  footer: 2048,
  author: 256,
  total: 6000,
} as const;

// Deterministic ids (Math.random is not allowed during prerendering); only used as React keys.
let idCounter = 0;
export const newId = () => `f${++idCounter}`;

export const emptyState = (): EmbedState => ({
  username: "",
  avatarUrl: "",
  content: "",
  authorName: "",
  authorUrl: "",
  authorIcon: "",
  title: "",
  url: "",
  description: "",
  color: "#c6ff3d",
  fields: [],
  imageUrl: "",
  thumbnailUrl: "",
  footerText: "",
  footerIcon: "",
  timestamp: false,
});

export const exampleState = (lang: "fi" | "en"): EmbedState => ({
  ...emptyState(),
  username: "M-Code",
  content: lang === "fi" ? "Palvelin on päivitetty! 🎉" : "The server has been updated! 🎉",
  authorName: "Palvelin X",
  title: lang === "fi" ? "Päivitys 1.4 julkaistu" : "Update 1.4 released",
  url: "https://github.com/Mazkyy",
  description:
    lang === "fi"
      ? "Uusi päivitys on nyt **live**. Tässä tärkeimmät muutokset:\n\n• Uusi talousjärjestelmä\n• Korjattu ~~bugi~~ ajoneuvoissa\n• Lisätty `x_activities`"
      : "A new update is now **live**. Here are the main changes:\n\n• New economy system\n• Fixed a ~~bug~~ in vehicles\n• Added `x_activities`",
  fields: [
    { id: newId(), name: lang === "fi" ? "Versio" : "Version", value: "1.4.0", inline: true },
    { id: newId(), name: lang === "fi" ? "Katko" : "Downtime", value: "~5 min", inline: true },
    { id: newId(), name: lang === "fi" ? "Tila" : "Status", value: "✅ Online", inline: true },
  ],
  footerText: "M-Code",
  timestamp: true,
});

const trimOrUndef = (s: string) => (s.trim() ? s : undefined);

/** Builds the webhook JSON payload, omitting empty values. */
export function toPayload(s: EmbedState, now = new Date()) {
  const embed = {
    author: s.authorName.trim()
      ? { name: s.authorName, url: trimOrUndef(s.authorUrl), icon_url: trimOrUndef(s.authorIcon) }
      : undefined,
    title: trimOrUndef(s.title),
    url: trimOrUndef(s.url),
    description: trimOrUndef(s.description),
    color: parseInt(s.color.replace("#", ""), 16) || undefined,
    fields: s.fields.length
      ? s.fields.map(({ name, value, inline }) => ({ name: name || "​", value: value || "​", inline }))
      : undefined,
    image: s.imageUrl.trim() ? { url: s.imageUrl } : undefined,
    thumbnail: s.thumbnailUrl.trim() ? { url: s.thumbnailUrl } : undefined,
    footer: s.footerText.trim() ? { text: s.footerText, icon_url: trimOrUndef(s.footerIcon) } : undefined,
    timestamp: s.timestamp ? now.toISOString() : undefined,
  };
  const hasEmbed = Object.entries(embed).some(([k, v]) => k !== "color" && v !== undefined);

  return JSON.parse(
    JSON.stringify({
      username: trimOrUndef(s.username),
      avatar_url: trimOrUndef(s.avatarUrl),
      content: trimOrUndef(s.content),
      embeds: hasEmbed ? [embed] : undefined,
      allowed_mentions: { parse: [] },
    }),
  ) as Record<string, unknown>;
}

/** Reads a webhook payload (or a bare embed) back into editor state. */
export function fromPayload(raw: unknown): EmbedState | null {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as Record<string, unknown>;
  const embeds = Array.isArray(obj.embeds) ? obj.embeds : null;
  const e = (embeds?.[0] ?? (obj.title || obj.description || obj.fields ? obj : {})) as Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
  const str = (v: unknown) => (typeof v === "string" ? v : "");
  const state: EmbedState = {
    ...emptyState(),
    username: str(obj.username),
    avatarUrl: str(obj.avatar_url),
    content: str(obj.content),
    authorName: str(e.author?.name),
    authorUrl: str(e.author?.url),
    authorIcon: str(e.author?.icon_url),
    title: str(e.title),
    url: str(e.url),
    description: str(e.description),
    color: typeof e.color === "number" ? `#${e.color.toString(16).padStart(6, "0")}` : "#c6ff3d",
    fields: Array.isArray(e.fields)
      ? e.fields.slice(0, LIMITS.fields).map((f: Record<string, unknown>) => ({
          id: newId(),
          name: str(f.name),
          value: str(f.value),
          inline: Boolean(f.inline),
        }))
      : [],
    imageUrl: str(e.image?.url),
    thumbnailUrl: str(e.thumbnail?.url),
    footerText: str(e.footer?.text),
    footerIcon: str(e.footer?.icon_url),
    timestamp: Boolean(e.timestamp),
  };
  const anything = state.content || state.title || state.description || state.fields.length || state.authorName || state.footerText || state.imageUrl;
  return anything ? state : null;
}

export function embedCharCount(s: EmbedState) {
  return (
    s.title.length +
    s.description.length +
    s.authorName.length +
    s.footerText.length +
    s.fields.reduce((n, f) => n + f.name.length + f.value.length, 0)
  );
}

export const WEBHOOK_RE = /^https:\/\/(?:ptb\.|canary\.)?discord(?:app)?\.com\/api\/(?:v\d+\/)?webhooks\/\d+\/[\w-]+$/;
