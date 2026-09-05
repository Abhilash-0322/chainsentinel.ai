export const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "https://chainsentinel-ai.onrender.com";

export const WS_URL =
  process.env.NEXT_PUBLIC_WS_URL || "wss://chainsentinel-ai.onrender.com/ws";

export const NAV_LINKS = [
  { href: "/scanner", label: "Scanner" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/agents", label: "Agents" },
  { href: "/workflows", label: "Workflows" },
  { href: "/trading", label: "Trading" },
] as const;
