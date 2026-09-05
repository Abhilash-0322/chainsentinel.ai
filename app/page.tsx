import Link from "next/link";
import { ArrowUpRight, Check, Code2, Radar, ScanLine, ShieldCheck, Workflow } from "lucide-react";

export default function Home() {
  return <div className="app-shell">
    <header className="topbar">
      <Link href="/" className="brand"><span className="brand-mark" />ChainSentinel<span style={{ color: "var(--cyan)" }}>.</span></Link>
      <nav className="nav" aria-label="Marketing navigation"><a href="#platform">Platform</a><a href="#operators">Operators</a><a href="#trust">Trust layer</a></nav>
      <Link href="/dashboard" className="button small primary">Open console <ArrowUpRight size={13} style={{ verticalAlign: "-2px" }} /></Link>
    </header>
    <main className="main">
      <section className="hero">
        <div>
          <div className="eyebrow">On-chain intelligence · live on Aptos</div>
          <h1>See the risk<br /><span className="gradient-text">before impact.</span></h1>
          <p className="lede">ChainSentinel is the proactive security layer for protocols that move fast. Scan contracts, watch transactions, orchestrate agents, and turn compliance into an always-on advantage.</p>
          <div className="actions"><Link href="/scanner" className="button primary">Run a contract scan <ScanLine size={15} style={{ verticalAlign: "-3px", marginLeft: 5 }} /></Link><Link href="/dashboard" className="button ghost">Explore the console</Link></div>
          <div style={{ display: "flex", gap: 18, color: "var(--muted)", fontSize: 12, marginTop: 32 }}><span><Check size={13} color="var(--lime)" style={{ verticalAlign: "-2px", marginRight: 5 }} />Pattern analysis</span><span><Check size={13} color="var(--lime)" style={{ verticalAlign: "-2px", marginRight: 5 }} />Agentic review</span></div>
        </div>
        <div className="hero-orbit" aria-hidden="true"><div className="orbit-core" /><span className="orbit-label one">RISK ENGINE / 01</span><span className="orbit-label two">LIVE SIGNAL / 24</span><span className="orbit-label three">POLICY GRAPH / ON</span></div>
      </section>
      <div className="metric-grid" id="trust"><div className="metric"><div className="metric-value">15+</div><div className="metric-label">vulnerability patterns</div></div><div className="metric"><div className="metric-value">06</div><div className="metric-label">specialized AI agents</div></div><div className="metric"><div className="metric-value">03</div><div className="metric-label">contract languages</div></div><div className="metric"><div className="metric-value">&lt; 1s</div><div className="metric-label">static signal response</div></div></div>
      <section className="section" id="platform"><div className="section-head"><div><div className="eyebrow">The sentinel mesh</div><h2>Every signal.<br /><span className="gradient-text">One clear decision.</span></h2></div><p>Security teams don’t need more dashboards. They need a connected view from code to execution to policy — and an action path when the signal turns red.</p></div>
        <div className="feature-grid"><article className="feature-card tall"><div className="feature-icon"><Radar /></div><h3>Proactive risk detection</h3><p>Correlate static findings, transaction behavior, anomalies, and policy violations into a single risk score your team can act on.</p><div className="mini-line" /><span className="mono" style={{ color: "var(--cyan)" }}>SIGNAL → CONTEXT → ACTION</span></article><article className="feature-card"><div className="feature-icon"><Code2 /></div><h3>Contract intelligence</h3><p>Move, Solidity, and Rust analysis with line-level findings and remediation guidance.</p></article><article className="feature-card"><div className="feature-icon"><ShieldCheck /></div><h3>Compliance, alive</h3><p>Define policies in plain language. Validate transactions before they become incidents.</p></article><article className="feature-card"><div className="feature-icon"><Workflow /></div><h3>Autonomous operations</h3><p>Deploy a specialist agent or trigger an entire workflow when the next move is clear.</p></article></div>
      </section>
      <section className="section" id="operators"><div className="section-head"><div><div className="eyebrow">Built for the moment</div><h2>Less noise.<br />More <span className="gradient-text">agency.</span></h2></div><p>From an address you just discovered to the protocol you operate every day, ChainSentinel gives every operator an intelligent next step.</p></div><div className="two-col"><div className="card" style={{ background: "radial-gradient(circle at 0 100%, rgba(255,119,200,.12), transparent 50%), var(--panel)" }}><div className="mono" style={{ color: "var(--pink)" }}>01 / DISCOVER</div><h3 style={{ fontSize: 25, marginTop: 45 }}>A safer deploy starts<br />with a sharper question.</h3><p className="subtle">Paste source, select a language, and get a severity-ranked report with practical fixes. No wallet connection. No setup ritual.</p><Link href="/scanner" className="button small" style={{ marginTop: 18, display: "inline-block" }}>Open scanner →</Link></div><div className="card" style={{ background: "radial-gradient(circle at 100% 0, rgba(183,243,75,.11), transparent 50%), var(--panel)" }}><div className="mono" style={{ color: "var(--lime)" }}>02 / OPERATE</div><h3 style={{ fontSize: 25, marginTop: 45 }}>Your protocol’s early<br />warning system.</h3><p className="subtle">Monitor Aptos addresses, inspect live transactions, run compliance checks, and consult the right specialist without leaving the console.</p><Link href="/dashboard" className="button small" style={{ marginTop: 18, display: "inline-block" }}>Enter console →</Link></div></div></section>
    </main>
    <footer className="footer"><span>© 2026 ChainSentinel Labs</span><span>Built for secure on-chain growth</span></footer>
  </div>;
}
