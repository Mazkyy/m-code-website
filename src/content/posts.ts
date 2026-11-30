import type { Locale } from "@/i18n/config";

export type Post = {
  slug: string;
  date: string; // ISO
  minutes: number;
  tags: string[];
  title: Record<Locale, string>;
  excerpt: Record<Locale, string>;
};

export const posts: Post[] = [
  {
    slug: "uusi-m-code",
    date: "2026-11-29",
    minutes: 3,
    tags: ["Next.js", "Devlog"],
    title: {
      fi: "WordPressistä Next.js:ään: M-Code v2",
      en: "From WordPress to Next.js: M-Code v2",
    },
    excerpt: {
      fi: "Miksi rakensin sivuston uudelleen alusta ja mitä siihen valitsin.",
      en: "Why I rebuilt the site from scratch and what I chose for it.",
    },
  },
];

export const sortedPosts = () =>
  [...posts].sort((a, b) => b.date.localeCompare(a.date));

export const getPost = (slug: string) => posts.find((p) => p.slug === slug);
