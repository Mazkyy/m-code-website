import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { hasLocale, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { getProject, projects } from "@/content/projects";
import { ButtonLink, Eyebrow, Tag } from "@/components/ui";
import { ProjectArt } from "@/components/project-card";
import { CtaSection } from "@/components/cta-section";
import { ProjectGallery } from "@/components/project-gallery";

export function generateStaticParams() {
  return locales.flatMap((lang) => projects.map((p) => ({ lang, slug: p.slug })));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/projects/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  const project = getProject(slug);
  if (!hasLocale(lang) || !project) return {};
  return {
    title: project.title[lang],
    description: project.summary[lang],
    alternates: {
      canonical: `/${lang}/projects/${slug}`,
      languages: { fi: `/fi/projects/${slug}`, en: `/en/projects/${slug}` },
    },
  };
}

export default async function ProjectPage({ params }: PageProps<"/[lang]/projects/[slug]">) {
  const { lang, slug } = await params;
  const project = getProject(slug);
  if (!hasLocale(lang) || !project) notFound();
  const dict = await getDictionary(lang);
  const { default: Content } = await import(`@/content/projects/${slug}/${lang}.mdx`);

  const href = project.href
    ? project.href.startsWith("http")
      ? project.href
      : `/${lang}${project.href === "/" ? "" : project.href}`
    : undefined;
  const external = href?.startsWith("http");

  return (
    <article>
      <header className="container-page pt-12 sm:pt-16">
        <Link
          href={`/${lang}/projects`}
          className="inline-flex items-center gap-2 text-sm text-fg-muted transition-colors hover:text-fg"
        >
          <ArrowLeft className="size-4" /> {dict.projects.back}
        </Link>
        <div className="mt-10 max-w-3xl space-y-5">
          <Eyebrow>{dict.projects.status[project.status]}</Eyebrow>
          <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-6xl">{project.title[lang]}</h1>
          <p className="text-xl text-pretty text-fg-muted">{project.summary[lang]}</p>
          {href && (
            <ButtonLink
              href={href}
              {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className="mt-2"
            >
              {dict.projects.visit}
              <ArrowUpRight className="size-4" />
            </ButtonLink>
          )}
        </div>
        <div className="mt-12">
          {project.images?.length ? (
            <section aria-label={dict.projects.gallery}>
              <ProjectGallery images={project.images} lang={lang} closeLabel={dict.projects.close} />
            </section>
          ) : (
            <ProjectArt project={project} className="h-56 rounded-3xl border border-border sm:h-80" />
          )}
        </div>
      </header>

      <div className="container-page mt-14 grid gap-12 lg:grid-cols-[16rem_1fr]">
        <aside>
          <dl className="space-y-6 text-sm lg:sticky lg:top-24">
            <div>
              <dt className="font-mono text-xs tracking-wider text-fg-subtle uppercase">{dict.projects.role}</dt>
              <dd className="mt-1.5 text-fg">{project.role[lang]}</dd>
            </div>
            {project.year && (
              <div>
                <dt className="font-mono text-xs tracking-wider text-fg-subtle uppercase">{dict.projects.year}</dt>
                <dd className="mt-1.5 text-fg">{project.year}</dd>
              </div>
            )}
            <div>
              <dt className="font-mono text-xs tracking-wider text-fg-subtle uppercase">{dict.projects.tech}</dt>
              <dd className="mt-2 flex flex-wrap gap-1.5">
                {project.tech.map((t) => (
                  <Tag key={t}>{t}</Tag>
                ))}
              </dd>
            </div>
          </dl>
        </aside>
        <div className="prose-mcode max-w-2xl">
          <Content />
        </div>
      </div>

      <CtaSection lang={lang} cta={dict.cta} />
    </article>
  );
}
