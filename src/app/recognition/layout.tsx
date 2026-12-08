import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pattern Recognition Practice",
  robots: { index: false, follow: true },
  alternates: { canonical: "/pattern-recognition" },
};

export default function RecognitionAliasLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
