import type { Metadata, Viewport } from "next";
import { Figtree, Fraunces } from "next/font/google";
import "./globals.css";
import { SITE_URL } from "@/lib/site";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

const fraunces = Fraunces({
  subsets: ["latin"],
  axes: ["opsz", "SOFT"],
  variable: "--font-fraunces",
  display: "swap",
});

const figtree = Figtree({
  subsets: ["latin"],
  variable: "--font-figtree",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Fruitful: fruit nutrition, explained",
    template: "%s | Fruitful",
  },
  description:
    "A free, ad-free guide to fruit nutrition for everyone, everywhere. Explore 30 fruits with sourced nutrition data, find fruits for your goals, swap packaged snacks and see what's in season where you live.",
  openGraph: {
    type: "website",
    siteName: "Fruitful",
    title: "Fruitful: fruit nutrition, explained",
    description: "Discover the goodness in every fruit, with sourced nutrition data and honest evidence grades.",
  },
};

export const viewport: Viewport = {
  themeColor: "#0c2219",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${fraunces.variable} ${figtree.variable}`}>
      <body className="min-h-screen flex flex-col antialiased">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 btn btn-primary">
          Skip to content
        </a>
        <SiteHeader />
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
