import type { Locale } from "@/i18n/config";

export type ProjectStatus = "live" | "wip" | "archived";

export type ProjectImage = {
  src: string;
  width: number;
  height: number;
  alt: Record<Locale, string>;
};

export type Project = {
  slug: string;
  status: ProjectStatus;
  featured: boolean;
  year?: string;
  tech: string[];
  /** Internal path (without locale) or absolute URL */
  href?: string;
  /** Accent hue used for the generated card artwork (when there is no cover image) */
  hue: number;
  /** Screenshots; the first one is used as the card cover */
  images?: ProjectImage[];
  title: Record<Locale, string>;
  summary: Record<Locale, string>;
  role: Record<Locale, string>;
};

export const projects: Project[] = [
  {
    slug: "m-dash",
    status: "live",
    featured: true,
    tech: ["Vite", "React", "TypeScript", "Mantine", "Better Auth", "MySQL"],
    hue: 300,
    images: [
      {
        src: "/projects/m-dash/palvelin.png",
        width: 1833,
        height: 908,
        alt: {
          fi: "M-Dashin palvelinnäkymä: pelaajamäärä, huippu, resurssit ja pelaajamäärän kuvaaja",
          en: "M-Dash server view: player count, peak, resources and a player count chart",
        },
      },
      {
        src: "/projects/m-dash/talous.png",
        width: 1586,
        height: 934,
        alt: {
          fi: "M-Dashin talousnäkymä: rahaa liikkeellä, Gini-kerroin, rahan jakautuminen ja rahavirrat",
          en: "M-Dash economy view: money in circulation, Gini coefficient, money distribution and cash flows",
        },
      },
      {
        src: "/projects/m-dash/lokit.png",
        width: 1376,
        height: 881,
        alt: {
          fi: "M-Dashin lokinäkymä: haku, suodattimet ja live-tila, tapahtumat kuten väärinkäytösilmoitukset ja pankkitapahtumat",
          en: "M-Dash log view: search, filters and live mode, with events such as abuse alerts and bank transactions",
        },
      },
      {
        src: "/projects/m-dash/kayttajat.png",
        width: 1671,
        height: 930,
        alt: {
          fi: "M-Dashin käyttäjähallinta: Discord-kirjautuneet käyttäjät, ryhmät ja estot",
          en: "M-Dash user management: Discord-authenticated users, groups and bans",
        },
      },
    ],
    title: { fi: "M-Dash", en: "M-Dash" },
    summary: {
      fi: "Hallintapaneeli pelipalvelimille: ekonomian seuranta, kattava lokitus ja väärinkäytösten valvonta. Kirjautuminen Discordilla.",
      en: "An admin dashboard for game servers: economy tracking, comprehensive logging and abuse monitoring. Sign-in with Discord.",
    },
    role: { fi: "Suunnittelu & full-stack-toteutus", en: "Design & full-stack development" },
  },
  {
    slug: "jahtiluola",
    status: "live",
    featured: true,
    tech: ["Vite", "React", "Tailwind CSS"],
    href: "https://jahtiluola.win/",
    hue: 140,
    title: { fi: "Jahtiluola — DayZ-yhteisön sivusto", en: "Jahtiluola — DayZ community website" },
    summary: {
      fi: "Verkkosivut DayZ-pelipalvelimelle: säännöt pelaajille, sivustokartat, SEO-optimointi ja mobiiliin skaalautuva toteutus.",
      en: "Website for a DayZ game server: rules for players, sitemaps, SEO optimisation and a mobile-ready build.",
    },
    role: { fi: "Suunnittelu & toteutus", en: "Design & development" },
  },
  {
    slug: "rengaslaskuri",
    status: "live",
    featured: true,
    tech: ["React", "TypeScript", "Tailwind CSS"],
    href: "/tools/rengaslaskuri",
    hue: 82,
    title: { fi: "Rengaslaskuri", en: "Tyre calculator" },
    summary: {
      fi: "Työkalu rengaskokojen vertailuun: halkaisija, vierintäkehä ja nopeusmittarin poikkeama yhdellä silmäyksellä.",
      en: "A tool for comparing tyre sizes: diameter, rolling circumference and speedometer deviation at a glance.",
    },
    role: { fi: "Suunnittelu & toteutus", en: "Design & development" },
  },
  {
    slug: "palvelin-x",
    status: "live",
    featured: false,
    tech: ["FiveM", "Lua", "JavaScript", "TypeScript", "MySQL", "Node.js"],
    href: "https://palvelinx.fi",
    hue: 200,
    title: { fi: "Palvelin X — FiveM-palvelin", en: "Palvelin X — FiveM server" },
    summary: {
      fi: "Räätälöity moninpelipalvelin omilla järjestelmillä ja integraatioilla.",
      en: "A customised multiplayer server with bespoke systems and integrations.",
    },
    role: { fi: "Palvelinkehitys & ylläpito", en: "Server development & operations" },
  },
  {
    slug: "showcase-sites",
    status: "live",
    featured: false,
    tech: ["React", "Tailwind CSS", "Mantine"],
    href: "https://palvelinx.fi",
    hue: 320,
    title: { fi: "React-esittelysivustot", en: "React showcase websites" },
    summary: {
      fi: "Modernit esittelysivustot projekteille, palveluille ja yhteisöille, kuten palvelinx.fi.",
      en: "Modern showcase sites for projects, services and communities, such as palvelinx.fi.",
    },
    role: { fi: "Suunnittelu & toteutus", en: "Design & development" },
  },
  {
    slug: "m-code-site",
    status: "wip",
    featured: false,
    year: "2026",
    tech: ["Next.js", "React", "TypeScript", "Tailwind CSS", "MDX"],
    href: "/",
    hue: 30,
    title: { fi: "M-Code.fi v2", en: "M-Code.fi v2" },
    summary: {
      fi: "Tämä sivusto: kaksikielinen Next.js-sivusto komentopaletilla, terminaalilla ja MDX-sisällöllä.",
      en: "This site: a bilingual Next.js site with a command palette, a terminal and MDX content.",
    },
    role: { fi: "Kaikki", en: "Everything" },
  },
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
