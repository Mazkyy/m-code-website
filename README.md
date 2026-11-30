# M-Code — verkkosivusto v2

Kaksikielinen (fi/en) portfoliosivusto M-Code-harrastekoodausbrändille.

**Teknologiat:** Next.js 16 (App Router, Cache Components) · React 19 · TypeScript · Tailwind CSS v4 · MDX · Motion · cmdk

## Kehitys

```bash
npm install
npm run dev      # http://localhost:3000 → ohjaa /fi tai /en selaimen kielen mukaan
npm run build    # tuotantobuild
npm run lint
```

Kopioi `.env.example` → `.env.local` ja täytä tarvittaessa:

| Muuttuja | Käyttö |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Julkinen osoite (canonical, sitemap, OG) |
| `NEXT_PUBLIC_DISCORD_URL` | Discord-linkki (piilossa, jos tyhjä) |
| `CONTACT_WEBHOOK_URL` | Yhteydenottolomakkeen viestit esim. Discord-webhookiin. Ilman tätä viestit tulostuvat palvelimen konsoliin. |

## Rakenne

```
src/
├─ app/[lang]/            # kaikki sivut kieliprefiksin alla (/fi, /en)
│  ├─ page.tsx            # etusivu (terminaali-hero, osaaminen, projektit…)
│  ├─ projects/[slug]/    # case-sivut (MDX)
│  ├─ blog/[slug]/        # blogikirjoitukset (MDX)
│  ├─ tools/rengaslaskuri # rengaslaskuri
│  ├─ uses/  contact/
│  └─ opengraph-image.tsx # automaattinen OG-kuva
├─ content/
│  ├─ projects.ts         # projektien metatiedot (fi + en)
│  ├─ projects/<slug>/{fi,en}.mdx
│  ├─ posts.ts            # blogin metatiedot
│  └─ blog/<slug>/{fi,en}.mdx
├─ i18n/dictionaries/     # käyttöliittymän tekstit (fi.ts on tyyppien lähde)
├─ components/            # header, footer, komentopaletti, terminaali…
├─ lib/                   # site-asetukset, apufunktiot, rengaslaskennat
└─ proxy.ts               # kieliohjaus (/ → /fi tai /en)
```

### Uuden projektin lisääminen

1. Lisää merkintä tiedostoon `src/content/projects.ts`.
2. Luo `src/content/projects/<slug>/fi.mdx` ja `en.mdx`.

### Uuden blogikirjoituksen lisääminen

1. Lisää merkintä tiedostoon `src/content/posts.ts`.
2. Luo `src/content/blog/<slug>/fi.mdx` ja `en.mdx`.

## Pikanäppäimet

- **Ctrl/⌘ + K**: komentopaletti (navigointi, kielen vaihto, linkit)
- Etusivun terminaali: `help`, `about`, `stack`, `ls`, `cd <projekti>`, `projects`, `lang`, `clear`…
