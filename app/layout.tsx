import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import { site } from "@/data/site";

const serif = Playfair_Display({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-serif",
  weight: ["400", "500", "600", "700"],
});

const sans = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-sans",
});

const heroImage = "/brand/hero.jpg";
const baseUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://cremabonn.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: {
    default: "CREMABONN — Menu | Bakery & Café in Kolkata",
    template: "%s | CREMABONN",
  },
  description: site.description,
  applicationName: "CREMABONN Menu",
  authors: [{ name: "CREMABONN" }],
  keywords: [
    "CREMABONN",
    "Cremabonn bakery",
    "bakery in Kolkata",
    "cafe in Kolkata",
    "digital menu",
    "cakes Kolkata",
    "pastries Kolkata",
    "savouries",
    "brownies",
    "cookies",
  ],
  openGraph: {
    title: "CREMABONN — Bakery & Café Menu",
    description: site.description,
    siteName: "CREMABONN",
    type: "website",
    images: [{ url: heroImage, width: 1200, height: 630, alt: "CREMABONN bakery" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "CREMABONN — Bakery & Café Menu",
    description: site.description,
    images: [heroImage],
  },
  icons: {
    icon: "/brand/logo.png",
    apple: "/brand/logo.png",
  },
  robots: { index: true, follow: true },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  themeColor: "#FBF7F0",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`}>
      <body className="font-sans">
        <a
          href="#menu"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:text-cream"
        >
          Skip to menu
        </a>
        {children}
      </body>
    </html>
  );
}
