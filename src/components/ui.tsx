import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn("flex items-center gap-2 font-mono text-xs tracking-wider text-accent uppercase", className)}>
      <span className="inline-block size-1.5 rounded-full bg-accent" aria-hidden />
      {children}
    </p>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  lead,
  as: Tag = "h2",
  className,
}: {
  eyebrow?: string;
  title: string;
  lead?: string;
  as?: "h1" | "h2";
  className?: string;
}) {
  return (
    <div className={cn("max-w-2xl space-y-4", className)}>
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <Tag
        className={cn(
          "font-semibold tracking-tight text-balance text-fg",
          Tag === "h1" ? "text-4xl sm:text-5xl md:text-6xl" : "text-3xl sm:text-4xl",
        )}
      >
        {title}
      </Tag>
      {lead && <p className="text-lg text-pretty text-fg-muted">{lead}</p>}
    </div>
  );
}

type ButtonProps = ComponentProps<typeof Link> & { variant?: "primary" | "ghost" };

export function ButtonLink({ variant = "primary", className, ...props }: ButtonProps) {
  return (
    <Link
      className={cn(
        "group inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition-all",
        variant === "primary"
          ? "bg-accent text-accent-fg hover:shadow-[0_0_32px_-4px_var(--accent)]"
          : "border border-border-strong text-fg hover:border-fg-muted hover:bg-surface",
        className,
      )}
      {...props}
    />
  );
}

export function Tag({ children }: { children: ReactNode }) {
  return (
    <span className="rounded-full border border-border bg-surface px-2.5 py-0.5 font-mono text-[11px] text-fg-muted">
      {children}
    </span>
  );
}

export function PageHeader(props: { eyebrow?: string; title: string; lead?: string }) {
  return (
    <div className="relative overflow-hidden border-b border-border">
      <div className="bg-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
      <div className="container-page relative pt-16 pb-14 sm:pt-24 sm:pb-20">
        <SectionHeading as="h1" {...props} />
      </div>
    </div>
  );
}
