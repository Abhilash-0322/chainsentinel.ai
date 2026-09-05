import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  turbopack: {
    root: path.join(__dirname),
  },
  env: {
    NEXT_PUBLIC_API_URL:
      process.env.NEXT_PUBLIC_API_URL || "https://chainsentinel-ai.onrender.com",
    NEXT_PUBLIC_WS_URL:
      process.env.NEXT_PUBLIC_WS_URL || "wss://chainsentinel-ai.onrender.com/ws",
  },
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: "https://chainsentinel-ai.onrender.com/api/:path*",
      },
    ];
  },
};

export default nextConfig;
