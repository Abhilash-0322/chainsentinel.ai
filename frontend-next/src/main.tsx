import { useCallback, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { api } from "./api";
import type { Agent, CodeAnalysis, ComplianceResult, DemoAnalysis, DemoContract, MarketData, RiskLevel, Severity, Transaction, TransactionAnalysis, Workflow } from "./types";
import "./styles.css";

const demoCode = `module 0x1::vault {
    struct AdminCapability has key, copy, store { }
    public entry fun drain(recipient: address, amount: u64) {
        let vault = borrow_global_mut<Vault>(@0x1);
        transfer::public_transfer(amount, recipient);
    }
}`;

const fallbackDemos: DemoContract[] = [
  { name: "vulnerable_token", address: "demo", description: "Token with missing signer checks and copyable capabilities.", vulnerability_count: 6, critical_count: 2, high_count: 2, medium_count: 1, low_count: 1 },
  { name: "insecure_dex", address: "demo", description: "DEX with exposed liquidity controls and ignored slippage.", vulnerability_count: 5, critical_count: 3, high_count: 1, medium_count: 1, low_count: 0 },
  { name: "risky_nft", address: "demo", description: "NFT market with unauthorized transfers and free minting.", vulnerability_count: 4, critical_count: 2, high_count: 2, medium_count: 0, low_count: 0 },
];

const fallbackAgents: Agent[] = [
  { id: "threat_hunter", name: "🎯 Threat Hunter", description: "Detects rug pulls, honeypots, backdoors, and attack patterns.", icon: "🎯", color: "#ff4d5e", capabilities: ["Attack pattern detection", "Rug pull analysis", "Honeypot detection"] },
  { id: "compliance_auditor", name: "⚖️ Compliance Auditor", description: "Maps protocol behavior to SEC, MiCA, AML, and KYC controls.", icon: "⚖️", color: "#69c6ff", capabilities: ["SEC compliance", "MiCA analysis", "AML/KYC checks"] },
  { id: "gas_wizard", name: "⛽ Gas Wizard", description: "Finds storage, computation, and batching opportunities.", icon: "⛽", color: "#62e6a7", capabilities: ["Storage optimization", "Cost estimation", "Batch operations"] },
  { id: "defi_guardian", name: "🏦 DeFi Guardian", description: "Models flash loans, oracle manipulation, and liquidity risk.", icon: "🏦", color: "#a48bff", capabilities: ["Flash loan protection", "Oracle security", "Liquidity analysis"] },
  { id: "audit_master", name: "📋 Audit Master", description: "Creates professional, severity-rated audit reports.", icon: "📋", color: "#ffc857", capabilities: ["Full audit reports", "PoC generation", "Fix recommendations"] },
  { id: "move_sensei", name: "🥋 Move Sensei", description: "Aptos Move specialist for resources, capabilities, and upgrades.", icon: "🥋", color: "#ff78bb", capabilities: ["Resource analysis", "Capability checks", "Move Prover"] },
];

const fallbackWorkflows: Workflow[] = [{
  id: "696abab2c28c63108ddb7dbe",
  name: "🤖 Solana Trading Bot",
  tagline: "Automated token analysis & swapping",
  description: "Filters tokens by liquidity and volume, runs RSI/MACD analysis, then prepares Raydium swaps.",
  icon: "🤖",
  accentColor: "#14f195",
  trigger_type: "activate",
  steps: [
    { agent: "Solscan Wallet Checker", task: "Check wallet for existing tokens", icon: "👛" },
    { agent: "Token Filter", task: "Filter by liquidity, FDV, volume", icon: "🔍" },
    { agent: "Technical Analyzer", task: "Calculate RSI & MACD signals", icon: "📊" },
    { agent: "Token Selector", task: "Select top 2 tokens", icon: "🎯" },
    { agent: "Raydium Swapper", task: "Execute multi-token swaps", icon: "⚡" },
  ],
}];

function useRemote<T>(loader: () => Promise<T>, initial: T) {
  const [data, setData] = useState(initial);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const reload = useCallback(async () => {
    setLoading(true);
    setError("");
    try { setData(await loader()); } catch (err) { setError(err instanceof Error ? err.message : "Connection unavailable"); }
    finally { setLoading(false); }
  }, [loader]);
  useEffect(() => { void reload(); }, [reload]);
  return { data, setData, loading, error, reload };
}

function useRoute() {
  const [route, setRoute] = useState(window.location.pathname || "/");
  useEffect(() => {
    const onPop = () => setRoute(window.location.pathname || "/");
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);
  const navigate = useCallback((path: string) => {
    window.history.pushState({}, "", path);
    setRoute(path);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);
  return { route, navigate };
}

function Icon({ name }: { name: string }) {
  const paths: Record<string, string> = {
    pulse: "M3 12h4l2-8 4 16 2-8h6", scan: "M4 7V4h3M20 7V4h-3M4 17v3h3M20 17v3h-3M8 12h8",
    arrow: "M5 12h14m-6-6 6 6-6 6", shield: "M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6l-7-3Z",
    grid: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z", activity: "M3 12h3l2-6 4 12 2-6h7",
    close: "m6 6 12 12M18 6 6 18", play: "m8 5 11 7-11 7V5Z", check: "m5 12 4 4L19 6",
  };
  return <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name] ?? paths.pulse} /></svg>;
}

function Button({ children, onClick, variant = "primary", type = "button", disabled = false, className = "" }: { children: React.ReactNode; onClick?: () => void; variant?: "primary" | "secondary" | "ghost" | "danger"; type?: "button" | "submit"; disabled?: boolean; className?: string }) {
  return <button type={type} className={`button button-${variant} ${className}`} onClick={onClick} disabled={disabled}>{children}</button>;
}

function StatusPill({ children, tone = "blue" }: { children: React.ReactNode; tone?: "blue" | "green" | "red" | "amber" }) {
  return <span className={`status-pill status-${tone}`}><span className="status-dot" />{children}</span>;
}

function SeverityBadge({ severity }: { severity: Severity | RiskLevel | string }) {
  const normalized = severity.toLowerCase();
  return <span className={`severity severity-${normalized}`}>{normalized}</span>;
}

function EmptyState({ title, message, action }: { title: string; message: string; action?: React.ReactNode }) {
  return <div className="empty-state"><div className="empty-radar"><span /></div><h3>{title}</h3><p>{message}</p>{action}</div>;
}

function Layout({ route, navigate, children }: { route: string; navigate: (path: string) => void; children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const nav = [
    { href: "/dashboard", label: "Command center", icon: "grid" },
    { href: "/scanner", label: "Contract scanner", icon: "scan" },
    { href: "/transactions", label: "Transaction watch", icon: "activity" },
    { href: "/agents", label: "AI threat desk", icon: "pulse" },
    { href: "/workflows", label: "Automations", icon: "play" },
    { href: "/compliance", label: "Compliance ops", icon: "shield" },
    { href: "/market", label: "Market signals", icon: "activity" },
  ];
  const go = (href: string) => { setMobileOpen(false); navigate(href); };
  return <div className="app-shell">
    <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
      <div className="brand" onClick={() => go("/")} role="button" tabIndex={0} onKeyDown={(e) => e.key === "Enter" && go("/")}><span className="brand-mark"><span /></span><span>CHAIN<span className="brand-accent">SENTINEL</span></span></div>
      <div className="sidebar-label">OPERATIONS</div>
      <nav className="side-nav" aria-label="Primary navigation">{nav.map((item) => <button key={item.href} className={route === item.href ? "nav-active" : ""} onClick={() => go(item.href)}><Icon name={item.icon} /><span>{item.label}</span>{item.href === "/dashboard" && <span className="nav-live">LIVE</span>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="network-card"><div className="network-orb" /><div><strong>Aptos testnet</strong><span><i /> connected</span></div><span className="chevron">›</span></div><button className="sidebar-help" onClick={() => go("/demo")}><span>?</span>Explore the live demo</button></div>
    </aside>
    <div className="mobile-top"><button className="menu-button" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle navigation">☰</button><div className="brand"><span className="brand-mark"><span /></span><span>CHAIN<span className="brand-accent">SENTINEL</span></span></div><StatusPill tone="green">LIVE</StatusPill></div>
    {mobileOpen && <button className="mobile-scrim" onClick={() => setMobileOpen(false)} aria-label="Close navigation" />}
    <main className="main-content"><header className="topbar"><div className="breadcrumbs"><span>NETWORK / APTOS</span><span className="breadcrumb-sep">•</span><span className="crumb-muted">TESTNET</span></div><div className="topbar-actions"><span className="command-hint">⌘ K <span>COMMAND MENU</span></span><button className="icon-button" aria-label="Notifications" onClick={() => navigate("/transactions")}>◌<i /></button><button className="avatar" aria-label="Open profile">CS</button></div></header>{children}</main>
  </div>;
}

function Landing({ navigate }: { navigate: (path: string) => void }) {
  return <div className="landing">
    <header className="landing-nav"><div className="brand"><span className="brand-mark"><span /></span><span>CHAIN<span className="brand-accent">SENTINEL</span></span></div><nav><button onClick={() => navigate("/scanner")}>Platform</button><button onClick={() => navigate("/agents")}>Intelligence</button><button onClick={() => navigate("/compliance")}>Compliance</button></nav><Button variant="secondary" onClick={() => navigate("/dashboard")}>Open command center <Icon name="arrow" /></Button></header>
    <section className="hero-section"><div className="hero-copy"><div className="eyebrow"><span className="eyebrow-line" />CONTINUOUS ON-CHAIN DEFENSE</div><h1>See the threat<br /><em>before it moves.</em></h1><p className="hero-lede">ChainSentinel turns invisible blockchain risk into a live, explainable signal—so your team can act with certainty, not instinct.</p><div className="hero-actions"><Button onClick={() => navigate("/dashboard")}>Enter command center <Icon name="arrow" /></Button><button className="text-link" onClick={() => navigate("/demo")}><span className="play-ring"><Icon name="play" /></span> Watch the system in action</button></div><div className="hero-proof"><span><strong>15+</strong> detection patterns</span><span><strong>6</strong> specialist agents</span><span><strong>24/7</strong> threat watch</span></div></div><div className="hero-visual"><ThreatMap /><div className="visual-label visual-label-top"><span className="pulse-dot" />LIVE THREAT MAP <small>APTOS TESTNET</small></div><div className="visual-readout"><span className="readout-kicker">CURRENT POSTURE</span><strong>92<span>/100</span></strong><span className="readout-status">● protected · 3 signals resolved</span></div><div className="map-chip chip-one">0x8a…c19 <strong>LOW</strong></div><div className="map-chip chip-two">0xf4…91e <strong>HIGH</strong></div></div></section>
    <section className="marquee-strip"><div>SMART CONTRACTS <span>✦</span> TRANSACTIONS <span>✦</span> AGENTS <span>✦</span> COMPLIANCE <span>✦</span> SMART CONTRACTS <span>✦</span> TRANSACTIONS <span>✦</span></div></section>
    <section className="story-section"><div className="section-kicker">THE SIGNAL LAYER</div><div className="story-grid"><div><h2>Risk is already<br /><em>in motion.</em></h2><p>By the time a dashboard tells you something is wrong, the exploit has usually crossed the chain. Sentinel watches the path between intent and impact.</p><button className="text-link blue-link" onClick={() => navigate("/scanner")}>Explore the scanner <Icon name="arrow" /></button></div><div className="story-beats"><div className="story-beat"><span>01</span><div><strong>Decode</strong><p>Pattern analysis across Move, Solidity, and Rust finds the behavior hidden in plain sight.</p></div></div><div className="story-beat"><span>02</span><div><strong>Contextualize</strong><p>Specialist agents translate findings into impact, evidence, and an exact remediation path.</p></div></div><div className="story-beat"><span>03</span><div><strong>Respond</strong><p>Monitor, route, and resolve risk before it becomes an incident—without leaving the command center.</p></div></div></div></div></section>
    <section className="feature-section"><div className="section-kicker">A DEFENSIVE ADVANTAGE</div><div className="feature-heading"><h2>One continuous view<br />of <em>what matters.</em></h2><p>Every surface of your protocol, connected by one threat model.</p></div><div className="feature-cards"><FeatureCard number="01" title="Contract intelligence" description="Scan source code and deployed modules for exploitable patterns, with line-level evidence." action={() => navigate("/scanner")} accent="red" /><FeatureCard number="02" title="Live transaction watch" description="Trace risk through the mempool with timelines, policy decisions, and real-time alerts." action={() => navigate("/transactions")} accent="blue" /><FeatureCard number="03" title="Agentic response" description="Six specialist AI agents turn a signal into a decision your team can trust." action={() => navigate("/agents")} accent="violet" /></div></section>
    <section className="landing-cta"><div className="cta-grid-lines" /><div className="eyebrow"><span className="eyebrow-line" />READY WHEN YOU ARE</div><h2>Make invisible risk<br /><em>impossible to miss.</em></h2><Button onClick={() => navigate("/dashboard")}>Launch your command center <Icon name="arrow" /></Button></section>
    <footer className="landing-footer"><div className="brand"><span className="brand-mark"><span /></span><span>CHAIN<span className="brand-accent">SENTINEL</span></span></div><span>Security intelligence for the on-chain era.</span><span>© 2025 ChainSentinel.ai</span></footer>
  </div>;
}

function ThreatMap() {
  return <div className="threat-map"><div className="map-grid" /><svg viewBox="0 0 600 500" role="img" aria-label="Animated network threat map"><defs><radialGradient id="glow"><stop stopColor="#5bc9ff" stopOpacity=".9" /><stop offset="1" stopColor="#5bc9ff" stopOpacity="0" /></radialGradient><linearGradient id="route" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#69c6ff" /><stop offset="1" stopColor="#ff4d5e" /></linearGradient></defs><circle cx="310" cy="242" r="120" fill="url(#glow)" opacity=".18" /><g stroke="#477084" strokeOpacity=".38" fill="none">{[[60,108,200,190],[200,190,310,242],[310,242,470,155],[310,242,440,350],[310,242,180,360],[180,360,70,280],[440,350,520,420],[470,155,545,80],[200,190,150,70]].map(([x1,y1,x2,y2], i) => <path key={i} d={`M${x1} ${y1}L${x2} ${y2}`} />)}</g><g stroke="url(#route)" strokeWidth="2" strokeDasharray="4 12" fill="none" opacity=".8"><path className="route-dash" d="M60 108L200 190L310 242L470 155L545 80" /><path className="route-dash route-delay" d="M70 280L180 360L310 242L440 350L520 420" /></g><g fill="#8de2ff">{[[60,108],[200,190],[310,242],[470,155],[545,80],[70,280],[180,360],[440,350],[520,420],[150,70]].map(([cx,cy], i) => <circle key={i} cx={cx} cy={cy} r={i === 2 ? 6 : 3} className={i === 2 ? "node-core" : "map-node"} />)}</g><circle cx="470" cy="155" r="10" fill="none" stroke="#ff4d5e" strokeWidth="2" className="alert-ring" /><circle cx="470" cy="155" r="19" fill="none" stroke="#ff4d5e" strokeOpacity=".3" className="alert-ring delay" /></svg><div className="map-coordinates">LAT 18.2° / LON 73.4°<br /><span>BLOCK 124,883,210</span></div></div>;
}

function FeatureCard({ number, title, description, action, accent }: { number: string; title: string; description: string; action: () => void; accent: string }) {
  return <button className={`feature-card feature-${accent}`} onClick={action}><span className="feature-number">{number}</span><span className="feature-icon"><Icon name={accent === "red" ? "scan" : accent === "blue" ? "activity" : "pulse"} /></span><strong>{title}</strong><p>{description}</p><span className="card-arrow">↗</span></button>;
}

function PageHeader({ eyebrow, title, subtitle, action }: { eyebrow: string; title: React.ReactNode; subtitle: string; action?: React.ReactNode }) {
  return <div className="page-header"><div><div className="section-kicker">{eyebrow}</div><h1>{title}</h1><p>{subtitle}</p></div>{action}</div>;
}

function Dashboard({ navigate }: { navigate: (path: string) => void }) {
  const [monitoring, setMonitoring] = useState(true);
  const [health, setHealth] = useState<"live" | "offline">("live");
  useEffect(() => { api.monitorStatus().then((data) => { setMonitoring(data.is_running); setHealth("live"); }).catch(() => setHealth("offline")); }, []);
  const toggle = async () => { try { if (monitoring) await api.stopMonitor(); else await api.startMonitor(); setMonitoring(!monitoring); } catch { setHealth("offline"); setMonitoring(!monitoring); } };
  const signals = [{ time: "14:42:08", title: "Capability duplication detected", target: "0x8a…c19 / vault.move:42", severity: "critical" as Severity }, { time: "14:38:51", title: "Policy gate blocked transaction", target: "0x4f…91e / 2.4 APT", severity: "high" as Severity }, { time: "14:31:22", title: "New module entered watchlist", target: "0x71…aa0 / liquidity_pool", severity: "medium" as Severity }, { time: "14:18:06", title: "Agent review completed", target: "Solana Trading Bot workflow", severity: "info" as Severity }];
  return <div className="page"><PageHeader eyebrow="COMMAND CENTER / OVERVIEW" title={<>The chain is <em>speaking.</em></>} subtitle="A live operational view of contract health, transaction risk, and response readiness." action={<div className="header-actions"><StatusPill tone={health === "live" ? "green" : "amber"}>{health === "live" ? "API LINKED" : "DEMO MODE"}</StatusPill><Button variant="secondary" onClick={toggle}>{monitoring ? "Pause monitor" : "Start monitor"} <span className={`toggle-dot ${monitoring ? "on" : ""}`} /></Button></div>} />
    <section className="posture-layout"><div className="posture-card panel"><div className="panel-top"><div><span className="panel-label">GLOBAL THREAT POSTURE</span><span className="muted">Last recalculated 8 sec ago</span></div><span className="spark-status"><i /> nominal</span></div><div className="posture-main"><div className="score-orbit"><div className="score-ring"><span>92</span><small>/100</small></div><div className="orbit orbit-a" /><div className="orbit orbit-b" /></div><div className="posture-copy"><span className="risk-label">PROTECTED</span><h2>Signal advantage maintained.</h2><p>All monitored surfaces are within your configured risk threshold. One high-confidence signal was resolved in the last hour.</p><button className="text-link blue-link" onClick={() => navigate("/transactions")}>View activity stream <Icon name="arrow" /></button></div></div><div className="posture-bars"><div><span>CONTRACTS</span><b>84</b><i><u style={{ width: "84%" }} /></i></div><div><span>TRANSACTIONS</span><b>96</b><i><u style={{ width: "96%" }} /></i></div><div><span>COMPLIANCE</span><b>91</b><i><u style={{ width: "91%" }} /></i></div></div></div><div className="mini-stack"><MetricCard label="ACTIVE WATCHERS" value="03" detail="addresses monitored" icon="activity" /><MetricCard label="OPEN SIGNALS" value="07" detail="2 require attention" icon="pulse" tone="red" /><MetricCard label="POLICY COVERAGE" value="98.4%" detail="across 12 policies" icon="shield" tone="blue" /></div></section>
    <section className="dashboard-grid"><div className="panel signal-panel"><div className="panel-top"><div><span className="panel-label">SIGNAL STREAM</span><span className="muted">Latest intelligence across your perimeter</span></div><button className="panel-link" onClick={() => navigate("/transactions")}>View all <Icon name="arrow" /></button></div><div className="signal-list">{signals.map((signal) => <div className="signal-row" key={signal.time}><span className={`signal-icon signal-${signal.severity}`}><Icon name={signal.severity === "info" ? "check" : "pulse"} /></span><div className="signal-detail"><strong>{signal.title}</strong><span>{signal.target}</span></div><time>{signal.time}</time><SeverityBadge severity={signal.severity} /></div>)}</div></div><div className="panel coverage-panel"><div className="panel-top"><div><span className="panel-label">PERIMETER COVERAGE</span><span className="muted">By chain surface</span></div></div><div className="coverage-chart"><div className="donut"><span>03<small>CHAINS</small></span></div><div className="coverage-legend"><span><i className="legend-blue" />Aptos <b>68%</b></span><span><i className="legend-violet" />Ethereum <b>21%</b></span><span><i className="legend-red" />Solana <b>11%</b></span></div></div><div className="coverage-foot"><span>Monitor capacity</span><b>72%</b><i><u style={{ width: "72%" }} /></i></div></div></section>
    <section className="bottom-cta"><div><span className="section-kicker">NEXT BEST ACTION</span><h3>Run a deep scan against your highest-value contract.</h3><p>Use static patterns plus specialist AI review to close the unknowns.</p></div><Button onClick={() => navigate("/scanner")}>Open scanner <Icon name="arrow" /></Button></section>
  </div>;
}

function MetricCard({ label, value, detail, icon, tone = "blue" }: { label: string; value: string; detail: string; icon: string; tone?: string }) {
  return <div className="metric-card panel"><div className={`metric-icon metric-${tone}`}><Icon name={icon} /></div><span className="panel-label">{label}</span><strong>{value}</strong><span className="muted">{detail}</span></div>;
}

function Scanner({ navigate }: { navigate: (path: string) => void }) {
  const [language, setLanguage] = useState("move");
  const [code, setCode] = useState(demoCode);
  const [result, setResult] = useState<CodeAnalysis | DemoAnalysis["vulnerabilities"] | null>(null);
  const [scanning, setScanning] = useState(false);
  const [offline, setOffline] = useState(false);
  const runScan = async () => { setScanning(true); try { setResult(await api.analyzeCode(code, language)); setOffline(false); } catch { setOffline(true); setResult({ analysis_id: "offline", timestamp: new Date().toISOString(), language, vulnerabilities: [{ type: "missing_authorization", severity: "critical", title: "Entry function lacks signer verification", description: "Static demo mode identified an externally callable state mutation without explicit authorization.", location: "Line 3", recommendation: "Require signer verification before mutating shared state.", confidence: 0.95 }], severity_counts: { critical: 1, high: 0, medium: 0, low: 0, info: 0 }, risk_score: { score: 88, level: "CRITICAL", description: "Risk score: 88/100" }, summary: "Demo scan found 1 critical vulnerability." }); } finally { setScanning(false); } };
  const loadDemo = () => { setCode(demoCode); setLanguage("move"); setResult(null); };
  const analysisVulns = result?.vulnerabilities ?? [];
  const score = result && "risk_score" in result ? result.risk_score.score : 0;
  return <div className="page"><PageHeader eyebrow="INTELLIGENCE / CONTRACT SCANNER" title={<>Find the <em>break</em> in the code.</>} subtitle="Pattern-based analysis across Move, Solidity, and Rust—grounded in line-level evidence and actionable fixes." action={<Button variant="secondary" onClick={() => navigate("/demo")}>Browse vulnerable samples <Icon name="arrow" /></Button>} />
    <div className="scanner-layout"><section className="panel editor-panel"><div className="editor-toolbar"><div className="language-tabs">{["move", "solidity", "rust"].map((item) => <button key={item} className={language === item ? "selected" : ""} onClick={() => setLanguage(item)}>{item === "move" ? "MOVE / APTOS" : item.toUpperCase()}</button>)}</div><button className="toolbar-link" onClick={loadDemo}>Load sample <span>↗</span></button></div><div className="editor-wrap"><div className="line-numbers">{code.split("\n").map((_, i) => <span key={i}>{String(i + 1).padStart(2, "0")}</span>)}</div><textarea value={code} onChange={(event) => setCode(event.target.value)} aria-label="Contract source code" spellCheck={false} /></div><div className="editor-footer"><span><i className="saved-dot" />Local workspace</span><span>{code.length.toLocaleString()} chars · {code.split("\n").length} lines</span></div><div className="scan-actions"><Button onClick={runScan} disabled={scanning || !code.trim()}>{scanning ? <><span className="spinner" />Analyzing…</> : <><Icon name="scan" />Run deep scan</>}</Button><span className="scan-note">Static analysis is safe to run on untrusted code.</span></div></section><section className="scan-result panel">{!result && !scanning ? <EmptyState title="Awaiting a signal" message="Paste source or load a sample. Your first finding will appear here with evidence and remediation." action={<Button variant="ghost" onClick={loadDemo}>Load vulnerable sample</Button>} /> : scanning ? <div className="scan-progress"><div className="progress-orb"><span /></div><span className="section-kicker">ANALYZING SOURCE</span><h3>Following the execution path…</h3><div className="progress-steps"><span className="done">Tokenizing source</span><span className="done">Matching threat patterns</span><span>Scoring impact surface</span><span>Building remediation path</span></div></div> : <><div className="result-header"><div><span className="panel-label">SCAN COMPLETE {offline && "· OFFLINE DEMO"}</span><h2>{score}<small>/100</small></h2><SeverityBadge severity={result && "risk_score" in result ? result.risk_score.level : "critical"} /></div><div className={`risk-emblem risk-${score >= 80 ? "critical" : "low"}`}><Icon name="shield" /><span>{score >= 80 ? "ACTION" : "CLEAR"}</span></div></div><div className="result-summary">{result?.summary}</div><div className="finding-list">{analysisVulns.length ? analysisVulns.map((finding, i) => <Finding key={`${finding.title}-${i}`} finding={finding} />) : <EmptyState title="No active findings" message="No known static patterns matched this source." />}</div></>}</section></div>
  </div>;
}

function Finding({ finding }: { finding: { title: string; severity: Severity; description: string; location?: string; recommendation?: string; confidence: number } }) {
  const [open, setOpen] = useState(false);
  return <div className={`finding finding-${finding.severity}`}><button className="finding-head" onClick={() => setOpen(!open)}><SeverityBadge severity={finding.severity} /><span><strong>{finding.title}</strong><small>{finding.location ?? "Pattern match"} · {Math.round(finding.confidence * 100)}% confidence</small></span><span className="finding-toggle">{open ? "−" : "+"}</span></button>{open && <div className="finding-body"><p>{finding.description}</p>{finding.recommendation && <div className="recommendation"><span>RECOMMENDED FIX</span><p>{finding.recommendation}</p></div>}</div>}</div>;
}

const fallbackTransactions: Transaction[] = [
  { hash: "0x4f8d…91e2", version: 124883210, sender: "0x8a1c…c19d", type: "user_transaction", success: true, gas_used: 1820, timestamp: new Date(Date.now() - 1000 * 60 * 2).toISOString() },
  { hash: "0xb728…0a42", version: 124883044, sender: "0x71ad…aa01", type: "user_transaction", success: false, gas_used: 944, timestamp: new Date(Date.now() - 1000 * 60 * 8).toISOString() },
  { hash: "0x0ec1…f33a", version: 124882980, sender: "0x4f22…91e2", type: "user_transaction", success: true, gas_used: 2201, timestamp: new Date(Date.now() - 1000 * 60 * 16).toISOString() },
];

function Transactions() {
  const [address, setAddress] = useState("0x8a1c…c19d");
  const [transactions, setTransactions] = useState<Transaction[]>(fallbackTransactions);
  const [selected, setSelected] = useState<Transaction | null>(null);
  const [analysis, setAnalysis] = useState<TransactionAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [offline, setOffline] = useState(true);
  const load = async () => { setLoading(true); try { setTransactions(await api.getTransactions(address)); setOffline(false); } catch { setTransactions(fallbackTransactions); setOffline(true); } finally { setLoading(false); } };
  const inspect = async (tx: Transaction) => { setSelected(tx); setAnalysis(null); try { setAnalysis(await api.analyzeTransaction(tx.hash)); } catch { setAnalysis({ transaction: tx, compliance: { passed: tx.success, policies_checked: 12, violations: tx.success ? [] : [{ policy_name: "Transaction success", policy_type: "execution", severity: "high", message: "Transaction reverted before state finalization.", details: {} }] }, risk_score: { score: tx.success ? 12 : 78, level: tx.success ? "low" : "high", breakdown: {}, factors: [], recommendations: [] } }); } };
  return <div className="page"><PageHeader eyebrow="OPERATIONS / TRANSACTION WATCH" title={<>Keep the chain<br /><em>accountable.</em></>} subtitle="Trace live activity, apply policy gates, and move from a transaction hash to a decision in seconds." action={<StatusPill tone={offline ? "amber" : "green"}>{offline ? "DEMO STREAM" : "LIVE STREAM"}</StatusPill>} />
    <section className="monitor-bar panel"><div className="monitor-input"><span className="input-icon">@</span><input value={address} onChange={(e) => setAddress(e.target.value)} aria-label="Address to monitor" /><button onClick={load} disabled={loading}>{loading ? "…" : "Load activity"} <Icon name="arrow" /></button></div><div className="monitor-state"><span className="live-pulse" />Monitoring <strong>3 addresses</strong><button className="tiny-link" onClick={() => void load()}>refresh</button></div></section>
    <section className="transaction-layout"><div className="panel tx-table-panel"><div className="panel-top"><div><span className="panel-label">ACTIVITY TIMELINE</span><span className="muted">{transactions.length} transactions in current window</span></div><button className="filter-button">ALL TYPES⌄</button></div><div className="tx-table"><div className="tx-header"><span>TRANSACTION</span><span>ORIGIN</span><span>GAS / STATUS</span><span>TIME</span></div>{transactions.map((tx) => <button className={`tx-row ${selected?.hash === tx.hash ? "tx-selected" : ""}`} key={tx.hash} onClick={() => void inspect(tx)}><span className="tx-hash"><i className={tx.success ? "success" : "failed"} />{tx.hash}</span><span>{tx.sender}</span><span><b>{tx.gas_used.toLocaleString()}</b> <SeverityBadge severity={tx.success ? "low" : "high"} /></span><span>{tx.timestamp ? relativeTime(tx.timestamp) : "—"} <Icon name="arrow" /></span></button>)}</div></div><aside className="panel tx-aside"><div className="panel-top"><span className="panel-label">RISK ROUTING</span><StatusPill tone="green">AUTOMATED</StatusPill></div><div className="route-meter"><span>PASS RATE</span><strong>96.8%</strong><i><u style={{ width: "96.8%" }} /></i></div><div className="route-item"><span className="route-icon green">✓</span><div><strong>Policy gates</strong><small>12 active controls</small></div><b>ONLINE</b></div><div className="route-item"><span className="route-icon blue">⌁</span><div><strong>Anomaly model</strong><small>Last trained 2h ago</small></div><b>READY</b></div><div className="route-item"><span className="route-icon red">!</span><div><strong>Escalation queue</strong><small>2 signals waiting</small></div><b>2 OPEN</b></div></aside></section>
    {selected && <TransactionDrawer tx={selected} analysis={analysis} onClose={() => setSelected(null)} />}
  </div>;
}

function TransactionDrawer({ tx, analysis, onClose }: { tx: Transaction; analysis: TransactionAnalysis | null; onClose: () => void }) {
  return <div className="drawer-backdrop" onClick={onClose}><aside className="transaction-drawer" onClick={(e) => e.stopPropagation()}><div className="drawer-header"><div><span className="panel-label">TRANSACTION DETAIL</span><h2>{tx.hash}</h2></div><button className="close-button" onClick={onClose} aria-label="Close transaction detail"><Icon name="close" /></button></div>{analysis ? <><div className="drawer-score"><div><span className="panel-label">RISK SCORE</span><strong>{analysis.risk_score.score}<small>/100</small></strong></div><SeverityBadge severity={analysis.risk_score.level} /></div><div className="timeline"><TimelineItem title="Transaction observed" detail={`${tx.sender} · version ${tx.version}`} done /><TimelineItem title="Policy evaluation" detail={`${analysis.compliance.policies_checked} controls checked`} done /><TimelineItem title={analysis.compliance.passed ? "Cleared for settlement" : "Routed to escalation"} detail={analysis.compliance.passed ? "No blocking violations found" : `${analysis.compliance.violations.length} policy violation(s)`} done={analysis.compliance.passed} alert={!analysis.compliance.passed} /></div>{analysis.compliance.violations.length > 0 && <div className="drawer-violations">{analysis.compliance.violations.map((violation) => <div key={violation.policy_name}><SeverityBadge severity={violation.severity} /><p><strong>{violation.policy_name}</strong>{violation.message}</p></div>)}</div>}</> : <div className="drawer-loading"><span className="spinner" />Running policy and anomaly checks…</div>}</aside></div>;
}

function TimelineItem({ title, detail, done, alert = false }: { title: string; detail: string; done: boolean; alert?: boolean }) {
  return <div className={`timeline-item ${done ? "timeline-done" : ""} ${alert ? "timeline-alert" : ""}`}><span>{alert ? "!" : done ? "✓" : "·"}</span><div><strong>{title}</strong><small>{detail}</small></div></div>;
}

function relativeTime(date: string) { const diff = Math.max(0, Date.now() - new Date(date).getTime()); const minutes = Math.floor(diff / 60000); return minutes < 1 ? "now" : `${minutes}m ago`; }

function Agents() {
  const remote = useRemote(async () => (await api.listAgents()).agents, fallbackAgents);
  const [active, setActive] = useState<Agent>(fallbackAgents[0]);
  const [message, setMessage] = useState("");
  const [conversation, setConversation] = useState<Array<{ role: "user" | "agent"; body: string }>>([{ role: "agent", body: "Perimeter online. Give me a contract, transaction, or threat pattern to investigate." }]);
  const [sending, setSending] = useState(false);
  const send = async (event: React.FormEvent) => { event.preventDefault(); if (!message.trim()) return; const prompt = message.trim(); setMessage(""); setConversation((current) => [...current, { role: "user", body: prompt }]); setSending(true); try { const result = await api.chat(active.id, prompt); setConversation((current) => [...current, { role: "agent", body: result.message }]); } catch { setConversation((current) => [...current, { role: "agent", body: "The specialist is in fallback mode. Run a static contract scan while the intelligence link reconnects, then bring the finding back here for context." }]); } finally { setSending(false); } };
  return <div className="page"><PageHeader eyebrow="INTELLIGENCE / AGENT DESK" title={<>A second set<br />of <em>expert eyes.</em></>} subtitle="Six focused agents. One shared context. Ask the right specialist, then carry its reasoning into action." action={<StatusPill tone={remote.error ? "amber" : "green"}>{remote.error ? "FALLBACK READY" : "6 AGENTS ONLINE"}</StatusPill>} /><div className="agent-layout"><section className="agent-roster"><div className="panel-top"><span className="panel-label">SPECIALISTS</span><span className="muted">Select a lens</span></div>{remote.data.map((agent) => <button key={agent.id} className={`agent-card ${active.id === agent.id ? "agent-selected" : ""}`} onClick={() => { setActive(agent); setConversation([{ role: "agent", body: `${agent.name} online. ${agent.description} What should I examine?` }]); }} style={{ "--agent-color": agent.color } as React.CSSProperties}><span className="agent-avatar">{agent.icon}</span><span><strong>{agent.name.replace(/^.\s/, "")}</strong><small>{agent.description}</small></span><span className="agent-arrow">↗</span></button>)}</section><section className="panel chat-panel"><div className="chat-header"><div className="chat-agent-avatar">{active.icon}</div><div><span className="panel-label">{active.name.replace(/^.\s/, "").toUpperCase()}</span><span className="muted">{active.capabilities.join(" · ")}</span></div><StatusPill tone="green">READY</StatusPill></div><div className="chat-messages">{conversation.map((item, i) => <div className={`chat-message ${item.role}`} key={`${item.role}-${i}`}><span className="message-avatar">{item.role === "agent" ? active.icon : "YOU"}</span><div><p>{item.body}</p><small>{item.role === "agent" ? "CHAIN SENTINEL INTELLIGENCE" : "JUST NOW"}</small></div></div>)}</div><form className="chat-input" onSubmit={send}><input value={message} onChange={(e) => setMessage(e.target.value)} placeholder={`Ask ${active.name.replace(/^.\s/, "")} anything…`} aria-label="Message agent" /><button type="submit" disabled={sending || !message.trim()} aria-label="Send message">{sending ? <span className="spinner" /> : <Icon name="arrow" />}</button></form><div className="chat-suggestions"><span>Try:</span>{["What is the highest-risk pattern?", "Write a remediation plan", "Check this for access control"].map((item) => <button key={item} onClick={() => setMessage(item)}>{item}</button>)}</div></section></div></div>;
}

function Workflows() {
  const remote = useRemote(async () => (await api.listWorkflows()).workflows, fallbackWorkflows);
  const [running, setRunning] = useState("");
  const [message, setMessage] = useState("");
  const execute = async (workflow: Workflow) => { setRunning(workflow.id); setMessage(""); try { const result = await api.executeWorkflow(workflow.id); setMessage(result.success ? "Workflow execution accepted by On-Demand.io." : result.error ?? "Workflow returned an error."); } catch { setMessage("API offline — execution is staged locally and ready to retry."); } finally { setRunning(""); } };
  return <div className="page"><PageHeader eyebrow="AUTOMATION / WORKFLOW CONTROL" title={<>Turn insight<br />into <em>motion.</em></>} subtitle="Pre-built, multi-step automations that carry a decision from signal to execution." action={<StatusPill tone={remote.error ? "amber" : "green"}>{remote.error ? "LOCAL DEFINITIONS" : "ON-DEMAND LINKED"}</StatusPill>} /><section className="workflow-hero panel"><div className="workflow-copy"><div className="workflow-icon">⌁</div><span className="section-kicker">FEATURED WORKFLOW</span><h2>Solana Trading Bot</h2><p>Screen the market, validate signals, and prepare the strongest opportunities for an informed swap.</p><div className="workflow-meta"><span><i />5 steps</span><span><i />On-demand automation</span><span><i />Human approval ready</span></div><Button onClick={() => remote.data[0] && void execute(remote.data[0])} disabled={!!running}>{running ? <><span className="spinner" />Running sequence…</> : <><Icon name="play" />Activate workflow</>}</Button>{message && <div className="inline-message">{message}</div>}</div><div className="workflow-steps">{(remote.data[0]?.steps ?? fallbackWorkflows[0].steps).map((step, i) => <div className="workflow-step" key={step.agent}><span className="step-number">0{i + 1}</span><span className="step-icon">{step.icon}</span><div><strong>{step.agent}</strong><small>{step.task}</small></div>{i < 4 && <span className="step-line" />}</div>)}</div></section><section className="section-heading"><div><div className="section-kicker">AVAILABLE RUNBOOKS</div><h2>Every action has a path.</h2></div><span className="muted">{remote.data.length} active definitions</span></section><div className="runbook-grid">{remote.data.map((workflow) => <div className="runbook-card panel" key={workflow.id}><span className="runbook-icon">{workflow.icon}</span><span className="panel-label">RUNBOOK / {workflow.trigger_type.toUpperCase()}</span><h3>{workflow.name.replace(/^.\s/, "")}</h3><p>{workflow.tagline}</p><button className="panel-link" onClick={() => void execute(workflow)}>Run now <Icon name="arrow" /></button></div>)}</div></div>;
}

function Compliance() {
  const remote = useRemote(() => api.listPolicies(), []);
  const [sender, setSender] = useState("0x8a1c…c19d");
  const [value, setValue] = useState("2400");
  const [result, setResult] = useState<ComplianceResult | null>(null);
  const [checking, setChecking] = useState(false);
  const check = async (event: React.FormEvent) => { event.preventDefault(); setChecking(true); try { setResult(await api.checkCompliance({ sender, value: Number(value) || 0, gas_used: 1820 })); } catch { setResult({ passed: Number(value) < 10000, policies_checked: remote.data.length || 12, violations: Number(value) >= 10000 ? [{ policy_name: "Transaction value ceiling", policy_type: "value_limit", severity: "high", message: "Value exceeds configured threshold.", details: {} }] : [] }); } finally { setChecking(false); } };
  const policies = remote.data.length ? remote.data : [
    { name: "Transaction value ceiling", policy_type: "value_limit", severity: "high" as Severity, description: "Block transfers above the configured value threshold.", enabled: true, config: { max_value: 1000000000000 } },
    { name: "Blocked address screening", policy_type: "blocked_address", severity: "critical" as Severity, description: "Reject interactions with sanctioned or blocked addresses.", enabled: true, config: {} },
    { name: "Gas anomaly guard", policy_type: "gas_limit", severity: "medium" as Severity, description: "Flag unusual gas consumption before settlement.", enabled: true, config: { max_gas: 100000 } },
    { name: "Payload allowlist", policy_type: "payload", severity: "high" as Severity, description: "Only permit known entry functions and payload shapes.", enabled: false, config: {} },
  ];
  return <div className="page"><PageHeader eyebrow="GOVERNANCE / COMPLIANCE OPS" title={<>Make every<br />transaction <em>defensible.</em></>} subtitle="Turn policy from a static document into a live gate—observable, explainable, and ready for audit." action={<StatusPill tone="green">12 POLICIES ACTIVE</StatusPill>} /><section className="compliance-layout"><div className="panel compliance-check"><div className="panel-top"><div><span className="panel-label">LIVE POLICY CHECK</span><span className="muted">Evaluate a transaction before it settles</span></div><span className="secure-lock">⌑ encrypted</span></div><form onSubmit={check}><label>ORIGIN ADDRESS<input value={sender} onChange={(e) => setSender(e.target.value)} /></label><label>TRANSFER VALUE <span className="unit">OCTAS</span><input value={value} onChange={(e) => setValue(e.target.value)} type="number" min="0" /></label><label>PAYLOAD NOTE <span className="optional">OPTIONAL</span><input placeholder="e.g. 0x1::coin::transfer" /></label><Button type="submit" disabled={checking}>{checking ? <><span className="spinner" />Evaluating…</> : <><Icon name="shield" />Evaluate transaction</>}</Button></form>{result && <div className={`compliance-result ${result.passed ? "passed" : "blocked"}`}><span className="result-check">{result.passed ? "✓" : "!"}</span><div><strong>{result.passed ? "Transaction cleared" : "Transaction blocked"}</strong><p>{result.passed ? `${result.policies_checked} policies passed with no violations.` : `${result.violations.length} violation(s) require review before settlement.`}</p></div></div>}</div><div className="panel policy-panel"><div className="panel-top"><div><span className="panel-label">POLICY REGISTRY</span><span className="muted">{policies.length} controls configured</span></div><button className="panel-link" onClick={() => void remote.reload()}>Sync <Icon name="arrow" /></button></div><div className="policy-list">{policies.map((policy) => <div className="policy-row" key={policy.name}><span className={`policy-toggle ${policy.enabled ? "enabled" : ""}`} onClick={() => { void api.togglePolicy(policy.name).then((updated) => remote.setData((current) => current.map((item) => item.name === policy.name ? { ...item, enabled: updated.enabled } : item))).catch(() => undefined); }} role="switch" aria-checked={policy.enabled} tabIndex={0} /><div><strong>{policy.name}</strong><small>{policy.description}</small></div><SeverityBadge severity={policy.severity} /></div>)}</div></div></section><section className="compliance-foot"><div className="compliance-stat"><span className="panel-label">POLICY PASS RATE</span><strong>98.6%</strong><span>+2.4% from last week</span></div><div className="compliance-stat"><span className="panel-label">AUDIT READINESS</span><strong>HIGH</strong><span>Evidence trail complete</span></div><div className="compliance-stat"><span className="panel-label">BLOCKED THIS MONTH</span><strong>47</strong><span>Saved exposure: 18.4k APT</span></div></section></div>;
}

function Demo() {
  const remote = useRemote(async () => (await api.listDemos()).contracts, fallbackDemos);
  const [active, setActive] = useState<DemoContract>(fallbackDemos[0]);
  const [analysis, setAnalysis] = useState<DemoAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const run = async (demo: DemoContract = active) => { setActive(demo); setLoading(true); try { setAnalysis(await api.analyzeDemo(demo.name)); } catch { setAnalysis(null); } finally { setLoading(false); } };
  return <div className="page"><PageHeader eyebrow="LAB / CONTROLLED DEMONSTRATION" title={<>See the signal<br />become <em>certainty.</em></>} subtitle="Intentionally vulnerable contracts. Real detection logic. A safe way to understand how Sentinel thinks." action={<StatusPill tone="amber">CONTROLLED ENVIRONMENT</StatusPill>} /><div className="demo-layout"><section className="demo-picker"><div className="panel-top"><div><span className="panel-label">VULNERABLE CATALOG</span><span className="muted">Choose a specimen</span></div></div>{remote.data.map((demo) => <button className={`demo-card ${active.name === demo.name ? "active" : ""}`} key={demo.name} onClick={() => void run(demo)}><span className="demo-visual">{demo.name === "insecure_dex" ? "◈" : demo.name === "risky_nft" ? "◇" : "⬡"}</span><span><strong>{demo.name.replaceAll("_", " ")}</strong><small>{demo.description}</small></span><span className="demo-count">{demo.vulnerability_count}<small>findings</small></span></button>)}</section><section className="panel demo-result">{loading ? <div className="scan-progress"><div className="progress-orb"><span /></div><span className="section-kicker">RUNNING DEMO ANALYSIS</span><h3>Exposing the attack surface…</h3></div> : analysis ? <><div className="demo-result-top"><div><span className="panel-label">ANALYSIS / {analysis.contract_name.toUpperCase()}</span><h2>{analysis.risk_score.score}<small>/100</small></h2><SeverityBadge severity={analysis.risk_score.level} /></div><div className="demo-stat-block"><span>FINDINGS</span><strong>{analysis.vulnerabilities.vulnerabilities.length}</strong><span className="finding-counts"><b>{analysis.vulnerabilities.critical_count} C</b> {analysis.vulnerabilities.high_count} H · {analysis.vulnerabilities.medium_count} M</span></div></div><p className="demo-description">{analysis.description}</p><div className="finding-list">{analysis.vulnerabilities.vulnerabilities.map((finding, i) => <Finding key={`${finding.title}-${i}`} finding={finding} />)}</div><button className="source-toggle" onClick={() => { if (analysis.source_code) navigator.clipboard?.writeText(analysis.source_code); }}>Copy source to clipboard ↗</button></> : <EmptyState title="Pick a specimen" message="Each sample contains intentional vulnerabilities from the supported contract patterns." action={<Button onClick={() => void run()}>Analyze {active.name.replaceAll("_", " ")}</Button>} />}</section></div></div>;
}

function Market() {
  const remote = useRemote(() => api.getMarket(), { tokens: [], global_market_cap: 0, total_volume_24h: 0, btc_dominance: 0, last_updated: "" } satisfies MarketData);
  const tokens = remote.data.tokens.length ? remote.data.tokens : [{ symbol: "APT", name: "Aptos", price: 8.41, price_change_percentage_24h: 4.82, market_cap: 4.2e9, volume_24h: 182e6 }, { symbol: "ETH", name: "Ethereum", price: 3421, price_change_percentage_24h: 2.14, market_cap: 4.1e11, volume_24h: 18.2e9 }, { symbol: "SOL", name: "Solana", price: 182.4, price_change_percentage_24h: -1.08, market_cap: 8.8e10, volume_24h: 3.4e9 }] satisfies MarketData["tokens"];
  return <div className="page"><PageHeader eyebrow="SIGNALS / MARKET INTELLIGENCE" title={<>Context changes<br />the <em>risk picture.</em></>} subtitle="Market conditions shape on-chain exposure. Keep the broader signal in view while Sentinel watches the code." action={<StatusPill tone={remote.error ? "amber" : "green"}>{remote.error ? "CACHED SIGNALS" : "COINGECKO LINKED"}</StatusPill>} /><section className="market-overview"><MetricCard label="GLOBAL MARKET CAP" value={formatMoney(remote.data.global_market_cap || 2.31e12)} detail="24h ecosystem view" icon="activity" /><MetricCard label="24H VOLUME" value={formatMoney(remote.data.total_volume_24h || 89.4e9)} detail="Across tracked assets" icon="pulse" tone="blue" /><MetricCard label="BTC DOMINANCE" value={`${(remote.data.btc_dominance || 53.8).toFixed(1)}%`} detail="Market concentration" icon="grid" tone="violet" /></section><section className="panel market-panel"><div className="panel-top"><div><span className="panel-label">TRACKED ASSETS</span><span className="muted">Supported network signals</span></div><button className="panel-link" onClick={() => void remote.reload()}>Refresh prices <Icon name="arrow" /></button></div><div className="asset-grid">{tokens.map((token) => <div className="asset-card" key={token.symbol}><div className="asset-icon">{token.symbol.slice(0, 1)}</div><div><strong>{token.symbol}</strong><small>{token.name}</small></div><span className="asset-price">${token.price.toLocaleString(undefined, { maximumFractionDigits: token.price > 100 ? 0 : 2 })}</span><span className={token.price_change_percentage_24h >= 0 ? "positive" : "negative"}>{token.price_change_percentage_24h >= 0 ? "+" : ""}{token.price_change_percentage_24h.toFixed(2)}%</span><div className="micro-chart"><i /><i /><i /><i /><i /><i /><i /></div></div>)}</div></section></div>;
}

function formatMoney(value: number) { if (value >= 1e12) return `$${(value / 1e12).toFixed(2)}T`; if (value >= 1e9) return `$${(value / 1e9).toFixed(1)}B`; if (value >= 1e6) return `$${(value / 1e6).toFixed(1)}M`; return `$${value.toLocaleString()}`; }

function App() {
  const { route, navigate } = useRoute();
  if (route === "/") return <Landing navigate={navigate} />;
  let page: React.ReactNode;
  if (route === "/dashboard") page = <Dashboard navigate={navigate} />;
  else if (route === "/scanner") page = <Scanner navigate={navigate} />;
  else if (route === "/transactions") page = <Transactions />;
  else if (route === "/agents") page = <Agents />;
  else if (route === "/workflows") page = <Workflows />;
  else if (route === "/compliance") page = <Compliance />;
  else if (route === "/demo") page = <Demo />;
  else if (route === "/market") page = <Market />;
  else page = <Dashboard navigate={navigate} />;
  return <Layout route={route} navigate={navigate}>{page}</Layout>;
}

createRoot(document.getElementById("root")!).render(<App />);
