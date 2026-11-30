import { Anek_Bangla, Manrope, Noto_Sans_Bengali, Sora } from "next/font/google";

// The four brand faces. next/font downloads them at build time and serves them
// from this site as woff2 subsets, so visitors' browsers never call Google.
// Latin glyphs come from Sora (display) and Manrope (text); Bangla glyphs fall through to Anek Bangla
// (display) and Noto Sans Bengali (text), exactly like the brand's font stacks.

export const sora = Sora({
  subsets: ["latin"],
  variable: "--font-sora",
  display: "swap",
});

export const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

export const anekBangla = Anek_Bangla({
  subsets: ["bengali"],
  variable: "--font-anek",
  display: "swap",
});

export const notoBengali = Noto_Sans_Bengali({
  subsets: ["bengali"],
  variable: "--font-noto",
  display: "swap",
});

export const fontVariables = [sora.variable, manrope.variable, anekBangla.variable, notoBengali.variable].join(" ");
