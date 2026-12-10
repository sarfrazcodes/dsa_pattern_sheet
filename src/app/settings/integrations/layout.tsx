import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Coding Platform Integrations",
  robots: { index: false, follow: false },
};

export default function SettingsIntegrationsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
