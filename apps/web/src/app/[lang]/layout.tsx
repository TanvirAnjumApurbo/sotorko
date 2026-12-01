import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import "../globals.css";
import { fontVariables } from "../fonts";
import { Reveals } from "@/components/motion/reveals";
import { Providers } from "@/components/providers";
import { SiteHeader } from "@/components/site-header";
import { getDict, isLang, LANGS, type Lang } from "@/lib/i18n";

export const dynamicParams = false;

// Absolute base for share images: NEXT_PUBLIC_SITE_URL when the team sets it, else the URL Vercel
// gives the production build, else localhost. No domain is assumed.
function siteUrl(): string {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL;
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return "http://localhost:3000";
}

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const t = getDict(lang);
  return {
    metadataBase: new URL(siteUrl()),
    title: t.meta.title,
    description: t.meta.description,
    applicationName: t.meta.siteName,
    icons: {
      icon: [
        { url: "/favicon.ico", sizes: "48x48" },
        { url: "/icon.svg", type: "image/svg+xml" },
      ],
      apple: "/apple-touch-icon.png",
    },
    manifest: "/site.webmanifest",
    openGraph: {
      type: "website",
      siteName: t.meta.siteName,
      title: t.meta.title,
      description: t.meta.description,
      locale: lang === "bn" ? "bn_BD" : "en_US",
      images: [{ url: "/og-image.png", width: 1200, height: 630, alt: t.meta.ogAlt }],
    },
    twitter: { card: "summary_large_image", title: t.meta.title, description: t.meta.description, images: ["/og-image.png"] },
    alternates: { languages: { bn: "/bn/", en: "/en/" } },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F7F7FA" },
    { media: "(prefers-color-scheme: dark)", color: "#0B1530" },
  ],
};

// Before the first paint: m-enter holds the hero's words for their entrance instead of flashing, and rv
// lets the motion layer hold what scrolls in until the reveal controller shows it. If the controller never
// runs (rv-ready never arrives), rv-safe shows everything after 3 s.
const ENTER =
  "var d=document.documentElement;d.classList.add('m-enter','rv');" +
  "setTimeout(function(){d.classList.add('m-enter-done')},700);" +
  "setTimeout(function(){if(!d.classList.contains('rv-ready'))d.classList.add('rv-safe')},3000)";

export default async function LangLayout({ children, params }: { children: ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const dict = getDict(lang as Lang);
  return (
    <html lang={lang} className={fontVariables} data-type="software" data-buttons="arrow" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: ENTER }} />
      </head>
      <body>
        <Providers lang={lang} dict={dict}>
          <SiteHeader />
          {children}
          <Reveals />
        </Providers>
      </body>
    </html>
  );
}
