import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { electricityStrings } from "@/i18n/tools/electricity";
import { getSpotPrices } from "@/lib/electricity-server";
import { ToolHeader } from "@/components/tool-header";
import { ElectricityDashboard } from "@/components/tools/electricity-dashboard";

export async function generateMetadata({ params }: PageProps<"/[lang]/tools/porssisahko">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = electricityStrings[lang];
  return {
    title: t.title,
    description: t.description,
    alternates: {
      canonical: `/${lang}/tools/porssisahko`,
      languages: { fi: "/fi/tools/porssisahko", en: "/en/tools/porssisahko" },
    },
  };
}

export default async function ElectricityPage({ params }: PageProps<"/[lang]/tools/porssisahko">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const [dict, points] = await Promise.all([getDictionary(lang), getSpotPrices()]);
  const t = electricityStrings[lang];

  return (
    <div className="container-page pt-12 sm:pt-16">
      <ToolHeader lang={lang} back={dict.tools.title} eyebrow={dict.tools.eyebrow} title={t.title} description={t.description} />
      <ElectricityDashboard points={points} lang={lang} t={t} />
      <p className="mt-6 text-xs text-fg-subtle">
        {t.vatNote} {t.source}:{" "}
        <a href="https://porssisahko.net" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-fg">
          porssisahko.net
        </a>{" "}
        (Nord Pool).
      </p>
    </div>
  );
}
