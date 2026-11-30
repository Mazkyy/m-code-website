import { ImageResponse } from "next/og";
import { hasLocale } from "@/i18n/config";
import { fi } from "@/i18n/dictionaries/fi";
import { en } from "@/i18n/dictionaries/en";

export const alt = "M-Code";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OgImage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const dict = hasLocale(lang) && lang === "en" ? en : fi;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 80,
          background: "#07080b",
          backgroundImage:
            "radial-gradient(circle at 85% 0%, rgba(198,255,61,0.25), transparent 45%), linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)",
          backgroundSize: "100% 100%, 56px 56px, 56px 56px",
          color: "#eef0f5",
        }}
      >
        <div style={{ display: "flex", fontSize: 44, fontWeight: 800, fontStyle: "italic", letterSpacing: -1 }}>
          M-CODE<span style={{ color: "#c6ff3d" }}>.</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ fontSize: 68, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2, maxWidth: 950 }}>
            {`${dict.hero.title1} ${dict.hero.title2} ${dict.hero.titleAccent}`}
          </div>
          <div style={{ fontSize: 28, color: "#9aa1b2" }}>React · TypeScript · Next.js</div>
        </div>
      </div>
    ),
    size,
  );
}
