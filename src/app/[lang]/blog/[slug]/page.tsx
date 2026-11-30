import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { hasLocale, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { getPost, posts } from "@/content/posts";
import { Tag } from "@/components/ui";
import { formatDate } from "@/lib/format";
import { site } from "@/lib/site";

export function generateStaticParams() {
  return locales.flatMap((lang) => posts.map((p) => ({ lang, slug: p.slug })));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/blog/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  const post = getPost(slug);
  if (!hasLocale(lang) || !post) return {};
  return {
    title: post.title[lang],
    description: post.excerpt[lang],
    alternates: {
      canonical: `/${lang}/blog/${slug}`,
      languages: { fi: `/fi/blog/${slug}`, en: `/en/blog/${slug}` },
    },
    openGraph: { type: "article", publishedTime: post.date, authors: [site.name] },
  };
}

export default async function PostPage({ params }: PageProps<"/[lang]/blog/[slug]">) {
  const { lang, slug } = await params;
  const post = getPost(slug);
  if (!hasLocale(lang) || !post) notFound();
  const dict = await getDictionary(lang);
  const { default: Content } = await import(`@/content/blog/${slug}/${lang}.mdx`);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title[lang],
    datePublished: post.date,
    author: { "@type": "Organization", name: site.name, url: site.url },
    inLanguage: lang,
  };

  return (
    <article className="container-page max-w-3xl pt-12 sm:pt-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <Link
        href={`/${lang}/blog`}
        className="inline-flex items-center gap-2 text-sm text-fg-muted transition-colors hover:text-fg"
      >
        <ArrowLeft className="size-4" /> {dict.blog.back}
      </Link>
      <header className="mt-10 space-y-5 border-b border-border pb-10">
        <p className="font-mono text-sm text-fg-subtle">
          <time dateTime={post.date}>{formatDate(post.date, lang)}</time> · {post.minutes} {dict.blog.minutes}
        </p>
        <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">{post.title[lang]}</h1>
        <div className="flex flex-wrap gap-1.5">
          {post.tags.map((t) => (
            <Tag key={t}>{t}</Tag>
          ))}
        </div>
      </header>
      <div className="prose-mcode mt-10">
        <Content />
      </div>
    </article>
  );
}
