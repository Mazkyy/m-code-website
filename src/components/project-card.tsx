import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/fi";
import type { Project } from "@/content/projects";
import { cn } from "@/lib/cn";
import { Tag } from "./ui";
import { Tilt } from "./tilt";

export function ProjectArt({
  project,
  className,
  priority,
}: {
  project: Project;
  className?: string;
  priority?: boolean;
}) {
  const cover = project.images?.[0];
  if (cover) {
    return (
      <div aria-hidden className={cn("relative overflow-hidden bg-surface", className)}>
        <Image
          src={cover.src}
          alt=""
          fill
          priority={priority}
          sizes="(min-width: 72rem) 72rem, 100vw"
          quality={90}
          className="object-cover [object-position:left_top] transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-surface/80 via-transparent to-transparent" />
      </div>
    );
  }
  const h = project.hue;
  return (
    <div
      aria-hidden
      className={cn("relative overflow-hidden", className)}
      style={{
        background: `radial-gradient(120% 120% at 0% 0%, hsl(${h} 90% 55% / 0.35), transparent 55%),
          radial-gradient(90% 90% at 100% 100%, hsl(${h + 40} 90% 50% / 0.25), transparent 60%), var(--surface)`,
      }}
    >
      <div className="bg-grid absolute inset-0 opacity-60" />
      <span className="absolute right-5 bottom-3 font-mono text-6xl font-bold tracking-tighter text-white/[0.07] select-none">
        {project.slug.slice(0, 2).toUpperCase()}
      </span>
    </div>
  );
}

export function ProjectCard({
  project,
  lang,
  labels,
  large,
}: {
  project: Project;
  lang: Locale;
  labels: Dictionary["projects"];
  large?: boolean;
}) {
  return (
    <Tilt className="rounded-2xl">
      <Link
        href={`/${lang}/projects/${project.slug}`}
        className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface transition-[border-color,box-shadow] duration-300 hover:border-border-strong hover:shadow-[0_20px_60px_-20px_rgb(0_0_0/0.8)]"
      >
        <ProjectArt project={project} className={large ? "h-56" : "h-40"} />
        <div className="flex flex-1 flex-col gap-3 p-6">
          <div className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-1.5 font-mono text-[11px] text-fg-subtle uppercase">
              <span
                className={cn(
                  "size-1.5 rounded-full",
                  project.status === "live" ? "bg-accent" : project.status === "wip" ? "bg-warn" : "bg-fg-subtle",
                )}
              />
              {labels.status[project.status]}
            </span>
            <ArrowUpRight className="size-5 text-fg-subtle transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent" />
          </div>
          <h3 className="text-xl font-semibold tracking-tight text-fg">{project.title[lang]}</h3>
          <p className="text-sm text-pretty text-fg-muted">{project.summary[lang]}</p>
          <div className="mt-auto flex flex-wrap gap-1.5 pt-2">
            {project.tech.map((t) => (
              <Tag key={t}>{t}</Tag>
            ))}
          </div>
        </div>
      </Link>
    </Tilt>
  );
}
