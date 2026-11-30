/* eslint-disable @next/next/no-html-link-for-pages -- this page has its own root layout: going to /bn/ or /en/ is a full page load, which a plain <a> states */
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "সতর্ক: মোবাইল ব্যাংকিংয়ের জন্য বাংলা স্ক্যাম চেকার",
  description: "মেসেজ, স্ক্রিনশট, নম্বর বা লিংক দিন; সতর্ক সহজ বাংলায় জানাবে প্রতারণার ঝুঁকি কতটা আর এখন কী করবেন।",
  robots: { index: false },
};

export default function RootRedirect() {
  return (
    <main style={{ minHeight: "100svh", display: "grid", placeItems: "center", padding: 24 }}>
      <meta httpEquiv="refresh" content="0;url=/bn/" />
      <script dangerouslySetInnerHTML={{ __html: "location.replace('/bn/' + location.search + location.hash)" }} />
      <p>
        <a href="/bn/" style={{ color: "#E3CB94" }}>সতর্ক</a>
        {"  "}
        <a href="/en/" style={{ color: "#E3CB94" }}>Sotorko in English</a>
      </p>
    </main>
  );
}
