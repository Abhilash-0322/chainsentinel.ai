"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, Bot, Boxes, ChevronRight, FileSearch, Gauge, LayoutDashboard, Menu, Radio, ShieldCheck, X } from "lucide-react";
import { useState } from "react";

const primaryNav = [
  { href: "/dashboard", label: "Command center", icon: LayoutDashboard },
  { href: "/scanner", label: "Contract scanner", icon: FileSearch },
  { href: "/transactions", label: "Transactions", icon: Activity },
  { href: "/agents", label: "AI operators", icon: Bot },
];

const controlNav = [
  { href: "/compliance", label: "Compliance", icon: ShieldCheck },
  { href: "/workflows", label: "Workflows", icon: Boxes },
  { href: "/market", label: "Market pulse", icon: Gauge },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <div className="app-shell">
      <aside className={`sidebar ${open ? "sidebar-open" : ""}`}>
        <div className="sidebar-top">
          <Link href="/" className="brand" onClick={() => setOpen(false)}>
            <span className="brand-mark"><span /></span>
            <span>CHAIN<span>SENTINEL</span></span>
          </Link>
          <button className="icon-button mobile-close" aria-label="Close navigation" onClick={() => setOpen(false)}><X size={18} /></button>
        </div>

        <div className="workspace-chip">
          <span className="status-dot" /> APTOS / MAINNET
          <ChevronRight size={13} />
        </div>

        <nav aria-label="Primary navigation">
          <p className="nav-heading">Observe</p>
          {primaryNav.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} className={`nav-link ${isActive(href) ? "nav-link-active" : ""}`} onClick={() => setOpen(false)}>
              <Icon size={17} strokeWidth={1.8} /><span>{label}</span>{isActive(href) && <span className="nav-active-bar" />}
            </Link>
          ))}
          <p className="nav-heading nav-heading-spaced">Control</p>
          {controlNav.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} className={`nav-link ${isActive(href) ? "nav-link-active" : ""}`} onClick={() => setOpen(false)}>
              <Icon size={17} strokeWidth={1.8} /><span>{label}</span>{isActive(href) && <span className="nav-active-bar" />}
            </Link>
          ))}
        </nav>

        <div className="sidebar-footer">
          <Link href="/demo" className="demo-link" onClick={() => setOpen(false)}>
            <span className="demo-icon">✦</span><span><strong>Demo lab</strong><small>Try known threats</small></span><ChevronRight size={15} />
          </Link>
          <div className="sidebar-meta"><span>CS / 0.1.0</span><span className="live-label"><Radio size={11} /> LIVE</span></div>
        </div>
      </aside>
      {open && <button className="sidebar-scrim" aria-label="Close navigation" onClick={() => setOpen(false)} />}
      <main className="main-content">
        <header className="mobile-header">
          <button className="icon-button" aria-label="Open navigation" onClick={() => setOpen(true)}><Menu size={20} /></button>
          <Link href="/" className="brand"><span className="brand-mark"><span /></span><span>CHAIN<span>SENTINEL</span></span></Link>
          <span className="mobile-live"><span className="status-dot" /> LIVE</span>
        </header>
        {children}
      </main>
    </div>
  );
}
