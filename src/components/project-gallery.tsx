"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { ProjectImage } from "@/content/projects";

/** Screenshots contain small UI text, so serve them at a higher quality than the default 75. */
const QUALITY = 90;

/**
 * Cover screenshot at its natural aspect ratio (never cropped), the remaining
 * screenshots as thumbnails, and a shared lightbox for viewing any of them large.
 */
export function ProjectGallery({
  images,
  lang,
  closeLabel,
}: {
  images: ProjectImage[];
  lang: Locale;
  closeLabel: string;
}) {
  const [index, setIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (index !== null && !d.open) d.showModal();
    if (index === null && d.open) d.close();
  }, [index]);

  const step = (dir: number) =>
    setIndex((i) => (i === null ? i : (i + dir + images.length) % images.length));

  const [cover, ...rest] = images;
  const current = index !== null ? images[index] : null;

  const frame =
    "group relative block w-full overflow-hidden rounded-2xl border border-border bg-surface transition-colors hover:border-border-strong";
  const zoomHint = (
    <span className="absolute top-3 right-3 grid size-9 place-items-center rounded-full border border-border-strong bg-bg/80 text-fg opacity-0 backdrop-blur transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
      <Maximize2 className="size-4" />
    </span>
  );

  return (
    <div className="space-y-4">
      <button type="button" onClick={() => setIndex(0)} className={frame} aria-label={cover.alt[lang]}>
        <Image
          src={cover.src}
          width={cover.width}
          height={cover.height}
          alt={cover.alt[lang]}
          quality={QUALITY}
          priority
          sizes="(min-width: 72rem) 68rem, 100vw"
          className="h-auto w-full"
        />
        {zoomHint}
      </button>

      {rest.length > 0 && (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {rest.map((img, i) => (
            <li key={img.src}>
              <button type="button" onClick={() => setIndex(i + 1)} className={frame} aria-label={img.alt[lang]}>
                <Image
                  src={img.src}
                  width={img.width}
                  height={img.height}
                  alt={img.alt[lang]}
                  quality={QUALITY}
                  sizes="(min-width: 72rem) 23rem, (min-width: 640px) 33vw, 50vw"
                  className="aspect-[16/10] h-auto w-full object-cover [object-position:left_top]"
                />
                {zoomHint}
              </button>
            </li>
          ))}
        </ul>
      )}

      <dialog
        ref={dialogRef}
        onClose={() => setIndex(null)}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1);
          if (e.key === "ArrowLeft") step(-1);
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) setIndex(null);
        }}
        className="m-auto max-h-none max-w-none bg-transparent p-4 backdrop:bg-black/90 backdrop:backdrop-blur-sm"
      >
        {current && (
          <figure className="flex flex-col items-center gap-3">
            <Image
              src={current.src}
              width={current.width}
              height={current.height}
              alt={current.alt[lang]}
              quality={QUALITY}
              sizes="96vw"
              className="h-auto max-h-[84vh] w-auto max-w-[96vw] rounded-xl border border-border-strong"
            />
            <figcaption className="max-w-3xl text-center text-sm text-fg-muted">{current.alt[lang]}</figcaption>
            <div className="flex items-center gap-2">
              {images.length > 1 && (
                <button type="button" onClick={() => step(-1)} aria-label="←" className="grid size-10 place-items-center rounded-full border border-border bg-surface text-fg hover:border-accent">
                  <ChevronLeft className="size-5" />
                </button>
              )}
              <span className="font-mono text-xs text-fg-subtle">
                {(index ?? 0) + 1} / {images.length}
              </span>
              {images.length > 1 && (
                <button type="button" onClick={() => step(1)} aria-label="→" className="grid size-10 place-items-center rounded-full border border-border bg-surface text-fg hover:border-accent">
                  <ChevronRight className="size-5" />
                </button>
              )}
              <button type="button" onClick={() => setIndex(null)} aria-label={closeLabel} className="ml-2 grid size-10 place-items-center rounded-full border border-border bg-surface text-fg hover:border-accent">
                <X className="size-5" />
              </button>
            </div>
          </figure>
        )}
      </dialog>
    </div>
  );
}
