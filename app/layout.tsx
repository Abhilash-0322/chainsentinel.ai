import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ChainSentinel — Intelligence before impact",
  description: "Proactive security, compliance, and autonomous operations for on-chain teams.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
