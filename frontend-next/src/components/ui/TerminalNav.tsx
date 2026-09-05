"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/", label: "ROOT" },
  { href: "/scanner", label: "SCANNER" },
  { href: "/dashboard", label: "DASHBOARD" },
  { href: "/agents", label: "AGENTS" },
  { href: "/workflows", label: "WORKFLOWS" },
  { href: "/trading", label: "TRADING" },
];

export function TerminalNav() {
  const pathname = usePathname();

  return (
    <nav className="terminal-nav">
      <div className="terminal-nav-brand">
        <span className="brand-prompt">&gt;</span>
        <span className="brand-name">CHAINSENTINEL</span>
        <span className="brand-tag">v0.1.0</span>
      </div>
      <div className="terminal-nav-links">
        {NAV.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn("nav-link", pathname === item.href && "nav-link-active")}
          >
            [{item.label}]
          </Link>
        ))}
      </div>
      <div className="terminal-nav-status">
        <span className="status-dot" />
        <span>SYS_ONLINE</span>
      </div>
    </nav>
  );
}
