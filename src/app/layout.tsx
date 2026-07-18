import type { Metadata, Viewport } from "next";
import { Noto_Serif_JP } from "next/font/google";

import { ThemeProvider } from "@/components/layout/theme-provider";
import { siteKeywords, siteUrl } from "@/lib/site";

import "./globals.css";

const notoSerifJP = Noto_Serif_JP({
  subsets: ["latin"],
  weight: ["200", "400", "700", "900"],
  variable: "--font-display",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Aradea Atfal — Frontend Developer",
    template: "%s | Aradea Atfal",
  },
  description:
    "Frontend developer portfolio focused on accessible interfaces, thoughtful interaction, and dependable engineering.",
  keywords: siteKeywords,
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "Aradea Atfal Portfolio",
    title: "Aradea Atfal — Frontend Developer",
    description:
      "Clear interfaces, resilient code, and thoughtful digital experiences.",
    images: [
      {
        url: "https://aradea-atfal.my.id/og-image.svg",
        width: 1200,
        height: 630,
        alt: "Aradea Atfal Risdianto Frontend Developer Portfolio",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Aradea Atfal — Frontend Developer",
    description:
      "Clear interfaces, resilient code, and thoughtful digital experiences.",
    images: ["https://aradea-atfal.my.id/og-image.svg"],
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8f7f4" },
    { media: "(prefers-color-scheme: dark)", color: "#141312" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${notoSerifJP.variable} min-h-screen bg-background font-sans text-foreground antialiased`}
      >
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
