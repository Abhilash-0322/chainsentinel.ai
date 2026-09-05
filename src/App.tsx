import { useEffect, useMemo, useState, type ReactNode } from 'react'
import {
  Activity, ArrowUpRight, Bot, Check, ChevronRight, CircleAlert, Code2,
  Command, FileCode2, GitBranch, Hexagon, LayoutDashboard, LockKeyhole,
  Menu, Play, Plus, Radar, RefreshCw, Search, Send, ShieldCheck, SlidersHorizontal,
  Sparkles, Terminal, Upload, Users, Workflow, X, Zap,
} from 'lucide-react'

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000'
type View = 'overview' | 'scanner' | 'monitor' | 'agents' | 'workflows' | 'compliance'
type Finding = { title: string; severity: string; description: string; location: string; recommendation: string }

const demoFindings: Finding[] = [
  { title: 'Entry function without signer', severity: 'critical', description: 'An externally callable entry point mutates token state without proving caller authority.', location: 'vulnerable_token.move · L42', recommendation: 'Require &signer and assert the expected capability before mutating state.' },
  { title: 'Capability with copy ability', severity: 'high', description: 'AdminCapability can be duplicated, defeating capability-based access control.', location: 'vulnerable_token.move · L18', recommendation: "Remove the 'copy' ability and keep capabilities linear." },
  { title: 'Global state mutation', severity: 'medium', description: 'Mutable global storage is accessed without an explicit policy boundary.', location: 'vulnerable_token.move · L61', recommendation: 'Constrain mutation behind an authenticated module boundary.' },
]

const source = `module 0x1::vault {
  struct AdminCapability has key, store, copy {}
  public entry fun mint_to_anyone(recipient: address, amount: u64) {
    let vault = borrow_global_mut<Vault>(@vault);
    vault.total = vault.total + amount;
  }
  public fun withdraw(amount: u64) acquires Vault {
    let vault = borrow_global_mut<Vault>(@vault);
    coin::withdraw(vault, amount);
  }
}`

const nav: { id: View; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Command center', icon: LayoutDashboard },
  { id: 'scanner', label: 'Contract scanner', icon: Code2 },
  { id: 'monitor', label: 'Risk monitor', icon: Activity },
  { id: 'agents', label: 'AI operators', icon: Bot },
  { id: 'workflows', label: 'Workflows', icon: Workflow },
  { id: 'compliance', label: 'Compliance', icon: ShieldCheck },
]

