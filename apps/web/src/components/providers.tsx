"use client";

import { ThemeProvider } from "next-themes";
import { createContext, useContext, type ReactNode } from "react";
import { Toaster } from "sonner";
import type { Dict, Lang } from "@/lib/i18n";

type I18n = { lang: Lang; t: Dict };
const I18nContext = createContext<I18n | null>(null);

export function useI18n(): I18n {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside <Providers>");
  return ctx;
}

export function Providers({ lang, dict, children }: { lang: Lang; dict: Dict; children: ReactNode }) {
  return (
    <ThemeProvider attribute="data-theme" defaultTheme="system" enableSystem disableTransitionOnChange themes={["light", "dark"]}>
      <I18nContext.Provider value={{ lang, t: dict }}>
        {children}
        <Toaster
          position="bottom-center"
          offset={24}
          mobileOffset={16}
          toastOptions={{
            classNames: {
              toast: "so-toast",
              title: "so-toast__title",
              description: "so-toast__desc",
            },
          }}
        />
      </I18nContext.Provider>
    </ThemeProvider>
  );
}
