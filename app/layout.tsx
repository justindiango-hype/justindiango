import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { site } from "@/content/site";

const montserrat = localFont({
  src: "./fonts/montserrat-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--font-montserrat",
  display: "swap",
});

const TITLE = "Justin Diango — Fast doesn't have to look cheap";
const DESCRIPTION = "Story-driven websites, designed and live in days. Justin Diango, web designer and developer in Dubai.";

export const metadata: Metadata = {
  // Set NEXT_PUBLIC_SITE_URL to your live address, including the repo folder on GitHub Pages (the Action does this).
  // Relative URLs below resolve against it, so they must not repeat the base path.
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "Justin Diango",
    url: "/",
    title: TITLE,
    description: DESCRIPTION,
    // JPG at 1200x630: WhatsApp and LinkedIn previews don't reliably show WebP.
    images: [{ url: "og.jpg", width: 1200, height: 630, alt: TITLE }],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: ["og.jpg"] },
};

// Structured data (Person + WebSite). Built from content/site.ts and NEXT_PUBLIC_SITE_URL,
// so when you move to a custom domain only that env var changes.
const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
      name: site.name,
      url: `${SITE_URL}/`,
      image: `${SITE_URL}${site.portrait}`,
      jobTitle: "Web designer and developer",
      description: DESCRIPTION,
      address: { "@type": "PostalAddress", addressLocality: "Dubai", addressCountry: "AE" },
      sameAs: site.socials.map((s) => s.href),
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: `${SITE_URL}/`,
      name: site.name,
      description: DESCRIPTION,
      inLanguage: "en",
      publisher: { "@id": `${SITE_URL}/#person` },
    },
  ],
};

export const viewport: Viewport = {
  themeColor: "#01047B",
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={montserrat.variable}>
      <head>
        {/* Warm up the connections the live project previews use */}
        <link rel="preconnect" href="https://justindiango-hype.github.io" />
        <link rel="preconnect" href="https://beaconuae.com" />
        <link rel="preconnect" href="https://emiratesbusiness.club" />
      </head>
      <body className="font-sans">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
        {children}
        <div aria-hidden="true" className="grain" />
      </body>
    </html>
  );
}
