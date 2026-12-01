import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { notFound } from "next/navigation";
import "../globals.css";
import { hasLocale, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { site } from "@/lib/site";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { CommandPalette } from "@/components/command-palette";
import { TerrainBackground } from "@/components/terrain-background";
import { projects } from "@/content/projects";
import { tools } from "@/content/tools";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export async function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export const viewport: Viewport = {
  themeColor: "#07080b",
  colorScheme: "dark",
};

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const dict = await getDictionary(lang);
  return {
    metadataBase: new URL(site.url),
    title: { default: dict.meta.title, template: `%s · ${site.name}` },
    description: dict.meta.description,
    authors: [{ name: site.name, url: site.github }],
    alternates: {
      canonical: `/${lang}`,
      languages: { fi: "/fi", en: "/en" },
    },
    openGraph: {
      type: "website",
      siteName: site.name,
      locale: lang === "fi" ? "fi_FI" : "en_US",
      title: dict.meta.title,
      description: dict.meta.description,
    },
  };
}

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = await getDictionary(lang);

  const paletteProjects = projects.map((p) => ({ slug: p.slug, title: p.title[lang] }));
  const paletteTools = tools.map((t) => ({ href: t.href, title: t.title[lang], icon: t.icon, keywords: t.keywords }));

  return (
    <html lang={lang} className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col font-sans">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-md focus:bg-accent focus:px-3 focus:py-2 focus:text-accent-fg"
        >
          {dict.nav.skip}
        </a>
        <TerrainBackground />
        <SiteHeader lang={lang} nav={dict.nav} />
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFooter lang={lang} dict={dict} />
        <CommandPalette
          lang={lang}
          nav={dict.nav}
          labels={dict.palette}
          projects={paletteProjects}
          tools={paletteTools}
          github={site.github}
          discord={site.discord}
        />
      </body>
    </html>
  );
}
