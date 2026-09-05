import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles.css'

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000'
type Page = 'home' | 'dashboard' | 'scanner' | 'transactions' | 'agents' | 'workflows' | 'compliance' | 'demo'
type Severity = 'critical' | 'high' | 'medium' | 'low'

const nav: { id: Page; label: string; icon: string; group?: string }[] = [
  { id: 'home', label: 'Overview', icon: '⌂' },
  { id: 'dashboard', label: 'Command center', icon: '◈', group: 'Monitor' },
  { id: 'scanner', label: 'Contract scanner', icon: '⌁', group: 'Analyze' },
  { id: 'transactions', label: 'Transactions', icon: '⇄', group: 'Analyze' },
  { id: 'agents', label: 'AI agents', icon: '✦', group: 'Automate' },
  { id: 'workflows', label: 'Workflows', icon: '⟐', group: 'Automate' },
  { id: 'compliance', label: 'Policies', icon: '✓', group: 'Govern' },
  { id: 'demo', label: 'Demo lab', icon: '◉', group: 'Govern' },
]

const mockFindings = [
  { title: 'Entry function without signer', type: 'Missing authorization', severity: 'critical' as Severity, location: 'vulnerable_token.move:68', desc: 'mint_to_anyone accepts an arbitrary recipient without verifying caller identity.', fix: 'Add a signer parameter and verify authorization before minting.' },
  { title: 'Capability with copy ability', type: 'Capability leak', severity: 'high' as Severity, location: 'vulnerable_token.move:34', desc: 'AdminCapability can be duplicated freely, defeating capability-based access control.', fix: 'Remove the copy ability from capability structs.' },
  { title: 'Global state mutation', type: 'Unsafe mutation', severity: 'medium' as Severity, location: 'vulnerable_token.move:78', desc: 'Global storage is mutated from an unguarded entry function.', fix: 'Verify authorization before mutating global state.' },
]
const mockTx = [
  ['0x8f2…91a4', '0x1a4…d0c', 'entry_function', '12,482', 'critical'],
  ['0x20c…e144', '0xb71…9af', 'user_transaction', '1,020', 'safe'],
  ['0xa31…402e', '0x1a4…d0c', 'entry_function', '8,744', 'high'],
  ['0x7dd…51b8', '0x4cf…211', 'script_payload', '614', 'safe'],
]
const mockAgents = [
  ['threat_hunter', 'Threat Hunter', 'Threat detection & rug pull analysis', '◈', '42 scans'],
  ['compliance_auditor', 'Compliance Auditor', 'MiCA, AML and policy verification', '✓', '18 reports'],
  ['gas_wizard', 'Gas Wizard', 'Gas efficiency and cost reduction', 'ϟ', '27 reviews'],
  ['defi_guardian', 'DeFi Guardian', 'Flash loans, oracles and liquidity', '◒', '31 scans'],
  ['audit_master', 'Audit Master', 'Professional audit report generation', '✦', '12 audits'],
  ['move_sensei', 'Move Sensei', 'Aptos Move resource safety', '⌁', '39 reviews'],
]

