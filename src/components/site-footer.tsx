import Image from "next/image";
import Link from "next/link";
import { DiscordIcon, GithubIcon } from "./icons";
import { cacheLife } from "next/cache";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/fi";
import { site } from "@/lib/site";
import { navItems } from "./nav-items";

export function SiteFooter({ lang, dict }: { lang: Locale; dict: Dictionary }) {
  return (
    <footer className="mt-24 border-t border-border">
      <div className="container-page grid gap-10 py-12 md:grid-cols-[1.5fr_1fr_1fr]">
        <div className="space-y-4">
          <Image src="/brand/m-code-logo.png" alt="M-Code" width={320} height={62} className="h-6 w-auto" />
          <p className="max-w-xs text-sm text-fg-muted">{dict.footer.tagline}</p>
        </div>
        <nav aria-label="Footer">
          <ul className="space-y-2 text-sm">
            {navItems.map((item) => (
              <li key={item.key}>
                <Link href={`/${lang}${item.href}`} className="text-fg-muted transition-colors hover:text-fg">
                  {dict.nav[item.key]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <ul className="space-y-2 text-sm">
          <li>
            <a href={site.github} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-fg-muted hover:text-fg">
              <GithubIcon className="size-4" /> GitHub
            </a>
          </li>
          {site.discord && (
            <li>
              <a href={site.discord} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-fg-muted hover:text-fg">
                <DiscordIcon className="size-4" /> Discord
              </a>
            </li>
          )}
        </ul>
      </div>
      <div className="border-t border-border">
        <div className="container-page flex flex-col gap-2 py-6 text-xs text-fg-subtle sm:flex-row sm:justify-between">
          <p>
            © <CopyrightYear /> {site.name} · {site.author}. {dict.footer.rights}
          </p>
          <p className="font-mono">{dict.footer.built}</p>
        </div>
      </div>
    </footer>
  );
}

async function CopyrightYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}
