import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import { AuroraBackground } from "@/components/ui/AuroraBackground";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ChainSentinel | Aurora Security Intelligence",
  description:
    "Premium Web3 security platform — smart contract scanning, AI agents, live transaction monitoring, and automated workflows.",
  keywords: ["blockchain", "security", "Aptos", "Move", "DeFi", "AI", "smart contracts"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} ${spaceGrotesk.variable} antialiased`}>
        <AuroraBackground />
        {children}
      </body>
    </html>
  );
}
