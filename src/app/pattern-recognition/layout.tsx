import type { Metadata } from "next";
import { buildOpenGraph } from "@/lib/seo/config";

export const metadata: Metadata = {
  title: "Pattern Recognition Practice — Medium & Hard DSA Challenges",
  description:
    "Train how to identify DSA patterns from problem constraints and signals across Arrays, Trees, Graphs, Dynamic Programming, and Advanced Algorithms.",
  robots: { index: false, follow: true },
  alternates: { canonical: "/pattern-recognition" },
  openGraph: buildOpenGraph({
    title: "Pattern Recognition Practice — Medium & Hard DSA Challenges | GrabDSA",
    description:
      "Train how to identify DSA patterns from problem constraints and signals across 25 topics.",
    url: "/pattern-recognition",
  }),
};

export default function PatternRecognitionLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
