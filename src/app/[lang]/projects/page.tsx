import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { projects } from "@/content/projects";
import { PageHeader } from "@/components/ui";
import { ProjectCard } from "@/components/project-card";
import { Reveal } from "@/components/reveal";
import { CtaSection } from "@/components/cta-section";

export async function generateMetadata({ params }: PageProps<"/[lang]/projects">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const dict = await getDictionary(lang);
  return {
    title: dict.projects.title,
    description: dict.projects.lead,
    alternates: { canonical: `/${lang}/projects`, languages: { fi: "/fi/projects", en: "/en/projects" } },
  };
}

export default async function ProjectsPage({ params }: PageProps<"/[lang]/projects">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = await getDictionary(lang);

  return (
    <>
      <PageHeader eyebrow={dict.projects.eyebrow} title={dict.projects.title} lead={dict.projects.lead} />
      <div className="container-page mt-14 grid gap-5 md:grid-cols-2">
        {projects.map((p, i) => (
          <Reveal key={p.slug} delay={(i % 2) * 0.08}>
            <ProjectCard project={p} lang={lang} labels={dict.projects} large />
          </Reveal>
        ))}
      </div>
      <CtaSection lang={lang} cta={dict.cta} />
    </>
  );
}
