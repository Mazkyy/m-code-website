"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { locales, switchLocalePath, type Locale } from "@/i18n/config";
import { cn } from "@/lib/cn";

export function setLocaleCookie(locale: Locale) {
  document.cookie = `NEXT_LOCALE=${locale}; path=/; max-age=31536000; samesite=lax`;
}

export function LangSwitcher({ lang }: { lang: Locale }) {
  const pathname = usePathname();
  return (
    <div className="flex rounded-full border border-border bg-surface p-0.5 font-mono text-xs">
      {locales.map((l) => (
        <Link
          key={l}
          href={switchLocalePath(pathname, l)}
          onClick={() => setLocaleCookie(l)}
          hrefLang={l}
          aria-current={l === lang ? "true" : undefined}
          className={cn(
            "rounded-full px-2.5 py-1 uppercase transition-colors",
            l === lang ? "bg-fg text-bg" : "text-fg-muted hover:text-fg",
          )}
        >
          {l}
        </Link>
      ))}
    </div>
  );
}
