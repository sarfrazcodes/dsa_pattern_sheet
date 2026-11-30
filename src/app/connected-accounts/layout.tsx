import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Connected Accounts",
  robots: { index: false, follow: false },
};

export default function ConnectedAccountsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
