import type { Metadata } from "next";
import { SolvedQuestionsLibrary } from "@/components/myLearning/SolvedQuestionsLibrary";

export const metadata: Metadata = {
  title: "My Solved Questions | GrabDSA",
  description:
    "Your personal archive of solved DSA problems, notes, written approaches, and spaced revision history.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function MySolvedQuestionsPage() {
  return <SolvedQuestionsLibrary />;
}
