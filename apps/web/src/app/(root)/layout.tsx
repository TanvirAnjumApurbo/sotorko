import type { ReactNode } from "react";

// The bare domain opens the Bangla site (Bangla first). On Vercel, vercel.json answers "/" with a
// real redirect; this page is the fallback for any other static host.
export default function RootRedirectLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="bn">
      <body style={{ margin: 0, background: "#0B1530", color: "#F3EEE2", fontFamily: "system-ui, sans-serif" }}>{children}</body>
    </html>
  );
}
