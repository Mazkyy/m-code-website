export const site = {
  name: "M-Code",
  /** Real name — shown only in the footer copyright line. */
  author: "Matias Järvinen",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  github: "https://github.com/Mazkyy",
  /** Fill in your Discord invite / profile link — hidden everywhere while empty. */
  discord: process.env.NEXT_PUBLIC_DISCORD_URL ?? "",
  palvelinx: "https://palvelinx.fi",
} as const;

export const stack = [
  { name: "React", group: "frontend" },
  { name: "Next.js", group: "frontend" },
  { name: "TypeScript", group: "frontend" },
  { name: "Tailwind CSS", group: "frontend" },
  { name: "Mantine", group: "frontend" },
  { name: "JavaScript", group: "frontend" },
  { name: "HTML & CSS", group: "frontend" },
  { name: "Node.js", group: "backend" },
  { name: "MySQL", group: "backend" },
  { name: "Lua", group: "backend" },
  { name: "Better Auth", group: "backend" },
  { name: "Vite", group: "frontend" },
  { name: "FiveM", group: "infra" },
  { name: "Tailscale", group: "infra" },
  { name: "Cloudflare Tunnel", group: "infra" },
] as const;
