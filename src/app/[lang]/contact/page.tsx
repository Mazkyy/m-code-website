import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { site } from "@/lib/site";
import { PageHeader } from "@/components/ui";
import { ContactForm } from "@/components/contact-form";
import { DiscordIcon, GithubIcon } from "@/components/icons";

export async function generateMetadata({ params }: PageProps<"/[lang]/contact">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const dict = await getDictionary(lang);
  return {
    title: dict.contact.eyebrow,
    description: dict.contact.lead,
    alternates: { canonical: `/${lang}/contact`, languages: { fi: "/fi/contact", en: "/en/contact" } },
  };
}

export default async function ContactPage({ params }: PageProps<"/[lang]/contact">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = await getDictionary(lang);

  const links = [
    { href: site.github, label: "GitHub", sub: "@Mazkyy", Icon: GithubIcon },
    ...(site.discord ? [{ href: site.discord, label: "Discord", sub: "M-Code", Icon: DiscordIcon }] : []),
  ];

  return (
    <>
      <PageHeader eyebrow={dict.contact.eyebrow} title={dict.contact.title} lead={dict.contact.lead} />
      <div className="container-page mt-14 grid gap-10 lg:grid-cols-[1.5fr_1fr]">
        <ContactForm t={dict.contact} />
        <aside className="space-y-4">
          <h2 className="font-mono text-xs tracking-wider text-fg-subtle uppercase">{dict.contact.elsewhere}</h2>
          <ul className="space-y-3">
            {links.map(({ href, label, sub, Icon }) => (
              <li key={label}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-4 rounded-2xl border border-border bg-surface p-5 transition-colors hover:border-border-strong"
                >
                  <Icon className="size-6 text-fg" />
                  <span className="flex-1">
                    <span className="block font-medium text-fg">{label}</span>
                    <span className="block font-mono text-xs text-fg-subtle">{sub}</span>
                  </span>
                  <ArrowUpRight className="size-5 text-fg-subtle transition-colors group-hover:text-accent" />
                </a>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </>
  );
}
