import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Newsreader } from "next/font/google";
import "./globals.css";
import { DsaProvider } from "@/context/DsaContext";
import { AppShell } from "@/components/layout/AppShell";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "DSA Nexus — Structured Data Structures, Algorithms & Pattern Recognition",
    template: "%s | DSA Nexus",
  },
  description:
    "Learn Data Structures and Algorithms by underlying problem-solving patterns. Practice pattern recognition without spoilers, master topic-specific templates, and track LeetCode & Codeforces progress.",
  openGraph: {
    type: "website",
    siteName: "DSA Nexus",
    title: "DSA Nexus — Pattern-First DSA Mastery",
    description:
      "Structured DSA curriculum connecting Topics, reusable Patterns, and curated LeetCode & Codeforces practice.",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${newsreader.variable} ${jetbrainsMono.variable}`}
    >
      <body>
        <DsaProvider>
          <AppShell>{children}</AppShell>
        </DsaProvider>
      </body>
    </html>
  );
}
