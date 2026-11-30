"use client";

import { Command } from "cmdk";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  FolderGit2,
  Home,
  Languages,
  Mail,
  Wrench,
  Laptop,
} from "lucide-react";
import { switchLocalePath, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/fi";
import { DiscordIcon, GithubIcon } from "./icons";
import { ToolIcon } from "./tool-icon";
import type { ToolIcon as ToolIconKey } from "@/content/tools";
import { OPEN_PALETTE_EVENT } from "./command-palette-events";
import { setLocaleCookie } from "./lang-switcher";

type Props = {
  lang: Locale;
  nav: Dictionary["nav"];
  labels: Dictionary["palette"];
  projects: { slug: string; title: string }[];
  tools: { href: string; title: string; icon: ToolIconKey; keywords: string[] }[];
  github: string;
  discord: string;
};

const itemClass =
  "flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-fg-muted data-[selected=true]:bg-surface-2 data-[selected=true]:text-fg";
const groupClass =
  "[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:pt-3 [&_[cmdk-group-heading]]:pb-1.5 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-fg-subtle";

export function CommandPalette({ lang, nav, labels, projects, tools, github, discord }: Props) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_PALETTE_EVENT, onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(OPEN_PALETTE_EVENT, onOpen);
    };
  }, []);

  const run = useCallback((fn: () => void) => {
    setOpen(false);
    fn();
  }, []);

  const go = (path: string) => run(() => router.push(`/${lang}${path}`));
  const external = (url: string) => run(() => window.open(url, "_blank", "noopener,noreferrer"));
  const other: Locale = lang === "fi" ? "en" : "fi";

  return (
    <Command.Dialog
      open={open}
      onOpenChange={setOpen}
      label="Command palette"
      overlayClassName="fixed inset-0 z-[90] bg-black/60 backdrop-blur-sm"
      contentClassName="fixed left-1/2 top-[15vh] z-[100] w-[min(36rem,calc(100vw-2rem))] -translate-x-1/2 overflow-hidden rounded-2xl border border-border-strong bg-bg-elevated shadow-2xl shadow-black/60"
    >
      <div className="flex items-center gap-2 border-b border-border px-4">
        <span className="font-mono text-accent">›</span>
        <Command.Input
          placeholder={labels.placeholder}
          className="h-14 w-full bg-transparent text-base text-fg outline-none placeholder:text-fg-subtle"
        />
      </div>
      <Command.List className="max-h-[min(60vh,26rem)] overflow-y-auto p-2">
        <Command.Empty className="px-3 py-8 text-center text-sm text-fg-subtle">{labels.empty}</Command.Empty>

        <Command.Group heading={labels.pages} className={groupClass}>
          <Command.Item className={itemClass} onSelect={() => go("")}>
            <Home className="size-4" /> {nav.home}
          </Command.Item>
          <Command.Item className={itemClass} onSelect={() => go("/projects")}>
            <FolderGit2 className="size-4" /> {nav.projects}
          </Command.Item>
          <Command.Item className={itemClass} onSelect={() => go("/tools")}>
            <Wrench className="size-4" /> {nav.tools}
          </Command.Item>
          <Command.Item className={itemClass} onSelect={() => go("/blog")}>
            <BookOpen className="size-4" /> {nav.blog}
          </Command.Item>
          <Command.Item className={itemClass} onSelect={() => go("/uses")}>
            <Laptop className="size-4" /> {nav.uses}
          </Command.Item>
          <Command.Item className={itemClass} onSelect={() => go("/contact")}>
            <Mail className="size-4" /> {nav.contact}
          </Command.Item>
        </Command.Group>

        <Command.Group heading={nav.tools} className={groupClass}>
          {tools.map((tool) => (
            <Command.Item key={tool.href} className={itemClass} keywords={tool.keywords} onSelect={() => go(tool.href)}>
              <ToolIcon icon={tool.icon} className="size-4" /> {tool.title}
            </Command.Item>
          ))}
        </Command.Group>

        <Command.Group heading={labels.projects} className={groupClass}>
          {projects.map((p) => (
            <Command.Item key={p.slug} className={itemClass} onSelect={() => go(`/projects/${p.slug}`)}>
              <ArrowRight className="size-4" /> {p.title}
            </Command.Item>
          ))}
        </Command.Group>

        <Command.Group heading={labels.actions} className={groupClass}>
          <Command.Item
            className={itemClass}
            keywords={["language", "kieli", "lang"]}
            onSelect={() =>
              run(() => {
                setLocaleCookie(other);
                router.push(switchLocalePath(pathname, other));
              })
            }
          >
            <Languages className="size-4" /> {labels.switchLang}
          </Command.Item>
        </Command.Group>

        <Command.Group heading={labels.links} className={groupClass}>
          <Command.Item className={itemClass} onSelect={() => external(github)}>
            <GithubIcon className="size-4" /> GitHub
          </Command.Item>
          {discord && (
            <Command.Item className={itemClass} onSelect={() => external(discord)}>
              <DiscordIcon className="size-4" /> Discord
            </Command.Item>
          )}
        </Command.Group>
      </Command.List>
    </Command.Dialog>
  );
}
