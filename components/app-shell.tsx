"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, Bot, FileSearch, GitBranch, LayoutDashboard, ShieldCheck, Sparkles, WalletCards } from "lucide-react";

const links = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/scanner", label: "Scanner", icon: FileSearch },
  { href: "/transactions", label: "Transactions", icon: Activity },
  { href: "/agents", label: "Agents", icon: Bot },
  { href: "/workflows", label: "Workflows", icon: GitBranch },
  { href: "/compliance", label: "Compliance", icon: ShieldCheck },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <div className="app-shell">
      <header className="topbar">
        <Link href="/" className="brand" aria-label="ChainSentinel home"><span className="brand-mark" />ChainSentinel<span style={{ color: "var(--cyan)" }}>.</span></Link>
        <nav className="nav" aria-label="Product navigation">
          {links.map(({ href, label, icon: Icon }) => <Link className={pathname === href ? "active" : ""} key={href} href={href}><Icon size={14} style={{ verticalAlign: "-2px", marginRight: 5 }} />{label}</Link>)}
        </nav>
        <div className="status"><span className="dot" /> systems nominal</div>
      </header>
      <main className="main">{children}</main>
      <footer className="footer"><span>© 2026 ChainSentinel Labs</span><span><Sparkles size={12} style={{ verticalAlign: "-2px", marginRight: 5 }} /> intelligence before impact · <WalletCards size={12} style={{ verticalAlign: "-2px", margin: "0 5px" }} /> multi-chain by design</span></footer>
    </div>
  );
}

export function PageHead({ eyebrow, title, description, children }: { eyebrow: string; title: React.ReactNode; description: string; children?: React.ReactNode }) {
  return <div className="page-head"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1></div><div><p>{description}</p>{children}</div></div>;
}

export function Card({ children, className = "", style }: { children: React.ReactNode; className?: string; style?: React.CSSProperties }) {
  return <section className={`card ${className}`} style={style}>{children}</section>;
}

export function CardTitle({ title, meta }: { title: string; meta?: React.ReactNode }) {
  return <div className="card-title"><h3>{title}</h3>{meta}</div>;
}

export function Pill({ children, tone = "" }: { children: React.ReactNode; tone?: string }) {
  return <span className={`pill ${tone}`}>{children}</span>;
}

export function Loading() { return <span className="loading">connecting to sentinel mesh…</span>; }
