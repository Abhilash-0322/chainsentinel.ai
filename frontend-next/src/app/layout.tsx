import type { Metadata } from "next";
import { JetBrains_Mono, IBM_Plex_Sans } from "next/font/google";
import "./globals.css";

const jetbrains = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

const ibmPlex = IBM_Plex_Sans({
  variable: "--font-ui",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "ChainSentinel | Brutalist Security Terminal",
  description:
    "Threat surface → signal → response. Blockchain security ops terminal for contract scanning, AI agents, and automated workflows.",
  keywords: ["blockchain", "security", "Aptos", "smart contracts", "AI", "terminal"],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className={`${jetbrains.variable} ${ibmPlex.variable} antialiased`}>{children}</body>
    </html>
  );
}
