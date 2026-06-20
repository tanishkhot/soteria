import type { Metadata } from "next";
import { Fraunces, Hanken_Grotesk, Spline_Sans_Mono } from "next/font/google";
import "./globals.css";

const display = Fraunces({
  variable: "--font-display",
  subsets: ["latin"],
  display: "swap",
});

const body = Hanken_Grotesk({
  variable: "--font-body",
  subsets: ["latin"],
  display: "swap",
});

const mono = Spline_Sans_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  display: "swap",
});

const SITE_URL = "https://soteria.dev";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Soteria — deliver your app to safety",
  description:
    "An open-source security & legal audit agent for vibe-coded apps. Runs locally, finds the holes attackers look for, and opens fixes as local PRs. It never lies and never leaves your machine.",
  keywords: [
    "security audit",
    "vibe coding",
    "AI code review",
    "open source",
    "SQL injection",
    "IDOR",
    "DPDP",
    "privacy compliance",
  ],
  openGraph: {
    title: "Soteria — deliver your app to safety",
    description:
      "Open-source security & legal audit for vibe-coded apps. Runs locally. Never lies. Never leaves your machine.",
    url: SITE_URL,
    siteName: "Soteria",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Soteria — deliver your app to safety",
    description:
      "Open-source security & legal audit for vibe-coded apps. Runs locally. Never lies.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${body.variable} ${mono.variable} antialiased`}
    >
      <body className="min-h-dvh bg-obsidian text-parchment selection:bg-bronze/30 selection:text-parchment">
        {children}
      </body>
    </html>
  );
}
