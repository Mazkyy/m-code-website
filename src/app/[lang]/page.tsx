import { notFound } from "next/navigation";
import { ArrowRight, Boxes, Code2, Network, Workflow } from "lucide-react";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { projects } from "@/content/projects";
import { stack } from "@/lib/site";
import { Terminal } from "@/components/terminal";
import { Reveal } from "@/components/reveal";
import { ButtonLink, Eyebrow, SectionHeading } from "@/components/ui";
import { ProjectCard } from "@/components/project-card";
import { CtaSection } from "@/components/cta-section";

const focusIcons = [Code2, Boxes, Workflow, Network];

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = await getDictionary(lang);

  const featured = projects.filter((p) => p.featured);
  const stats = [
    { value: "7+", label: dict.stats.years },
    { value: "2+", label: dict.stats.web },
    { value: String(projects.filter((p) => p.status === "live").length), label: dict.stats.projects },
  ];
  const groups = ["frontend", "backend", "infra"] as const;

  return (
    <>
      {/* ───────── Hero ───────── */}
      <section className="relative -mt-16 overflow-hidden pt-16">
        <div className="bg-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_80%_60%_at_50%_0%,black,transparent)]" />
        <div className="pointer-events-none absolute -top-40 right-[-10%] size-[36rem] rounded-full bg-accent/10 blur-[120px]" />
        <div className="container-page relative grid items-center gap-12 py-20 sm:py-28 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
          <div className="animate-fade-up space-y-7">
            <Eyebrow>{dict.hero.eyebrow}</Eyebrow>
            <h1 className="text-4xl leading-[1.05] font-semibold tracking-tight text-balance sm:text-6xl">
              <span className="text-fg">{dict.hero.title1}</span>{" "}
              <span className="text-gradient">{dict.hero.title2}</span>{" "}
              <span className="text-accent">{dict.hero.titleAccent}</span>
            </h1>
            <p className="max-w-xl text-lg text-pretty text-fg-muted">{dict.hero.lead}</p>
            <div className="flex flex-wrap gap-3">
              <ButtonLink href={`/${lang}/projects`}>
                {dict.hero.ctaProjects}
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </ButtonLink>
              <ButtonLink href={`/${lang}/contact`} variant="ghost">
                {dict.hero.ctaContact}
              </ButtonLink>
            </div>
            <dl className="flex flex-wrap gap-x-10 gap-y-4 pt-4">
              {stats.map((s) => (
                <div key={s.label}>
                  <dt className="sr-only">{s.label}</dt>
                  <dd className="font-mono text-3xl font-semibold text-fg">{s.value}</dd>
                  <dd className="text-sm text-fg-subtle">{s.label}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="animate-fade-up [animation-delay:150ms]">
            <Terminal
              lang={lang}
              labels={dict.terminal}
              hint={dict.hero.terminalHint}
              stack={stack.map((s) => s.name)}
              projects={projects.map((p) => ({ slug: p.slug, title: p.title[lang] }))}
            />
          </div>
        </div>
      </section>

      {/* ───────── Tech marquee ───────── */}
      <section aria-label={dict.stack.title} className="border-y border-border bg-bg-elevated py-5">
        <div className="overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
          <ul className="flex w-max animate-marquee gap-10 pr-10 font-mono text-sm text-fg-subtle hover:[animation-play-state:paused]">
            {[...stack, ...stack].map((s, i) => (
              <li key={i} aria-hidden={i >= stack.length} className="flex items-center gap-10 whitespace-nowrap">
                {s.name}
                <span className="text-accent/60">✦</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ───────── Mission ───────── */}
      <section className="container-page mt-28">
        <Reveal className="grid items-start gap-8 lg:grid-cols-[12rem_1fr]">
          <Eyebrow className="pt-3">{dict.mission.eyebrow}</Eyebrow>
          <div className="space-y-6">
            <p className="text-3xl leading-tight font-semibold tracking-tight text-balance sm:text-5xl">
              <span className="text-fg">“{dict.mission.statement}</span>{" "}
              <span className="text-accent">{dict.mission.statementAccent}”</span>
            </p>
            <p className="max-w-2xl text-lg text-pretty text-fg-muted">{dict.mission.text}</p>
          </div>
        </Reveal>
      </section>

      {/* ───────── Focus ───────── */}
      <section className="container-page mt-28">
        <Reveal>
          <SectionHeading eyebrow={dict.focus.eyebrow} title={dict.focus.title} lead={dict.focus.lead} />
        </Reveal>
        <div className="mt-12 grid gap-4 sm:grid-cols-2">
          {dict.focus.items.map((item, i) => {
            const Icon = focusIcons[i];
            return (
              <Reveal key={item.title} delay={i * 0.06}>
                <div className="group h-full rounded-2xl border border-border bg-surface p-7 transition-colors hover:border-border-strong">
                  <div className="mb-5 grid size-11 place-items-center rounded-xl border border-border bg-bg-elevated text-accent transition-colors group-hover:bg-accent group-hover:text-accent-fg">
                    <Icon className="size-5" />
                  </div>
                  <h3 className="text-lg font-semibold text-fg">{item.title}</h3>
                  <p className="mt-2 text-fg-muted">{item.text}</p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* ───────── Featured projects ───────── */}
      <section className="container-page mt-28">
        <Reveal className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading eyebrow={dict.projects.eyebrow} title={dict.projects.featured} />
          <ButtonLink href={`/${lang}/projects`} variant="ghost">
            {dict.projects.all}
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </ButtonLink>
        </Reveal>
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {featured.map((p, i) => (
            <Reveal key={p.slug} delay={i * 0.08}>
              <ProjectCard project={p} lang={lang} labels={dict.projects} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* ───────── Process ───────── */}
      <section className="container-page mt-28">
        <Reveal>
          <SectionHeading eyebrow={dict.process.eyebrow} title={dict.process.title} />
        </Reveal>
        <ol className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
          {dict.process.steps.map((step, i) => (
            <li key={step.title} className="bg-bg-elevated p-7">
              <Reveal delay={i * 0.08}>
                <span className="font-mono text-sm text-accent">0{i + 1}</span>
                <h3 className="mt-6 text-xl font-semibold text-fg">{step.title}</h3>
                <p className="mt-2 text-sm text-fg-muted">{step.text}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </section>

      {/* ───────── Stack ───────── */}
      <section className="container-page mt-28">
        <Reveal>
          <SectionHeading eyebrow={dict.stack.eyebrow} title={dict.stack.title} />
        </Reveal>
        <div className="mt-12 grid gap-8 md:grid-cols-3">
          {groups.map((g, i) => (
            <Reveal key={g} delay={i * 0.08}>
              <h3 className="border-b border-border pb-3 font-mono text-xs tracking-wider text-fg-subtle uppercase">
                {dict.stack.groups[g]}
              </h3>
              <ul className="mt-4 flex flex-wrap gap-2">
                {stack
                  .filter((s) => s.group === g)
                  .map((s) => (
                    <li
                      key={s.name}
                      className="rounded-lg border border-border bg-surface px-3 py-1.5 text-sm text-fg transition-colors hover:border-accent/50"
                    >
                      {s.name}
                    </li>
                  ))}
              </ul>
            </Reveal>
          ))}
        </div>
      </section>

      <CtaSection lang={lang} cta={dict.cta} />
    </>
  );
}
