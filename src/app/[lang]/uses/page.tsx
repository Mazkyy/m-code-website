import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { PageHeader } from "@/components/ui";
import { Reveal } from "@/components/reveal";

export async function generateMetadata({ params }: PageProps<"/[lang]/uses">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const dict = await getDictionary(lang);
  return {
    title: dict.uses.title,
    description: dict.uses.lead,
    alternates: { canonical: `/${lang}/uses`, languages: { fi: "/fi/uses", en: "/en/uses" } },
  };
}

export default async function UsesPage({ params }: PageProps<"/[lang]/uses">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = await getDictionary(lang);

  return (
    <>
      <PageHeader eyebrow={dict.uses.eyebrow} title={dict.uses.title} lead={dict.uses.lead} />
      <div className="container-page mt-14 space-y-16">
        {dict.uses.groups.map((group, gi) => (
          <Reveal key={group.title} delay={gi * 0.05}>
            <section className="grid gap-6 md:grid-cols-[14rem_1fr]">
              <h2 className="font-mono text-sm tracking-wider text-accent uppercase">{group.title}</h2>
              <ul className="grid gap-3 sm:grid-cols-2">
                {group.items.map((item) => (
                  <li key={item.name} className="rounded-xl border border-border bg-surface p-5">
                    <p className="font-medium text-fg">{item.name}</p>
                    <p className="mt-1 text-sm text-fg-muted">{item.text}</p>
                  </li>
                ))}
              </ul>
            </section>
          </Reveal>
        ))}
      </div>
    </>
  );
}
