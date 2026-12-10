export interface FounderProfile {
  name: string;
  initials: string;
  role: string;
  biography: string[];
  message: string;
  /** Relative public asset path when supplied, e.g. /images/founder/mohd-sarfraz-saifi.jpg */
  photo: string;
  photoAlt: string;
  /** Populate with genuine verified profile URLs only. Empty/null links stay hidden in UI. */
  portfolioUrl: string | null;
  linkedinUrl: string | null;
  instagramUrl: string | null;
  youtubeUrl: string | null;
}

export const FOUNDER_PROFILE: FounderProfile = {
  name: "Mohd Sarfraz Saifi",
  initials: "MS",
  role: "Founder and Creator of GrabDSA | Computer Science Engineering Student | AI & ML",
  biography: [
    "GrabDSA was created by Mohd Sarfraz Saifi, a Computer Science Engineering student specialising in Artificial Intelligence and Machine Learning, with an interest in software development, algorithms, and building practical technology products.",
    "He created GrabDSA to bring structure to the way students learn Data Structures and Algorithms and prepare for technical interviews.",
  ],
  message:
    "I wanted to build a platform that helps students understand how to approach problems, not just collect solutions. The idea behind GrabDSA is to bring learning, pattern recognition, practice, and personal improvement together in one place.",
  photo: "/images/founder/mohd-sarfraz-saifi.jpg",
  photoAlt: "Mohd Sarfraz Saifi, founder and creator of GrabDSA.",
  portfolioUrl: "https://sarfrazcodes.vercel.app",
  linkedinUrl: "https://www.linkedin.com/in/sarfrazcodes",
  instagramUrl: "https://www.instagram.com/sarfrazcodes",
  youtubeUrl: "https://www.youtube.com/@sarfrazcodes",
};
