import type { Metadata } from "next";
import { DM_Serif_Display, JetBrains_Mono, Manrope } from "next/font/google";
import "./globals.css";
import { DsaProvider } from "@/context/DsaContext";
import { AuthProvider } from "@/context/AuthContext";
import { ThemeProvider } from "@/context/ThemeContext";
import { AppShell } from "@/components/layout/AppShell";
import {
  getGoogleSiteVerification,
  getSiteUrl,
  isPreviewDeployment,
  toHomeRootUrl,
} from "@/lib/seo/config";
import { FOUNDER_PROFILE } from "@/config/founder";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

const dmSerif = DM_Serif_Display({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-dm-serif",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

const siteUrl = getSiteUrl();
const homeRootUrl = toHomeRootUrl();
const previewMode = isPreviewDeployment();
const googleVerification = getGoogleSiteVerification();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: "GrabDSA",
  manifest: "/manifest.webmanifest",
  authors: FOUNDER_PROFILE.portfolioUrl
    ? [{ name: FOUNDER_PROFILE.name, url: FOUNDER_PROFILE.portfolioUrl }]
    : [{ name: FOUNDER_PROFILE.name }],
  creator: "GrabDSA",
  publisher: "GrabDSA",
  appleWebApp: {
    capable: true,
    title: "GrabDSA",
    statusBarStyle: "default",
  },
  verification: googleVerification ? { google: googleVerification } : undefined,
  title: {
    default: "GrabDSA | Learn Data Structures and Algorithms",
    template: "%s | GrabDSA",
  },
  description:
    "Learn Data Structures and Algorithms through structured topics, algorithm patterns, C++17 templates, visual learning, and curated LeetCode & Codeforces practice.",
  alternates: {
    languages: {
      en: "/",
    },
  },
  robots: previewMode
    ? { index: false, follow: false }
    : {
        index: true,
        follow: true,
        googleBot: {
          index: true,
          follow: true,
          "max-image-preview": "large",
          "max-snippet": -1,
          "max-video-preview": -1,
        },
      },
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "GrabDSA",
    url: homeRootUrl,
    title: "GrabDSA | Learn Data Structures and Algorithms",
    description:
      "Learn Data Structures and Algorithms through structured topics, algorithm patterns, C++17 templates, visual learning, and curated LeetCode & Codeforces practice.",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "GrabDSA — Understand the pattern. Master the problem.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "GrabDSA | Learn Data Structures and Algorithms",
    description:
      "Learn Data Structures and Algorithms through structured topics, algorithm patterns, C++17 templates, visual learning, and curated LeetCode & Codeforces practice.",
    images: ["/opengraph-image"],
  },
};

const THEME_INIT_SCRIPT = `(function(){try{var k="dsa_nexus_theme";var p=localStorage.getItem(k)||"light";var d=p==="system"?(window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"):p;document.documentElement.dataset.theme=d==="dark"?"dark":"light";document.documentElement.classList.toggle("dark",d==="dark");}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${manrope.variable} ${dmSerif.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body>
        <ThemeProvider>
          <AuthProvider>
            <DsaProvider>
              <AppShell>{children}</AppShell>
            </DsaProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
