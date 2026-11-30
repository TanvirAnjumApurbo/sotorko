import bn from "@/messages/bn.json";
import en from "@/messages/en.json";

export const LANGS = ["bn", "en"] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = "bn";

export type Dict = typeof bn;
// en.json must have exactly the shape of bn.json; a missing or extra key fails the type check here.
const enDict: Dict = en;
const DICTS: Record<Lang, Dict> = { bn, en: enDict };

export function isLang(value: string | undefined): value is Lang {
  return value === "bn" || value === "en";
}

export function getDict(lang: Lang): Dict {
  return DICTS[lang];
}

export function otherLang(lang: Lang): Lang {
  return lang === "bn" ? "en" : "bn";
}

/** A link inside the site for one language: href("bn", "check/") -> "/bn/check/". Hashes and queries pass through. */
export function href(lang: Lang, path = ""): string {
  if (/^(https?:|mailto:|tel:)/.test(path)) return path;
  if (path.startsWith("#")) return `/${lang}/${path}`;
  const clean = path.replace(/^\/+/, "");
  return `/${lang}/${clean}`;
}

/** Fill {placeholders} in a dictionary string. */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => (key in values ? String(values[key]) : `{${key}}`));
}