function App() {
  const [view, setView] = useState<View>('overview')
  const [mobileNav, setMobileNav] = useState(false)
  const [online, setOnline] = useState<boolean | null>(null)
  const [scan, setScan] = useState<{ score: number; findings: Finding[] } | null>(null)
  const [scanning, setScanning] = useState(false)
  const [language, setLanguage] = useState('move')
  const [address, setAddress] = useState('0x7f2a...a91c')
  const [query, setQuery] = useState('')

  useEffect(() => {
    fetch(`${API}/api/health`, { signal: AbortSignal.timeout(1800) }).then(() => setOnline(true)).catch(() => setOnline(false))
  }, [])

  const runScan = async () => {
    setScanning(true)
    try {
      const response = await fetch(`${API}/api/contracts/analyze-code`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code: source, language }) })
      if (!response.ok) throw new Error('API unavailable')
      const data = await response.json()
      setScan({ score: data.risk_score?.score ?? 84, findings: data.vulnerabilities ?? demoFindings })
      setOnline(true)
    } catch {
      setOnline(false)
      await new Promise(resolve => setTimeout(resolve, 650))
      setScan({ score: language === 'solidity' ? 92 : 84, findings: demoFindings })
    } finally { setScanning(false) }
  }

  const navigate = (next: View) => { setView(next); setMobileNav(false) }
  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNav ? 'is-open' : ''}`}>
        <div className="brand"><span className="brand-mark"><Hexagon size={20} strokeWidth={2.5} /></span><span>chain<span>sentinel</span><sup>.ai</sup></span></div>
        <div className="workspace-switcher"><span className="workspace-dot" /> Atlas Protocol <ChevronRight size={14} /></div>
        <p className="eyebrow sidebar-label">Workspace</p>
        <nav>{nav.map(item => { const Icon = item.icon; return <button key={item.id} className={view === item.id ? 'active' : ''} onClick={() => navigate(item.id)}><Icon size={17} />{item.label}{item.id === 'monitor' && <span className="nav-live" />}</button> })}</nav>
        <div className="sidebar-bottom"><div className="network"><span className="pulse" /> Aptos testnet <span className="network-status">LIVE</span></div><button className="user-chip"><span className="avatar">AM</span><span><b>Abhilash M.</b><small>Owner</small></span><SlidersHorizontal size={15} /></button></div>
      </aside>
      <main className="main">
        <header className="topbar"><button className="mobile-menu" onClick={() => setMobileNav(!mobileNav)} aria-label="Toggle navigation">{mobileNav ? <X /> : <Menu />}</button><div className="breadcrumbs"><span>Atlas Protocol</span><ChevronRight size={14} /><b>{nav.find(item => item.id === view)?.label}</b></div><div className="top-actions"><button className="icon-button" aria-label="Search"><Search size={17} /></button><button className="command-button"><Command size={14} /> K <span>Search</span></button><div className="status-pill"><span className={`status-dot ${online === false ? 'offline' : ''}`} /> {online === false ? 'Demo mode' : 'Systems nominal'}</div></div></header>
        {view === 'overview' && <Overview navigate={navigate} />}
        {view === 'scanner' && <Scanner language={language} setLanguage={setLanguage} scan={scan} scanning={scanning} runScan={runScan} source={source} />}
        {view === 'monitor' && <Monitor address={address} setAddress={setAddress} query={query} setQuery={setQuery} />}
        {view === 'agents' && <Agents />}
        {view === 'workflows' && <Workflows />}
        {view === 'compliance' && <Compliance />}
      </main>
    </div>
  )
}

function PageIntro({ kicker, title, body, action }: { kicker: string; title: ReactNode; body: string; action?: ReactNode }) {
  return <div className="page-intro"><div><p className="eyebrow">{kicker}</p><h1>{title}</h1><p className="lede">{body}</p></div>{action}</div>
}

function Overview({ navigate }: { navigate: (view: View) => void }) {
  const metrics = [{ label: 'Contracts screened', value: '1,248', change: '+18.4%', icon: FileCode2 }, { label: 'Risk events caught', value: '86', change: 'last 30 days', icon: CircleAlert }, { label: 'Assets monitored', value: '$42.8M', change: '+6.2%', icon: Radar }]
  return <div className="content">
    <PageIntro kicker="Saturday / 05 Sep 2026" title={<>Make the dangerous<br /><em>legible.</em></>} body="ChainSentinel turns onchain complexity into an operating system for security, risk, and compliance teams." action={<button className="button button-dark" onClick={() => navigate('scanner')}><Play size={15} /> Run a scan <ArrowUpRight size={15} /></button>} />
    <section className="hero-panel"><div className="hero-copy"><span className="signal-tag"><span className="pulse" /> Threat surface / 24h</span><h2>Your protocol, under a clearer lens.</h2><p>Detect weak authorization, anomalous transactions, and policy drift before they become an incident.</p><div className="hero-actions"><button className="button button-red" onClick={() => navigate('scanner')}>Scan a contract <ArrowUpRight size={15} /></button><button className="text-button" onClick={() => navigate('monitor')}>Open live monitor <ChevronRight size={15} /></button></div></div><div className="orbit-art"><div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="orbit-core"><LockKeyhole size={22} /><small>risk engine</small></div><span className="orbit-label label-one">policy</span><span className="orbit-label label-two">anomaly</span><span className="orbit-label label-three">intent</span></div></section>
    <div className="metrics-grid">{metrics.map(({ label, value, change, icon: Icon }) => <div className="metric-card" key={label}><div className="metric-icon"><Icon size={17} /></div><p>{label}</p><strong>{value}</strong><small className={change.startsWith('+') ? 'positive' : ''}>{change}</small></div>)}</div>
    <section className="split-grid"><div className="card activity-card"><div className="card-heading"><div><p className="eyebrow">Signal feed</p><h3>What needs your attention</h3></div><button className="icon-button"><RefreshCw size={15} /></button></div>{[['CRITICAL', 'Unprotected mint function detected', 'vulnerable_token.move', '2m ago'], ['HIGH', 'Unusual withdrawal pattern', '0x7f2a...a91c', '18m ago'], ['MEDIUM', 'Policy threshold exceeded', 'Atlas Protocol', '43m ago']].map(([severity, title, target, time]) => <div className="feed-row" key={title}><span className={`severity ${severity.toLowerCase()}`}>{severity}</span><div><b>{title}</b><small>{target}</small></div><time>{time}</time><ChevronRight size={15} /></div>)}</div><div className="card posture-card"><div className="card-heading"><div><p className="eyebrow">Protocol posture</p><h3>Attention index</h3></div><span className="trend">↗ 12.8%</span></div><div className="score-ring"><div><strong>72</strong><small>/ 100</small></div></div><p className="posture-note"><span className="pulse red" /> <b>Elevated.</b> Three issues require review before your next deploy.</p><button className="button button-outline full" onClick={() => navigate('scanner')}>Review findings <ArrowUpRight size={14} /></button></div></section>
  </div>
}

function Scanner({ language, setLanguage, scan, scanning, runScan, source }: { language: string; setLanguage: (s: string) => void; scan: { score: number; findings: Finding[] } | null; scanning: boolean; runScan: () => void; source: string }) {
  return <div className="content"><PageIntro kicker="Analysis / Static + behavioral" title={<>Find the flaw<br /><em>before the exploit.</em></>} body="Paste or upload source and get a defensible risk narrative across Move, Solidity, and Rust." action={<button className="button button-dark" onClick={runScan}><Upload size={15} /> Upload contract</button>} />
    <div className="scanner-toolbar"><div className="segmented">{['move', 'solidity', 'rust'].map(item => <button className={language === item ? 'selected' : ''} onClick={() => setLanguage(item)} key={item}>{item === 'move' ? 'Move / Aptos' : item === 'solidity' ? 'Solidity / EVM' : 'Rust / Solana'}</button>)}</div><span className="toolbar-note"><Zap size={14} /> Pattern engine + AI review</span></div>
    <section className="scanner-layout"><div className="editor-card"><div className="editor-head"><span><span className="file-dot" /> vault.{language === 'solidity' ? 'sol' : language === 'rust' ? 'rs' : 'move'}</span><span>Read only</span></div><div className="code-editor">{source.split('\n').map((line, index) => <div className="code-line" key={`${line}-${index}`}><span>{String(index + 1).padStart(2, '0')}</span><code className={line.includes('public entry') || line.includes('copy') || line.includes('borrow_global') ? 'highlight-line' : ''}>{line || ' '}</code></div>)}</div><div className="editor-foot"><span><Check size={14} /> Source indexed locally</span><button className="button button-red" onClick={runScan} disabled={scanning}>{scanning ? <><RefreshCw className="spin" size={15} /> Analyzing…</> : <><Radar size={15} /> Analyze source</>}</button></div></div>
      <div className="results-card">{scan ? <><div className="result-top"><div><p className="eyebrow">Analysis complete</p><h3>Risk narrative</h3></div><span className={`risk-chip ${scan.score > 70 ? 'risk-high' : ''}`}>{scan.score > 70 ? 'HIGH RISK' : 'REVIEW'}</span></div><div className="result-score"><strong>{scan.score}</strong><span>/100<br /><small>exposure score</small></span></div><div className="finding-summary"><span><b>{scan.findings.filter(f => f.severity === 'critical').length}</b> critical</span><span><b>{scan.findings.filter(f => f.severity === 'high').length}</b> high</span><span><b>{scan.findings.filter(f => f.severity === 'medium').length}</b> medium</span></div>{scan.findings.map(f => <div className="finding" key={f.title}><div className={`finding-bar ${f.severity}`} /><div><span className={`severity ${f.severity}`}>{f.severity}</span><h4>{f.title}</h4><p>{f.description}</p><small>{f.location}</small></div><ChevronRight size={15} /></div>)}<button className="text-button">Export audit report <ArrowUpRight size={14} /></button></> : <div className="empty-results"><div className="empty-icon"><Sparkles size={22} /></div><p className="eyebrow">Awaiting source</p><h3>Clarity starts<br />with a scan.</h3><p>Run the pattern engine to surface authorization gaps, unsafe mutations, and policy violations.</p><button className="button button-red" onClick={runScan}><Play size={14} /> Run demo analysis</button></div>}</div></section>
  </div>
}

function Monitor({ address, setAddress, query, setQuery }: { address: string; setAddress: (s: string) => void; query: string; setQuery: (s: string) => void }) {
  const txs = useMemo(() => [['0xc4e…91a2', '0x7f2a…a91c', 'Contract call', '$18,420', '12 sec ago', 'high'], ['0x19d…02bf', '0x3b10…44d2', 'Coin transfer', '$2,840', '4 min ago', 'low'], ['0xa82…71cc', '0x7f2a…a91c', 'Module publish', '—', '9 min ago', 'medium'], ['0x55c…ff20', '0x92a1…1ad0', 'Contract call', '$92,100', '14 min ago', 'critical']] .filter(row => row.join(' ').toLowerCase().includes(query.toLowerCase())), [query])
  return <div className="content"><PageIntro kicker="Live surface / Aptos testnet" title={<>Watch the<br /><em>chain reaction.</em></>} body="Real-time transaction intelligence for the addresses and contracts that matter to your protocol." action={<button className="button button-red"><Plus size={15} /> Add address</button>} /><div className="monitor-controls"><div className="address-input"><Search size={16} /><input value={address} onChange={e => setAddress(e.target.value)} aria-label="Monitored address" /><span className="verified"><Check size={12} /> monitored</span></div><div className="live-badge"><span className="pulse" /> live stream</div></div><div className="monitor-grid"><div className="card transaction-card"><div className="card-heading"><div><p className="eyebrow">Transaction stream</p><h3>Recent activity</h3></div><div className="search-small"><Search size={14} /><input placeholder="Filter events" value={query} onChange={e => setQuery(e.target.value)} /></div></div><div className="table-head"><span>Hash / sender</span><span>Intent</span><span>Value</span><span>Observed</span><span /></div>{txs.map(([hash, sender, intent, value, time, risk]) => <div className="tx-row" key={hash}><div className="tx-hash"><span className={`risk-dot ${risk}`} /><b>{hash}</b><small>{sender}</small></div><span>{intent}</span><b>{value}</b><time>{time}</time><ChevronRight size={15} /></div>)}</div><aside className="card watchlist-card"><p className="eyebrow">Monitored surfaces</p><h3>3 active addresses</h3>{['0x7f2a…a91c', '0x3b10…44d2', '0x92a1…1ad0'].map((item, i) => <div className="watch-row" key={item}><span className="avatar mini">{['AP', 'TR', 'DA'][i]}</span><div><b>{item}</b><small>{['Treasury', 'Router', 'Deployer'][i]}</small></div><span className="watch-state" /></div>)}<button className="button button-outline full"><SlidersHorizontal size={14} /> Manage watchlist</button></aside></div></div>
}

function Agents() {
  const agents = [['threat_hunter', 'Threat Hunter', 'Find attack paths, privilege escalations, and rug-pull signals.', 'critical', Radar], ['compliance_auditor', 'Compliance Auditor', 'Translate policy into checks your team can act on.', 'blue', ShieldCheck], ['defi_guardian', 'DeFi Guardian', 'Pressure-test oracles, liquidity, and flash-loan assumptions.', 'yellow', LockKeyhole], ['audit_master', 'Audit Master', 'Turn technical findings into a publishable audit narrative.', 'red', FileCode2], ['move_sensei', 'Move Sensei', 'Deep Aptos reasoning for resources and capabilities.', 'purple', Sparkles], ['gas_wizard', 'Gas Wizard', 'Find waste and quantify optimization opportunities.', 'green', Zap]] as const
  const [selected, setSelected] = useState('threat_hunter')
  const [message, setMessage] = useState('')
  const [sent, setSent] = useState(false)
  return <div className="content"><PageIntro kicker="Operators / On-demand intelligence" title={<>Six lenses.<br /><em>One clearer call.</em></>} body="Specialized agents turn raw findings into next actions—from exploit path to remediation plan." action={<span className="powered"><span className="pulse" /> Powered by on-demand.io</span>} /><div className="agents-layout"><div className="agents-list">{agents.map(([id, name, desc, color, Icon]) => <button className={`agent-card ${selected === id ? 'selected' : ''}`} onClick={() => { setSelected(id); setSent(false) }} key={id}><span className={`agent-icon ${color}`}><Icon size={18} /></span><span><b>{name}</b><small>{desc}</small></span><ChevronRight size={15} /></button>)}</div><div className="chat-card"><div className="chat-head"><div className="agent-icon red"><Radar size={18} /></div><div><p className="eyebrow">Active operator</p><h3>{agents.find(agent => agent[0] === selected)?.[1]}</h3></div><span className="online-label"><span className="pulse" /> ready</span></div><div className="chat-body"><div className="chat-message agent"><span className="avatar mini">CS</span><div><p>I've reviewed the active risk context. Ask me to explain a finding, compare deployments, or draft the remediation.</p><small>just now</small></div></div>{sent && <div className="chat-message user"><div><p>I need a concise review of the highest-risk issue in this workspace.</p><small>just now</small></div></div>}</div><div className="chat-compose"><textarea value={message} onChange={e => setMessage(e.target.value)} placeholder="Ask the operator anything…" rows={2} /><button className="button button-dark" onClick={() => { setSent(true); setMessage('') }} aria-label="Send message"><Send size={15} /></button></div></div></div></div>
}

function Workflows() {
  const [running, setRunning] = useState(false)
  return <div className="content"><PageIntro kicker="Automation / Guardrails" title={<>From signal<br /><em>to response.</em></>} body="Compose dependable actions around the events your security team cannot afford to miss." action={<button className="button button-dark"><Plus size={15} /> New workflow</button>} /><div className="workflow-hero"><div><span className="signal-tag"><Workflow size={13} /> active recipe</span><h2>Suspicious transfer response</h2><p>When a monitored address moves more than 1,000 APT, evaluate policy, notify operators, and freeze execution.</p><button className="button button-red" disabled={running} onClick={() => { setRunning(true); setTimeout(() => setRunning(false), 1800) }}>{running ? <><RefreshCw className="spin" size={15} /> Running…</> : <><Play size={15} /> Test workflow</>}</button></div><div className="workflow-steps">{[['01', 'Trigger', 'Transfer > 1,000 APT'], ['02', 'Evaluate', 'Policy + threat score'], ['03', 'Respond', 'Notify + quarantine']].map(([num, title, desc], i) => <div className="workflow-step" key={num}><span>{num}</span><div><b>{title}</b><small>{desc}</small></div>{i < 2 && <ChevronRight size={15} />}</div>)}</div></div><div className="section-heading"><div><p className="eyebrow">Your automations</p><h3>Guardrails with context</h3></div><span className="muted">2 workflows / 1 active</span></div><div className="workflow-list">{[['Treasury velocity guard', 'Monitor · 0x7f2a…a91c', 'ACTIVE'], ['Solana trading bot', 'On-demand workflow · 696a…7dbe', 'READY']].map(([name, desc, status]) => <div className="workflow-row" key={name}><span className="workflow-symbol"><GitBranch size={17} /></span><div><b>{name}</b><small>{desc}</small></div><span className={`workflow-status ${status.toLowerCase()}`}>{status}</span><ChevronRight size={15} /></div>)}</div></div>
}

function Compliance() {
  const [policies, setPolicies] = useState<Array<[string, string, string, boolean]>>([['Velocity limit', 'Transaction value must stay under 10,000 APT', 'critical', true], ['Blocked counterparties', 'Reject interactions with sanctioned addresses', 'high', true], ['Gas anomaly', 'Flag transactions above 1,000,000 gas', 'medium', false]])
  return <div className="content"><PageIntro kicker="Policy / Explainable controls" title={<>Make policy<br /><em>operational.</em></>} body="A living control plane for the rules your protocol promises to follow." action={<button className="button button-red"><Plus size={15} /> Create policy</button>} /><div className="compliance-summary"><div><span className="metric-icon"><ShieldCheck size={18} /></span><p>Policy health</p><strong>98.7%</strong><small>pass rate / last 7 days</small></div><div><span className="metric-icon green-icon"><Check size={18} /></span><p>Checks executed</p><strong>24,891</strong><small>+14% vs previous week</small></div><div><span className="metric-icon red-icon"><CircleAlert size={18} /></span><p>Exceptions open</p><strong>12</strong><small>3 require escalation</small></div></div><div className="card policy-card"><div className="card-heading"><div><p className="eyebrow">Control library</p><h3>Active policies</h3></div><button className="icon-button"><RefreshCw size={15} /></button></div>{policies.map(([name, desc, severity, enabled], index) => <div className="policy-row" key={name}><span className={`severity ${severity}`}>{severity}</span><div><b>{name}</b><small>{desc}</small></div><button className={`toggle ${enabled ? 'on' : ''}`} onClick={() => setPolicies(policies.map((policy, i) => i === index ? [policy[0], policy[1], policy[2], !policy[3]] : policy))} aria-label={`Toggle ${name}`}><span /></button><ChevronRight size={15} /></div>)}</div></div>
}

export default App
