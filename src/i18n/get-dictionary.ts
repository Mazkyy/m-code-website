import "server-only";
import type { Locale } from "./config";
import type { Dictionary } from "./dictionaries/fi";

const dictionaries: Record<Locale, () => Promise<Dictionary>> = {
  fi: () => import("./dictionaries/fi").then((m) => m.fi),
  en: () => import("./dictionaries/en").then((m) => m.en),
};

export const getDictionary = (locale: Locale) => dictionaries[locale]();
export type { Dictionary };
