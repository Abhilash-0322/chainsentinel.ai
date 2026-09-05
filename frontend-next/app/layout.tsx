import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ChainSentinel — Security intelligence for builders",
  description: "Find the threat before it finds your users.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
