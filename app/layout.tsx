import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import "./globals.css";
import { ScrollToTopOnNavigate } from "@/components/ScrollToTopOnNavigate";
import { introDecideScript } from "@/components/intro/Intro";
import { THEME_SCRIPT } from "@/lib/theme";
import { siteUrl } from "@/lib/site-url";
import { links } from "@/data/site";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "MAD LADS | Everyone’s MAD here.", template: "%s | MAD LADS" },
  description: "10,000 MAD LADS on Solana. The collection by Backpack.",
  openGraph: {
    title: "MAD LADS",
    description: "10,000 MAD LADS on Solana. The collection by Backpack.",
    url: siteUrl,
    siteName: "MAD LADS",
  },
  twitter: { card: "summary_large_image", site: "@MadLads" },
};

// Structured data: tells search engines (and AI) who the site belongs to and where its official accounts are.
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: "MAD LADS",
      url: siteUrl,
      logo: `${siteUrl}/icon.png`,
      description: "10,000 MAD LADS on Solana. The collection by Backpack.",
      sameAs: [links.x, links.discord, links.newsletter, links.magicEden, links.tensor, links.openSea],
      parentOrganization: { "@type": "Organization", name: "Backpack", url: links.backpack },
    },
    { "@type": "WebSite", "@id": `${siteUrl}/#website`, name: "MAD LADS", url: siteUrl, publisher: { "@id": `${siteUrl}/#organization` } },
  ],
};

export const viewport: Viewport = { themeColor: "#1a0508" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={GeistSans.variable} suppressHydrationWarning>
      <head>
        {/* Dark mode, if the visitor turned it on: applied before the first paint (components/ThemeToggle.tsx). */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        {/* Decides before the first paint whether the homepage intro plays (components/intro). */}
        <script dangerouslySetInnerHTML={{ __html: introDecideScript }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      </head>
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] focus:bg-white focus:p-3 focus:text-night">
          Skip to content
        </a>
        <ScrollToTopOnNavigate />
        {children}
      </body>
    </html>
  );
}
