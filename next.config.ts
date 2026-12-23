import type { NextConfig } from "next";
import widths from "./lib/image-widths.json";

const nextConfig: NextConfig = {
  poweredByHeader: false, // don't advertise the framework
  experimental: { agentUpgrade: "security" },
  // Browser code (the passport prints the site address, lib/site-url.ts) only sees NEXT_PUBLIC_ values, so hand it
  // Vercel's production domain too when NEXT_PUBLIC_SITE_URL is not set.
  env: process.env.NEXT_PUBLIC_SITE_URL || !process.env.VERCEL_PROJECT_PRODUCTION_URL ? {} : { NEXT_PUBLIC_SITE_URL: `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` },
  // Basic security headers on every page. No Content-Security-Policy yet: the site uses inline
  // scripts (intro, structured data) and YouTube embeds, so a CSP needs its own careful pass.
  headers: async () => [
    {
      source: "/:path*",
      headers: [
        { key: "Strict-Transport-Security", value: "max-age=63072000" }, // HTTPS only, this domain (subdomains are not ours to decide)
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "SAMEORIGIN" }, // no embedding the site in other sites' frames (clickjacking)
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
      ],
    },
    // Our resized pictures (scripts/build-images.mjs): kept a day by the browser, then refreshed in the background.
    { source: "/img/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=2592000" }] },
  ],
  // No Vercel image optimizer (its quota ran out): lib/image-loader.ts says where each size comes from.
  images: { loader: "custom", loaderFile: "./lib/image-loader.ts", deviceSizes: widths.device, imageSizes: widths.small },
};

export default nextConfig;
