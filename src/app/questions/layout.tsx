import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Curated DSA Question Bank — LeetCode & Codeforces",
  description:
    "Browse curated LeetCode and Codeforces Data Structures & Algorithms problems organized by topic, pattern, and difficulty.",
  alternates: { canonical: "/questions" },
  openGraph: {
    title: "Curated DSA Question Bank — LeetCode & Codeforces | GrabDSA",
    description:
      "Browse curated LeetCode and Codeforces Data Structures & Algorithms problems organized by topic, pattern, and difficulty.",
    url: "/questions",
  },
};

export default function QuestionsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
