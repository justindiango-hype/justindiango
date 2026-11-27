import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

const montserrat = localFont({
  src: "./fonts/montserrat-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--font-montserrat",
  display: "swap",
});

const TITLE = "Justin Diango — Fast doesn't have to look cheap";
const DESCRIPTION = "Story-driven landing pages, designed and live in days. Justin Diango, landing page designer in Dubai.";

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
        <link rel="preconnect" href="https://justinbeacon.github.io" />
      </head>
      <body className="font-sans">
        {children}
        <div aria-hidden="true" className="grain" />
      </body>
    </html>
  );
}
