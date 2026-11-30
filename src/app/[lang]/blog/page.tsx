import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { sortedPosts } from "@/content/posts";
import { PageHeader, Tag } from "@/components/ui";
import { Reveal } from "@/components/reveal";
import { formatDate } from "@/lib/format";

export async function generateMetadata({ params }: PageProps<"/[lang]/blog">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const dict = await getDictionary(lang);
  return {
    title: dict.blog.title,
    description: dict.blog.lead,
    alternates: { canonical: `/${lang}/blog`, languages: { fi: "/fi/blog", en: "/en/blog" } },
  };
}

export default async function BlogPage({ params }: PageProps<"/[lang]/blog">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = await getDictionary(lang);
  const posts = sortedPosts();

  return (
    <>
      <PageHeader eyebrow={dict.blog.eyebrow} title={dict.blog.title} lead={dict.blog.lead} />
      <div className="container-page mt-6">
        {posts.length === 0 && <p className="py-12 text-fg-muted">{dict.blog.empty}</p>}
        <ul className="divide-y divide-border">
          {posts.map((post, i) => (
            <li key={post.slug}>
              <Reveal delay={i * 0.05}>
                <Link
                  href={`/${lang}/blog/${post.slug}`}
                  className="group grid gap-3 py-10 sm:grid-cols-[10rem_1fr_auto] sm:items-baseline sm:gap-8"
                >
                  <time dateTime={post.date} className="font-mono text-sm text-fg-subtle">
                    {formatDate(post.date, lang)}
                  </time>
                  <div className="space-y-2">
                    <h2 className="text-2xl font-semibold tracking-tight text-fg transition-colors group-hover:text-accent">
                      {post.title[lang]}
                    </h2>
                    <p className="text-fg-muted">{post.excerpt[lang]}</p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {post.tags.map((t) => (
                        <Tag key={t}>{t}</Tag>
                      ))}
                    </div>
                  </div>
                  <span className="hidden items-center gap-1 text-sm text-fg-muted group-hover:text-fg sm:flex">
                    {dict.blog.read}
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
