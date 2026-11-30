import type { NextConfig } from "next";

// The whole site is exported as plain files, with no server, API routes or runtime code. `npm run build` writes it to `out/`.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false,
  // the root layout lives under app/[lang], so the site-wide 404 is app/global-not-found.tsx
  experimental: { globalNotFound: true },
};

export default nextConfig;
