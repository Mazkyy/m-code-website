import { ArrowRight } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/fi";
import { ButtonLink } from "./ui";
import { Reveal } from "./reveal";

export function CtaSection({ lang, cta }: { lang: Locale; cta: Dictionary["cta"] }) {
  return (
    <section className="container-page mt-28">
      <Reveal>
        <div className="relative overflow-hidden rounded-3xl border border-border bg-surface px-6 py-16 text-center sm:px-12">
          <div className="bg-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]" />
          <div className="pointer-events-none absolute -top-32 left-1/2 size-80 -translate-x-1/2 rounded-full bg-accent/20 blur-3xl" />
          <div className="relative space-y-5">
            <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-5xl">{cta.title}</h2>
            <p className="text-lg text-fg-muted">{cta.text}</p>
            <ButtonLink href={`/${lang}/contact`} className="mt-2">
              {cta.button}
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </ButtonLink>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
