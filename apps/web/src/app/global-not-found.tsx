/* eslint-disable @next/next/no-html-link-for-pages -- this page has its own root layout: going to /bn/ or /en/ is a full page load, which a plain <a> states */
import type { Metadata } from "next";
import "./globals.css";
import { fontVariables } from "./fonts";
import { Logo } from "@/components/brand/logo";
import { getDict } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "পাতাটি পাওয়া যায়নি | Page not found | সতর্ক",
  description: "এই পাতাটি নেই। This page doesn't exist.",
};

// A URL no route matches: both languages, because the language is unknown here (Bangla first).
export default function GlobalNotFound() {
  const bn = getDict("bn").notFound;
  const en = getDict("en").notFound;
  return (
    <html lang="bn" className={fontVariables}>
      <body>
        <main id="top" className="nf">
          <a href="/bn/" className="nf__logo" aria-label="সতর্ক">
            <Logo lang="bn" title="" className="h-[34px] w-auto" />
          </a>
          <p className="nf__code latin">404</p>
          <div className="nf__cols">
            <section>
              <h1 className="t-h2">{bn.h1}</h1>
              <p>{bn.lead}</p>
              <a className="btn btn--primary" href="/bn/">
                {bn.home}
              </a>
            </section>
            <section lang="en">
              <h2 className="t-h2">{en.h1}</h2>
              <p>{en.lead}</p>
              <a className="btn btn--secondary" href="/en/">
                {en.home}
              </a>
            </section>
          </div>
        </main>
      </body>
    </html>
  );
}
