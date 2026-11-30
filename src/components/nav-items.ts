import type { Dictionary } from "@/i18n/dictionaries/fi";

export type NavKey = "projects" | "tools" | "blog" | "uses" | "contact";

export const navItems: { key: NavKey; href: string }[] = [
  { key: "projects", href: "/projects" },
  { key: "tools", href: "/tools" },
  { key: "blog", href: "/blog" },
  { key: "uses", href: "/uses" },
  { key: "contact", href: "/contact" },
];

export type NavLabels = Dictionary["nav"];
