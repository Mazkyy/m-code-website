import type { Locale } from "@/i18n/config";
import { fi } from "@/i18n/dictionaries/fi";
import { en } from "@/i18n/dictionaries/en";
import { electricityStrings } from "@/i18n/tools/electricity";
import { embedStrings } from "@/i18n/tools/embed";
import { devStrings, devTools } from "@/i18n/tools/dev";

export type ToolIcon = "zap" | "discord" | "code" | "calculator";

export type ToolEntry = {
  /** Path without locale */
  href: string;
  icon: ToolIcon;
  title: Record<Locale, string>;
  description: Record<Locale, string>;
  tags: string[];
  /** Extra search words for the command palette */
  keywords: string[];
  /** Sub-pages that belong to the tool (for the sitemap) */
  subpaths?: string[];
};

/** Single source of truth for the /tools listing, the command palette and the sitemap. */
export const tools: ToolEntry[] = [
  {
    href: "/tools/porssisahko",
    icon: "zap",
    title: { fi: electricityStrings.fi.title, en: electricityStrings.en.title },
    description: { fi: electricityStrings.fi.description, en: electricityStrings.en.description },
    tags: ["Live", "Nord Pool"],
    keywords: ["sähkö", "electricity", "spot", "pörssi", "hinta", "price"],
  },
  {
    href: "/tools/discord-embed",
    icon: "discord",
    title: { fi: embedStrings.fi.title, en: embedStrings.en.title },
    description: { fi: embedStrings.fi.description, en: embedStrings.en.description },
    tags: ["Discord", "Webhook"],
    keywords: ["discord", "embed", "webhook", "bot"],
  },
  {
    href: "/tools/dev/json",
    icon: "code",
    title: { fi: devStrings.fi.title, en: devStrings.en.title },
    description: { fi: devStrings.fi.description, en: devStrings.en.description },
    tags: ["JSON", "JWT", "Cron", "Unix"],
    keywords: ["json", "jwt", "cron", "timestamp", "aikaleima", "unix", "dev"],
    subpaths: devTools.map((t) => `/tools/dev/${t}`),
  },
  {
    href: "/tools/rengaslaskuri",
    icon: "calculator",
    title: { fi: fi.tire.title, en: en.tire.title },
    description: { fi: fi.tire.description, en: en.tire.description },
    tags: ["Auto"],
    keywords: ["rengas", "tyre", "tire", "auto", "car"],
  },
];
