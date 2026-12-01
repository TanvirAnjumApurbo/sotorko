import type { Metadata } from "next";
import { getDict, href, type Lang } from "@/lib/i18n";

// The site's public address, for share images and page links: NEXT_PUBLIC_SITE_URL when the team sets it,
// else the production domain Vercel gives the build. No domain is assumed.
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "");

/** One page's metadata, including what a shared link to it shows (title, description, picture). `path` is
 *  what follows the language, "" or "business/". Every page sets all of it: Next replaces openGraph and
 *  twitter as whole blocks, so anything set once in the layout would show the home page's text everywhere. */
export function pageMetadata(lang: Lang, path: string, title: string, description: string): Metadata {
  const t = getDict(lang);
  const url = href(lang, path);
  const image = { url: "/og-image.png", width: 1200, height: 630, alt: t.meta.ogAlt };
  return {
    title: { absolute: title },
    description,
    // without a known address, name none: a localhost link would send share crawlers nowhere
    alternates: { canonical: SITE_URL ? url : undefined, languages: { bn: href("bn", path), en: href("en", path) } },
    openGraph: {
      type: "website",
      siteName: t.meta.siteName,
      locale: lang === "bn" ? "bn_BD" : "en_US",
      url: SITE_URL ? url : undefined,
      title,
      description,
      images: [image],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
