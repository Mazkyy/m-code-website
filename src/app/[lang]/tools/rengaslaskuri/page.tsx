import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { Eyebrow } from "@/components/ui";
import { TireCalculator } from "@/components/tire-calculator";

export async function generateMetadata({ params }: PageProps<"/[lang]/tools/rengaslaskuri">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const dict = await getDictionary(lang);
  return {
    title: dict.tire.title,
    description: dict.tire.description,
    alternates: {
      canonical: `/${lang}/tools/rengaslaskuri`,
      languages: { fi: "/fi/tools/rengaslaskuri", en: "/en/tools/rengaslaskuri" },
    },
  };
}

export default async function TirePage({ params }: PageProps<"/[lang]/tools/rengaslaskuri">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = await getDictionary(lang);

  return (
    <div className="container-page pt-12 sm:pt-16">
      <Link
        href={`/${lang}/tools`}
        className="inline-flex items-center gap-2 text-sm text-fg-muted transition-colors hover:text-fg"
      >
        <ArrowLeft className="size-4" /> {dict.tools.title}
      </Link>
      <div className="mt-10 mb-10 max-w-2xl space-y-4">
        <Eyebrow>{dict.tools.eyebrow}</Eyebrow>
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">{dict.tire.title}</h1>
        <p className="text-lg text-fg-muted">{dict.tire.description}</p>
      </div>
      <TireCalculator lang={lang} t={dict.tire} />
    </div>
  );
}
