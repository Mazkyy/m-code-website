import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { embedStrings } from "@/i18n/tools/embed";
import { ToolHeader } from "@/components/tool-header";
import { EmbedBuilder } from "@/components/tools/embed-builder";

export async function generateMetadata({ params }: PageProps<"/[lang]/tools/discord-embed">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = embedStrings[lang];
  return {
    title: t.title,
    description: t.description,
    alternates: {
      canonical: `/${lang}/tools/discord-embed`,
      languages: { fi: "/fi/tools/discord-embed", en: "/en/tools/discord-embed" },
    },
  };
}

export default async function EmbedPage({ params }: PageProps<"/[lang]/tools/discord-embed">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = await getDictionary(lang);
  const t = embedStrings[lang];

  return (
    <div className="container-page pt-12 sm:pt-16">
      <ToolHeader lang={lang} back={dict.tools.title} eyebrow={dict.tools.eyebrow} title={t.title} description={t.description} />
      <EmbedBuilder lang={lang} t={t} />
    </div>
  );
}