async function api<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API}${path}`, { ...options, headers: { 'Content-Type': 'application/json', ...(options?.headers || {}) } })
  if (!response.ok) throw new Error(`${response.status} ${response.statusText}`)
  return response.json()
}

function useApi<T>(path: string, fallback: T) {
  const [data, setData] = useState<T>(fallback)
  const [state, setState] = useState<'loading' | 'live' | 'offline'>('loading')
  useEffect(() => {
    let active = true
    api<T>(path).then(value => { if (active) { setData(value); setState('live') } }).catch(() => { if (active) setState('offline') })
    return () => { active = false }
  }, [path])
  return { data, state }
}

function App() {
  const [page, setPage] = useState<Page>(() => (window.location.pathname.slice(1) as Page) || 'home')
  const [mobileNav, setMobileNav] = useState(false)
  const navigate = (next: Page) => { setPage(next); setMobileNav(false); window.history.pushState({}, '', next === 'home' ? '/' : `/${next}`) }
  useEffect(() => { const onPop = () => setPage((window.location.pathname.slice(1) as Page) || 'home'); window.addEventListener('popstate', onPop); return () => window.removeEventListener('popstate', onPop) }, [])
  return <div className="app-shell">
    <div className="ambient ambient-one" /><div className="ambient ambient-two" />
    <Sidebar page={page} navigate={navigate} mobileNav={mobileNav} />
    <main className="main">
      <Topbar page={page} onMenu={() => setMobileNav(!mobileNav)} />
      {page === 'home' && <Home navigate={navigate} />}
      {page === 'dashboard' && <Dashboard navigate={navigate} />}
      {page === 'scanner' && <Scanner />}
      {page === 'transactions' && <Transactions />}
      {page === 'agents' && <Agents />}
      {page === 'workflows' && <Workflows />}
      {page === 'compliance' && <Compliance />}
      {page === 'demo' && <Demo navigate={navigate} />}
    </main>
  </div>
}

function Sidebar({ page, navigate, mobileNav }: { page: Page; navigate: (p: Page) => void; mobileNav: boolean }) {
  return <aside className={`sidebar ${mobileNav ? 'sidebar-open' : ''}`}>
    <button className="brand" onClick={() => navigate('home')}><span className="brand-mark">⌬</span><span>chain<span className="teal">sentinel</span><small>.ai</small></span></button>
    <div className="workspace"><span className="status-dot" /> Sentinel workspace <span className="chevron">⌄</span></div>
    <nav>{nav.map((item, i) => <div key={item.id}>{(i === 1 || item.group && nav[i - 1]?.group !== item.group) && <span className="nav-group">{item.group}</span>}<button className={`nav-item ${page === item.id ? 'active' : ''}`} onClick={() => navigate(item.id)}><span className="nav-icon">{item.icon}</span>{item.label}{item.id === 'transactions' && <span className="nav-badge">3</span>}</button></div>)}</nav>
    <div className="sidebar-bottom"><div className="api-health"><span className="status-dot" /> API <b>operational</b></div><button className="user-card"><span className="avatar">AM</span><span><b>Abhilash M.</b><small>Security engineer</small></span><span className="more">•••</span></button></div>
  </aside>
}

function Topbar({ page, onMenu }: { page: Page; onMenu: () => void }) {
  const title = nav.find(item => item.id === page)?.label || 'Overview'
  return <header className="topbar"><button className="mobile-menu" onClick={onMenu}>☰</button><div className="breadcrumbs"><span>Workspace</span><b>/</b><strong>{title}</strong></div><div className="top-actions"><span className="live-pill"><span className="status-dot" /> Network live</span><button className="icon-button" aria-label="Notifications">♧<i /></button><button className="help-button">?</button></div></header>
}

function PageIntro({ eyebrow, title, description, action }: { eyebrow?: string; title: string; description: string; action?: ReactNode }) {
  return <div className="page-intro"><div><span className="eyebrow">{eyebrow || 'ChainSentinel intelligence'}</span><h1>{title}</h1><p>{description}</p></div>{action}</div>
}
function Card({ children, className = '' }: { children: ReactNode; className?: string }) { return <section className={`card ${className}`}>{children}</section> }
function Badge({ children, tone = 'neutral' }: { children: ReactNode; tone?: string }) { return <span className={`badge badge-${tone}`}>{children}</span> }
function SeverityBadge({ severity }: { severity: string }) { return <Badge tone={severity}>{severity}</Badge> }
function Button({ children, onClick, variant = 'primary', type = 'button' }: { children: ReactNode; onClick?: () => void; variant?: string; type?: 'button' | 'submit' }) { return <button type={type} className={`button button-${variant}`} onClick={onClick}>{children}</button> }

function Home({ navigate }: { navigate: (p: Page) => void }) {
  return <div className="home page">
    <section className="hero"><div className="hero-copy"><div className="eyebrow"><span className="spark">✦</span> Autonomous security for on-chain teams</div><h1>Make every<br /><em>transaction</em> legible.</h1><p>ChainSentinel turns contract behavior, wallet activity, and compliance policy into one calm, actionable security surface.</p><div className="hero-actions"><Button onClick={() => navigate('scanner')}>Run a contract scan <span>↗</span></Button><Button variant="ghost" onClick={() => navigate('demo')}>Explore demo lab <span>▷</span></Button></div><div className="hero-proof"><div className="avatars"><span>CS</span><span>AV</span><span>+8</span></div><span>Trusted by security teams<br /><b>protecting $1.8B+ in volume</b></span></div></div><ThreatOrb /></section>
    <div className="section-label"><span>THE SECURITY CONTROL PLANE</span><i /></div>
    <section className="feature-grid"><Card className="feature-large"><div className="card-top"><span className="feature-icon teal-icon">⌁</span><Badge tone="teal">01 · DETECT</Badge></div><h2>See risk before<br />it becomes loss.</h2><p>Pattern-aware analysis for Move, Solidity, and Rust with findings your team can act on.</p><div className="mini-code"><span><i /> <i /> <i /></span><code><b>public entry fun</b> mint_to_anyone<br />  recipient: address, amount: u64<br />  <mark>← missing signer</mark></code></div><button className="text-link" onClick={() => navigate('scanner')}>Open scanner <span>↗</span></button></Card><Card className="feature-side"><div className="card-top"><span className="feature-icon blue-icon">⇄</span><Badge tone="blue">02 · MONITOR</Badge></div><h3>Every signal.<br /><em>One pulse.</em></h3><p>Observe live Aptos transactions and catch anomalies as they happen.</p><div className="pulse-chart"><span /><span /><span /><span /><span /><span /><span /><span /></div><button className="text-link" onClick={() => navigate('transactions')}>View transaction stream <span>↗</span></button></Card><Card className="feature-side feature-agents"><div className="card-top"><span className="feature-icon violet-icon">✦</span><Badge tone="violet">03 · ASSIST</Badge></div><h3>Six minds.<br /><em>One verdict.</em></h3><p>Specialized AI agents collaborate on security, compliance, gas, and DeFi.</p><div className="agent-rings"><span>◈</span><span>✓</span><span>ϟ</span><span>◒</span><span>✦</span></div><button className="text-link" onClick={() => navigate('agents')}>Meet the agents <span>↗</span></button></Card></section>
    <section className="home-cta"><div><span className="eyebrow">A calmer way to ship</span><h2>Security that speaks<br /><em>your team’s language.</em></h2></div><Button onClick={() => navigate('dashboard')}>Enter command center <span>↗</span></Button></section>
  </div>
}

function ThreatOrb() {
  return <div className="orb-wrap"><div className="orb-grid" /><div className="orb"><div className="orb-core">78<span>/100</span><small>THREAT INDEX</small></div></div><div className="orb-tag tag-one"><span className="status-dot red" /> Access control <b>critical</b></div><div className="orb-tag tag-two"><span className="status-dot" /> Network <b>healthy</b></div><div className="orb-line line-one" /><div className="orb-line line-two" /></div>
}

function Dashboard({ navigate }: { navigate: (p: Page) => void }) {
  const [range, setRange] = useState('24h')
  return <div className="page"><PageIntro eyebrow="Workspace / command center" title="Good evening, Abhilash." description="Your security posture across monitored contracts and wallets." action={<Button onClick={() => navigate('scanner')}>＋ New analysis</Button>} />
    <div className="notice"><span className="notice-icon">✦</span><span><b>Sentinel insight</b> · Unusual minting activity detected in <code>demo::vulnerable_token</code></span><button onClick={() => navigate('scanner')}>Review finding ↗</button></div>
    <div className="stat-grid"><Stat label="Threat index" value="78" suffix="/100" change="+6.4%" tone="red" /><Stat label="Transactions scanned" value="18,429" change="+12.8%" tone="teal" /><Stat label="Active monitors" value="06" change="all healthy" tone="blue" /><Stat label="Policy coverage" value="94.2" suffix="%" change="+2.1%" tone="violet" /></div>
    <div className="dashboard-grid"><Card className="chart-card"><div className="card-header"><div><span className="eyebrow">Risk activity</span><h3>Threat surface over time</h3></div><div className="segmented">{['24h', '7d', '30d'].map(x => <button className={range === x ? 'selected' : ''} key={x} onClick={() => setRange(x)}>{x}</button>)}</div></div><RiskChart /></Card><Card className="posture-card"><div className="card-header"><div><span className="eyebrow">Posture</span><h3>Control coverage</h3></div><span className="kebab">•••</span></div><div className="donut"><div><b>82</b><small>overall</small></div></div><div className="legend"><span><i className="dot teal" />Access control <b>92%</b></span><span><i className="dot blue" />Policy engine <b>88%</b></span><span><i className="dot violet" />Monitoring <b>76%</b></span></div></Card></div>
    <Card className="activity-card"><div className="card-header"><div><span className="eyebrow">Live feed</span><h3>Recent signals</h3></div><button className="text-link" onClick={() => navigate('transactions')}>View all ↗</button></div><TransactionRows /></Card>
  </div>
}
function Stat({ label, value, suffix, change, tone }: { label: string; value: string; suffix?: string; change: string; tone: string }) { return <Card className="stat-card"><span className={`stat-icon ${tone}`}>◈</span><span className="stat-label">{label}</span><strong>{value}<small>{suffix}</small></strong><span className={`stat-change ${tone}`}>↗ {change}</span></Card> }
function RiskChart() { return <div className="chart-wrap"><div className="chart-y"><span>100</span><span>75</span><span>50</span><span>25</span><span>0</span></div><div className="chart"><div className="gridlines"><i /><i /><i /><i /><i /></div><svg viewBox="0 0 700 190" preserveAspectRatio="none"><defs><linearGradient id="fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#35e0b0" stopOpacity=".25" /><stop offset="100%" stopColor="#35e0b0" stopOpacity="0" /></linearGradient></defs><path d="M0 140 C30 132 52 148 76 125 S120 116 145 130 S185 108 210 118 S252 95 275 105 S320 82 345 98 S385 65 410 78 S450 54 480 73 S525 40 555 58 S610 32 635 49 S680 20 700 28 V190 H0Z" fill="url(#fill)" /><path d="M0 140 C30 132 52 148 76 125 S120 116 145 130 S185 108 210 118 S252 95 275 105 S320 82 345 98 S385 65 410 78 S450 54 480 73 S525 40 555 58 S610 32 635 49 S680 20 700 28" fill="none" stroke="#35e0b0" strokeWidth="2.5" /></svg><div className="chart-x"><span>00:00</span><span>06:00</span><span>12:00</span><span>18:00</span><span>Now</span></div></div></div> }
function TransactionRows() { return <div className="rows">{mockTx.map(([hash, sender, type, gas, severity]) => <div className="row" key={hash}><span className="tx-status" data-risk={severity} /><code>{hash}</code><span className="muted">{sender}</span><span className="row-type">{type}</span><span className="muted">{gas} gas</span><SeverityBadge severity={severity} /></div>)}</div> }

function Scanner() {
  const [language, setLanguage] = useState('move'); const [code, setCode] = useState(`module demo::vulnerable_token {\n  public entry fun mint_to_anyone(\n    recipient: address,\n    amount: u64\n  ) acquires TokenStore {\n    let store = borrow_global_mut<TokenStore>(recipient);\n    store.balance = store.balance + amount;\n  }\n}`); const [scanning, setScanning] = useState(false); const [scanned, setScanned] = useState(false)
  const scan = async () => { setScanning(true); setScanned(false); try { await api('/api/contracts/analyze-code', { method: 'POST', body: JSON.stringify({ code, language, include_ai_analysis: true }) }) } catch { /* demo fallback below */ } setTimeout(() => { setScanning(false); setScanned(true) }, 900) }
  return <div className="page"><PageIntro eyebrow="Analyze / static analysis" title="Contract scanner" description="Find exploitable patterns across Move, Solidity, and Rust before they reach production." action={<div className="api-state"><span className="status-dot" /> Pattern engine ready</div>} /><div className="scanner-layout"><Card className="editor-card"><div className="editor-toolbar"><div className="language-tabs">{['move', 'solidity', 'rust'].map(x => <button className={language === x ? 'selected' : ''} key={x} onClick={() => { setLanguage(x); setScanned(false) }}>{x}</button>)}</div><button className="text-link">Upload file ↑</button></div><div className="editor"><div className="line-numbers">{code.split('\\n').map((_, i) => <span key={i}>{String(i + 1).padStart(2, '0')}</span>)}</div><textarea aria-label="Contract source code" value={code} onChange={e => setCode(e.target.value)} spellCheck={false} /></div><div className="editor-footer"><span><i className="dot teal" /> {code.split('\\n').length} lines · {code.length} chars</span><Button onClick={scan}>{scanning ? 'Scanning…' : 'Run analysis ↗'}</Button></div></Card><Card className="findings-card"><div className="card-header"><div><span className="eyebrow">Analysis results</span><h3>{scanned ? 'Findings in source' : 'Ready when you are'}</h3></div>{scanned && <Badge tone="critical">3 issues</Badge>}</div>{scanned ? <><div className="risk-banner"><div className="risk-number">78<span>/100</span></div><div><b>High risk detected</b><p>Do not deploy until critical access control issues are resolved.</p></div></div><div className="finding-list">{mockFindings.map(f => <Finding key={f.title} finding={f} />)}</div></> : <div className="empty-state"><div className="empty-orb">⌁</div><b>Paste source or choose a demo</b><p>Our pattern engine checks 15+ vulnerability classes with line-level evidence.</p><button className="text-link">Load vulnerable_token.move ↗</button></div>}</Card></div></div>
}
function Finding({ finding }: { finding: typeof mockFindings[0] }) { return <details className="finding"><summary><span className={`finding-bar ${finding.severity}`} /><span><b>{finding.title}</b><small>{finding.location}</small></span><SeverityBadge severity={finding.severity} /><span className="chevron">⌄</span></summary><div className="finding-detail"><p>{finding.desc}</p><div className="recommendation"><span>✦</span><div><b>Recommendation</b><p>{finding.fix}</p></div></div></div></details> }

function Transactions() {
  const [address, setAddress] = useState('0x1a4…d0c'); const [filter, setFilter] = useState('all'); const [monitoring, setMonitoring] = useState(true); const { state } = useApi('/api/transactions/monitor/status', {})
  const rows = filter === 'all' ? mockTx : mockTx.filter(x => x[4] === filter)
  return <div className="page"><PageIntro eyebrow="Monitor / Aptos network" title="Transaction stream" description="Real-time risk signals from every monitored address." action={<Button onClick={() => setMonitoring(!monitoring)} variant={monitoring ? 'secondary' : 'primary'}><span className="status-dot" /> {monitoring ? 'Monitoring on' : 'Start monitoring'}</Button>} /><div className="monitor-bar card"><div className="monitor-address"><span className="eyebrow">MONITORED ADDRESS</span><input value={address} onChange={e => setAddress(e.target.value)} aria-label="Monitored address" /><span className="edit">✎</span></div><div className="monitor-stats"><span><b>2,481</b> transactions / 24h</span><span><b className="red-text">3</b> flagged</span><span className={state === 'offline' ? 'amber-text' : ''}><i className="dot teal" /> {state === 'offline' ? 'Demo stream' : 'WebSocket connected'}</span></div></div><Card className="table-card"><div className="table-toolbar"><div className="filters">{['all', 'critical', 'high', 'safe'].map(x => <button key={x} className={filter === x ? 'selected' : ''} onClick={() => setFilter(x)}>{x === 'all' ? 'All events' : x}<span>{x === 'all' ? 4 : mockTx.filter(y => y[4] === x).length}</span></button>)}</div><button className="text-link">Export CSV ↓</button></div><div className="transaction-table"><div className="table-head"><span>RISK</span><span>TRANSACTION</span><span>SENDER</span><span>TYPE</span><span>GAS USED</span><span>STATUS</span></div>{rows.map(([hash, sender, type, gas, severity]) => <div className="table-row" key={hash}><span className="tx-status" data-risk={severity} /><code>{hash}</code><code className="muted">{sender}</code><span>{type}</span><span>{gas}</span><SeverityBadge severity={severity} /></div>)}</div></Card></div>
}

function Agents() {
  const [selected, setSelected] = useState('threat_hunter'); const [message, setMessage] = useState(''); const [sent, setSent] = useState(false); const agent = mockAgents.find(x => x[0] === selected) || mockAgents[0]
  return <div className="page"><PageIntro eyebrow="Automate / intelligence" title="Your AI security team." description="Specialized agents that reason over your contracts and surface the next best action." action={<Badge tone="violet">Powered by on-demand.io</Badge>} /><div className="agents-layout"><div className="agent-cards">{mockAgents.map(a => <button className={`agent-card ${selected === a[0] ? 'selected' : ''}`} key={a[0]} onClick={() => { setSelected(a[0]); setSent(false) }}><span className="agent-symbol">{a[3]}</span><span><b>{a[1]}</b><small>{a[2]}</small></span><em>{a[4]}</em></button>)}</div><Card className="chat-card"><div className="chat-header"><span className="agent-symbol big">{agent[3]}</span><div><b>{agent[1]}</b><span><i className="dot teal" /> online · ready to help</span></div><button className="kebab">•••</button></div><div className="chat-messages"><div className="message agent"><span className="mini-avatar">✦</span><div><p>Hi Abhilash. I’m your <b>{agent[1]}</b>. Ask me to review a contract, explain a finding, or suggest your next control.</p><small>just now</small></div></div>{sent && <><div className="message user"><p>{message}</p></div><div className="message agent"><span className="mini-avatar">✦</span><div><p>I’ll analyze that against the current workspace context. The fastest path is to run the scanner first, then I can explain each finding with evidence and remediation steps.</p><small>just now · demo response</small></div></div></>}</div><form className="chat-input" onSubmit={e => { e.preventDefault(); if (message.trim()) setSent(true) }}><input value={message} onChange={e => setMessage(e.target.value)} placeholder={`Ask ${agent[1]} anything…`} aria-label="Message agent" /><button type="submit" aria-label="Send message">↑</button></form><div className="suggestions"><button onClick={() => setMessage('Review my latest scan')}>Review my latest scan</button><button onClick={() => setMessage('What should I fix first?')}>What should I fix first?</button></div></Card></div></div>
}

function Workflows() { const [running, setRunning] = useState(false); return <div className="page"><PageIntro eyebrow="Automate / playbooks" title="Security workflows" description="Turn a signal into a repeatable response with composable, observable actions." action={<Button onClick={() => setRunning(true)}>＋ Create workflow</Button>} /><div className="workflow-banner"><div className="workflow-icon">⟐</div><div><Badge tone="teal">LIVE INTEGRATION</Badge><h2>Solana trading bot</h2><p>Analyze liquidity, run RSI + MACD checks, and route swaps through Raydium.</p></div><Button variant={running ? 'secondary' : 'primary'} onClick={async () => { setRunning(true); try { await api('/api/workflows/solana-trading-bot', { method: 'POST' }) } catch { /* demo */ } }}>{running ? 'Execution queued ✓' : 'Run workflow ↗'}</Button></div><div className="workflow-grid"><Workflow title="Contract triage" status="active" steps={['New finding', 'Threat Hunter review', 'Open remediation task']} /><Workflow title="Address watch" status="active" steps={['Transaction detected', 'Policy check', 'Notify security channel']} /><Workflow title="Weekly posture report" status="scheduled" steps={['Every Monday 09:00', 'Aggregate workspace signals', 'Generate audit brief']} /></div></div> }
function Workflow({ title, status, steps }: { title: string; status: string; steps: string[] }) { return <Card className="workflow-card"><div className="card-header"><span className="workflow-small-icon">⟐</span><Badge tone={status === 'active' ? 'teal' : 'blue'}>{status}</Badge><span className="kebab">•••</span></div><h3>{title}</h3><div className="workflow-steps">{steps.map((step, i) => <div key={step}><span>{i + 1}</span>{step}{i < steps.length - 1 && <i />}</div>)}</div><button className="text-link">Configure workflow ↗</button></Card> }

function Compliance() { const [policies, setPolicies] = useState([['Blocked addresses', 'address_screening', 'critical', true], ['High value transfer', 'transaction_limit', 'high', true], ['Contract allowlist', 'contract_policy', 'medium', true], ['Gas anomaly', 'gas_limit', 'low', false]]); const toggle = (i: number) => setPolicies(policies.map((p, n) => n === i ? [p[0], p[1], p[2], !p[3]] : p)); return <div className="page"><PageIntro eyebrow="Govern / policy engine" title="Compliance policies" description="Encode your team’s guardrails and evaluate every transaction against them." action={<Button onClick={() => setPolicies([...policies, ['New policy', 'custom_rule', 'medium', true]])}>＋ New policy</Button>} /><div className="compliance-summary"><Card><span className="stat-label">Policies active</span><strong>{policies.filter(p => p[3]).length}<small> / {policies.length}</small></strong><span className="stat-change teal">↑ 100% healthy</span></Card><Card><span className="stat-label">Checks this month</span><strong>24,891</strong><span className="stat-change blue">↑ 18.4%</span></Card><Card><span className="stat-label">Violations blocked</span><strong className="red-text">184</strong><span className="stat-change red">↑ 4.2%</span></Card></div><Card className="policy-card"><div className="card-header"><div><span className="eyebrow">Policy registry</span><h3>Active controls</h3></div><button className="text-link">View audit log ↗</button></div><div className="policy-list">{policies.map((p, i) => <div className="policy-row" key={`${p[0]}-${i}`}><span className={`policy-icon ${p[2]}`}>✓</span><span><b>{p[0]}</b><small>{p[1]}</small></span><SeverityBadge severity={p[2] as string} /><button className={`toggle ${p[3] ? 'on' : ''}`} onClick={() => toggle(i)} aria-label={`Toggle ${p[0]}`}><i /></button><button className="kebab">•••</button></div>)}</div></Card></div> }

function Demo({ navigate }: { navigate: (p: Page) => void }) { const [selected, setSelected] = useState('vulnerable_token'); const demos = [['vulnerable_token', 'Vulnerable Token', '6 findings', 'critical'], ['insecure_dex', 'Insecure DEX', '5 findings', 'critical'], ['risky_nft', 'Risky NFT', '4 findings', 'high']]; return <div className="page"><PageIntro eyebrow="Govern / controlled environment" title="Demo lab" description="Explore intentionally vulnerable contracts and see exactly how Sentinel finds the risk." action={<Badge tone="amber">SAFE · ISOLATED DATA</Badge>} /><div className="demo-layout"><div className="demo-list">{demos.map(d => <button className={`demo-card ${selected === d[0] ? 'selected' : ''}`} onClick={() => setSelected(d[0])} key={d[0]}><span className="demo-shield">⌬</span><span><b>{d[1]}</b><small>{d[2]} · Move</small></span><SeverityBadge severity={d[3]} /></button>)}<div className="demo-note"><span>ⓘ</span><p>These contracts are intentionally unsafe. Never deploy them to a live network.</p></div></div><Card className="demo-detail"><div className="demo-detail-top"><div><Badge tone="critical">INTENTIONALLY VULNERABLE</Badge><h2>{demos.find(d => d[0] === selected)?.[1]}</h2><p>Designed to showcase ChainSentinel’s detection engine on real Move source patterns.</p></div><Button onClick={() => navigate('scanner')}>Open in scanner ↗</Button></div><div className="demo-metrics"><div><b>78</b><span>risk score</span></div><div><b>2</b><span>critical</span></div><div><b>3</b><span>high / medium</span></div><div><b>94%</b><span>confidence</span></div></div><div className="demo-code"><div className="code-caption"><span>vulnerable_token.move</span><span>Move · 158 lines</span></div><pre><code><span className="comment">/// INTENTIONAL VULNERABILITIES</span>{'\\n'}<span className="keyword">public entry fun</span> mint_to_anyone({'\\n'}  recipient: address, amount: u64{ '\\n' }) {'{'}{'\\n'}  <span className="comment">// No signer verification</span>{'\\n'}  <span className="keyword">let</span> store = <span className="danger">borrow_global_mut</span>&lt;TokenStore&gt;(recipient);{'\\n'}  store.balance = store.balance + amount;{'\\n'}{'}'}</code></pre></div></Card></div></div> }

createRoot(document.getElementById('root')!).render(<App />)
