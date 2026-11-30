import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { Locale } from "@/i18n/config";
import { Eyebrow } from "./ui";

export function ToolHeader({
  lang,
  back,
  eyebrow,
  title,
  description,
}: {
  lang: Locale;
  back: string;
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <>
      <Link
        href={`/${lang}/tools`}
        className="inline-flex items-center gap-2 text-sm text-fg-muted transition-colors hover:text-fg"
      >
        <ArrowLeft className="size-4" /> {back}
      </Link>
      <div className="mt-10 mb-10 max-w-2xl space-y-4">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">{title}</h1>
        <p className="text-lg text-pretty text-fg-muted">{description}</p>
      </div>
    </>
  );
}
