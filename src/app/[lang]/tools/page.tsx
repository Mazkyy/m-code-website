import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { tools } from "@/content/tools";
import { PageHeader, Tag } from "@/components/ui";
import { ToolIcon } from "@/components/tool-icon";
import { Reveal } from "@/components/reveal";

export async function generateMetadata({ params }: PageProps<"/[lang]/tools">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const dict = await getDictionary(lang);
  return {
    title: dict.tools.title,
    description: dict.tools.lead,
    alternates: { canonical: `/${lang}/tools`, languages: { fi: "/fi/tools", en: "/en/tools" } },
  };
}

export default async function ToolsPage({ params }: PageProps<"/[lang]/tools">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = await getDictionary(lang);

  return (
    <>
      <PageHeader eyebrow={dict.tools.eyebrow} title={dict.tools.title} lead={dict.tools.lead} />
      <div className="container-page mt-14 grid gap-5 md:grid-cols-2">
        {tools.map((tool, i) => (
          <Reveal key={tool.href} delay={(i % 2) * 0.06}>
            <Link
              href={`/${lang}${tool.href}`}
              className="group flex h-full flex-col gap-4 rounded-2xl border border-border bg-surface p-7 transition-all hover:-translate-y-1 hover:border-border-strong"
            >
              <div className="flex items-center justify-between">
                <div className="grid size-12 place-items-center rounded-xl bg-accent text-accent-fg">
                  <ToolIcon icon={tool.icon} className="size-6" />
                </div>
                <ArrowUpRight className="size-5 text-fg-subtle transition-colors group-hover:text-accent" />
              </div>
              <h2 className="text-xl font-semibold text-fg">{tool.title[lang]}</h2>
              <p className="text-sm text-pretty text-fg-muted">{tool.description[lang]}</p>
              <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-2">
                {tool.tags.map((tag) => (
                  <Tag key={tag}>{tag}</Tag>
                ))}
                <span className="ml-auto font-mono text-xs text-accent">{dict.tools.open} →</span>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
    </>
  );
}
