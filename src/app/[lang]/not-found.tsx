"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { fi } from "@/i18n/dictionaries/fi";
import { en } from "@/i18n/dictionaries/en";

export default function NotFound() {
  const params = useParams<{ lang?: string }>();
  const lang = params?.lang === "en" ? "en" : "fi";
  const t = (lang === "en" ? en : fi).notFound;

  return (
    <div className="container-page flex min-h-[60vh] flex-col items-center justify-center gap-6 py-24 text-center">
      <p className="font-mono text-8xl font-bold tracking-tighter text-accent sm:text-9xl">404</p>
      <h1 className="text-3xl font-semibold tracking-tight">{t.title}</h1>
      <p className="max-w-md text-fg-muted">{t.text}</p>
      <Link
        href={`/${lang}`}
        className="rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-accent-fg"
      >
        {t.back}
      </Link>
    </div>
  );
}
