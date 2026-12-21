import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";

import "./globals.css";

import { getSiteUrl } from "@/lib/site-url";

const inter = Inter({ display: "swap", subsets: ["latin"], variable: "--font-inter" });

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: "Proof — Make your work visible",
    template: "%s · Proof",
  },
  description: "A calm, colorful home for the work behind the big wins. Log what you ship, see your progress, and share the journey.",
  openGraph: {
    type: "website",
    siteName: "Proof",
    title: "Proof — Make your work visible",
    description: "A calm, colorful home for the work behind the big wins.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Proof — Make your work visible",
    description: "A calm, colorful home for the work behind the big wins.",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="dark" data-scroll-behavior="smooth">
      <body className={`${inter.variable} antialiased selection:bg-purple-500/30 selection:text-amber-100`}>{children}</body>
    </html>
  );
}
