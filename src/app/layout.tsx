import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "@/styles/globals.css";
import { profile } from "@/content/profile";
import { CrtOverlay } from "@/components/system/CrtOverlay";

const sans = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://usamaishfaq.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${profile.name} — ${profile.title}`,
    template: `%s | ${profile.name}`,
  },
  description:
    "Usama Ishfaq — Software Engineer & Mobile Developer with 4+ years across full-stack web, mobile, cloud, and AI. Explore projects, experience, and skills — or play the interactive dungeon version.",
  keywords: [
    "Usama Ishfaq",
    "Software Engineer",
    "Flutter",
    "React",
    "Next.js",
    "AI",
    "LLM",
    "portfolio",
    "interactive portfolio",
    "game portfolio",
  ],
  authors: [{ name: profile.name }],
  openGraph: {
    title: `${profile.name} — ${profile.title}`,
    description:
      "Software Engineer & Mobile Developer. Projects, experience, and skills — plus an interactive dungeon-crawler version of the portfolio.",
    url: siteUrl,
    siteName: profile.name,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `${profile.name} — Portfolio Dungeon`,
    description:
      "An interactive roguelike portfolio. Clear the trials, unlock the case studies, race the leaderboard.",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#0a0a0a",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <body>
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-neon-cyan focus:px-3 focus:py-2 focus:font-mono focus:text-sm focus:text-black"
        >
          Skip to content
        </a>
        {children}
        <CrtOverlay />
      </body>
    </html>
  );
}
