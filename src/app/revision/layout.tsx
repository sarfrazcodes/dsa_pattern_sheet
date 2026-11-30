import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Revision Queue",
  robots: { index: false, follow: false },
};

export default function RevisionLayout({ children }: { children: React.ReactNode }) {
  return children;
}
