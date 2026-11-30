import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Lock } from "lucide-react";
import { hasLocale, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { devStrings, devTools, type DevTool } from "@/i18n/tools/dev";
import { ToolHeader } from "@/components/tool-header";
import { JsonTool } from "@/components/tools/dev/json-tool";
import { JwtTool } from "@/components/tools/dev/jwt-tool";
import { CronTool } from "@/components/tools/dev/cron-tool";
import { TimestampTool } from "@/components/tools/dev/timestamp-tool";
import { cn } from "@/lib/cn";

const isTool = (v: string): v is DevTool => (devTools as readonly string[]).includes(v);

export function generateStaticParams() {
  return locales.flatMap((lang) => devTools.map((tool) => ({ lang, tool })));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/tools/dev/[tool]">): Promise<Metadata> {
  const { lang, tool } = await params;
  if (!hasLocale(lang) || !isTool(tool)) return {};
  const info = devStrings[lang].tools[tool];
  return {
    title: info.title,
    description: info.description,
    alternates: {
      canonical: `/${lang}/tools/dev/${tool}`,
      languages: { fi: `/fi/tools/dev/${tool}`, en: `/en/tools/dev/${tool}` },
    },
  };
}

export default async function DevToolPage({ params }: PageProps<"/[lang]/tools/dev/[tool]">) {
  const { lang, tool } = await params;
  if (!hasLocale(lang) || !isTool(tool)) notFound();
  const dict = await getDictionary(lang);
  const t = devStrings[lang];
  const info = t.tools[tool];

  return (
    <div className="container-page pt-12 sm:pt-16">
      <ToolHeader lang={lang} back={dict.tools.title} eyebrow={t.title} title={info.title} description={info.description} />

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <nav aria-label={t.title} className="flex flex-wrap rounded-xl border border-border bg-surface p-1">
          {devTools.map((key) => (
            <Link
              key={key}
              href={`/${lang}/tools/dev/${key}`}
              aria-current={key === tool ? "page" : undefined}
              className={cn(
                "rounded-lg px-4 py-2 text-sm transition-colors",
                key === tool ? "bg-accent text-accent-fg" : "text-fg-muted hover:text-fg",
              )}
            >
              {t.tools[key].name}
            </Link>
          ))}
        </nav>
        <p className="flex items-center gap-1.5 text-xs text-fg-subtle">
          <Lock className="size-3.5" /> {t.local}
        </p>
      </div>

      {tool === "json" && <JsonTool t={t} />}
      {tool === "jwt" && <JwtTool t={t} lang={lang} />}
      {tool === "cron" && <CronTool t={t} lang={lang} />}
      {tool === "timestamp" && <TimestampTool t={t} lang={lang} />}
    </div>
  );
}
