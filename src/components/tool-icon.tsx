import { Braces, Calculator, Zap } from "lucide-react";
import type { ToolIcon as ToolIconKey } from "@/content/tools";
import { DiscordIcon } from "./icons";

export function ToolIcon({ icon, className }: { icon: ToolIconKey; className?: string }) {
  switch (icon) {
    case "zap":
      return <Zap className={className} aria-hidden />;
    case "discord":
      return <DiscordIcon className={className} />;
    case "code":
      return <Braces className={className} aria-hidden />;
    case "calculator":
      return <Calculator className={className} aria-hidden />;
  }
}
