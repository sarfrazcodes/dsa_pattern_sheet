import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "GrabDSA",
    short_name: "GrabDSA",
    description:
      "Learn Data Structures and Algorithms through structured topics, algorithm patterns, C++ explanations, visual learning and curated coding practice.",
    start_url: "/",
    display: "standalone",
    background_color: "#F4F5F0",
    theme_color: "#315C4A",
    icons: [
      {
        src: "/icon",
        sizes: "48x48",
        type: "image/png",
      },
      {
        src: "/apple-icon",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
