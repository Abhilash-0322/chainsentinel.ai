import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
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
  title: "ChainSentinel | Blockchain security, in real time",
  description: "A live security command center for smart contract scanning, transaction monitoring, AI analysis, and automated blockchain workflows.",
  keywords: ["Aptos", "blockchain", "smart contracts", "security", "AI", "compliance"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${inter.variable} ${spaceGrotesk.variable} antialiased`}
        style={{ 
          fontFamily: 'var(--font-inter)',
          background: 'var(--bg-dark)',
          color: 'var(--text-primary)'
        }}
      >
        {children}
      </body>
    </html>
  );
}
