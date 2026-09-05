import { FormEvent, ReactNode, useEffect, useState } from 'react'
import { api, fallback, Agent, DemoContract, Policy, ScanResult, Severity, Workflow, Vulnerability } from './lib/api'
import './styles.css'

type Route = 'home' | 'dashboard' | 'scanner' | 'transactions' | 'agents' | 'compliance' | 'workflows' | 'demo'

const navItems: Array<{ id: Exclude<Route, 'home'>; label: string; short: string }> = [
  { id: 'dashboard', label: 'Overview', short: 'OV' },
  { id: 'scanner', label: 'Scanner', short: 'SC' },
  { id: 'transactions', label: 'Transactions', short: 'TX' },
  { id: 'agents', label: 'AI agents', short: 'AI' },
  { id: 'compliance', label: 'Compliance', short: 'CP' },
  { id: 'workflows', label: 'Workflows', short: 'WF' },
]

function getRoute(): Route {
  const value = window.location.hash.replace('#/', '') as Route
  return ['dashboard', 'scanner', 'transactions', 'agents', 'compliance', 'workflows', 'demo'].includes(value) ? value : 'home'
}

function App() {
  const [route, setRoute] = useState<Route>(getRoute())
  const [offline, setOffline] = useState(false)

  useEffect(() => {
    const onHash = () => setRoute(getRoute())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const go = (path: string) => { window.location.hash = path }
  const markOffline = () => setOffline(true)

  return (
    <div className="app-shell">
      <Header route={route} onNavigate={go} />
      {offline && <div className="offline-banner" role="status"><span className="status-dot orange" /> Backend is offline — local examples are active. Connect the API for live data.<button onClick={() => setOffline(false)} aria-label="Dismiss offline notice">×</button></div>}
      <main>
        {route === 'home' && <Landing onNavigate={go} />}
        {route === 'dashboard' && <Dashboard onNavigate={go} onOffline={markOffline} />}
        {route === 'scanner' && <Scanner onOffline={markOffline} />}
        {route === 'transactions' && <Transactions onOffline={markOffline} />}
        {route === 'agents' && <Agents onOffline={markOffline} />}
        {route === 'compliance' && <Compliance onOffline={markOffline} />}
        {route === 'workflows' && <Workflows onOffline={markOffline} />}
        {route === 'demo' && <DemoLab onNavigate={go} onOffline={markOffline} />}
      </main>
      <Footer />
    </div>
  )
}

function Header({ route, onNavigate }: { route: Route; onNavigate: (path: string) => void }) {
  const [menuOpen, setMenuOpen] = useState(false)
  return (
    <header className="topbar">
      <a className="brand" href="#/" onClick={() => setMenuOpen(false)} aria-label="ChainSentinel home">
        <span className="brand-mark"><i /><i /><i /></span>
        <span>ChainSentinel<span className="brand-dot">.</span>ai</span>
      </a>
      <nav className={menuOpen ? 'main-nav open' : 'main-nav'} aria-label="Primary navigation">
        {navItems.map(item => <a key={item.id} className={route === item.id ? 'active' : ''} href={`#/${item.id}`} onClick={() => setMenuOpen(false)}><span className="nav-short">{item.short}</span>{item.label}</a>)}
      </nav>
      <div className="topbar-actions">
        <span className="network-pill"><span className="status-dot" /> Aptos testnet</span>
        <a className="button button-dark button-small" href="#/scanner">Run a scan <span>↗</span></a>
      </div>
      <button className="menu-toggle" onClick={() => setMenuOpen(v => !v)} aria-expanded={menuOpen} aria-label="Toggle navigation"><span /><span /><span /></button>
    </header>
  )
}

function Landing({ onNavigate }: { onNavigate: (path: string) => void }) {
  return <div className="landing">
    <section className="hero section-pad">
      <div className="eyebrow"><span className="eyebrow-line" /> Blockchain security intelligence <span className="eyebrow-arrow">↗</span></div>
      <div className="hero-grid">
        <div>
          <h1>Make risk<br /><em>legible.</em></h1>
          <p className="hero-lede">ChainSentinel turns on-chain complexity into decisions your security, compliance, and product teams can act on.</p>
          <div className="hero-actions"><a className="button button-dark" href="#/scanner">Analyze a contract <span>↗</span></a><a className="text-link" href="#/dashboard">Explore the workspace <span>→</span></a></div>
          <div className="hero-proof"><span className="status-dot" /> Monitoring <strong>1,284,902</strong> on-chain events <span className="proof-separator" /> <strong>99.98%</strong> signal uptime</div>
        </div>
        <div className="hero-art" aria-label="Security signal visualization" role="img">
          <div className="art-label">LIVE SIGNAL MAP <span>●</span></div>
          <div className="signal-orbit orbit-a" /><div className="signal-orbit orbit-b" /><div className="signal-orbit orbit-c" />
          <div className="signal-node node-center"><span>CS</span></div><div className="signal-node node-one"><span>01</span></div><div className="signal-node node-two"><span>02</span></div><div className="signal-node node-three"><span>03</span></div>
          <div className="signal-line line-one" /><div className="signal-line line-two" /><div className="signal-line line-three" />
          <div className="art-footer"><span>APTOS / TESTNET</span><span>LATENCY 42MS</span></div>
        </div>
      </div>
    </section>
    <section className="ticker"><span>SUPPORTED SIGNALS</span><strong>MOVE</strong><strong>SOLIDITY</strong><strong>RUST</strong><strong>APTOS</strong><strong>ETHEREUM</strong><strong>SOLANA</strong><span>BUILT FOR TEAMS THAT SHIP VALUE</span></section>
    <section className="section-pad story-section">
      <div className="section-intro"><div className="eyebrow"><span className="eyebrow-line" /> Why ChainSentinel</div><h2>Security is a system,<br /><em>not a screenshot.</em></h2></div>
      <div className="story-copy"><p>Risk does not arrive in a single dashboard. It moves from code, to transaction, to policy, to the people who decide what happens next.</p><p>ChainSentinel connects those moments into one operational layer — with evidence at every step.</p><a className="text-link" href="#/dashboard">See the operating model <span>→</span></a></div>
      <div className="story-cards">
        <FeatureCard number="01" title="Observe" copy="Surface the signals that matter across code, wallets, and protocol behavior." color="cobalt" />
        <FeatureCard number="02" title="Understand" copy="Turn findings into plain-language impact, evidence, and confident next steps." color="orange" />
        <FeatureCard number="03" title="Act" copy="Orchestrate agents and workflows without leaving the security context behind." color="ink" />
      </div>
    </section>
    <section className="section-pad dark-section">
      <div className="dark-section-head"><div><div className="eyebrow eyebrow-light"><span className="eyebrow-line" /> The workspace</div><h2>One surface.<br /><em>Every signal.</em></h2></div><p>From first scan to production monitoring, a deliberate interface for high-consequence decisions.</p></div>
      <div className="workspace-diagram">
        <div className="diagram-sidebar"><span className="diagram-logo">CS</span><span className="diagram-sidebar-line active" /><span className="diagram-sidebar-line" /><span className="diagram-sidebar-line" /><span className="diagram-sidebar-line" /></div>
        <div className="diagram-body"><div className="diagram-toolbar"><span>OVERVIEW</span><span className="diagram-toolbar-date">SEPT 05, 2026 <b>↗</b></span></div><div className="diagram-stat-row"><div><small>ACTIVE RISK</small><strong>17<span className="orange-text">.4</span></strong></div><div><small>OPEN FINDINGS</small><strong>24</strong></div><div><small>POLICY COVERAGE</small><strong>98<span className="orange-text">%</span></strong></div></div><div className="diagram-chart"><div className="chart-label">RISK SIGNAL · 30 DAYS</div><div className="chart-bars">{[42, 54, 45, 68, 51, 74, 64, 84, 61, 49, 56, 38, 32, 45, 28, 22].map((height, i) => <i key={i} style={{ height: `${height}%` }} className={i === 7 ? 'hot' : ''} />)}</div></div></div>
      </div>
    </section>
    <section className="section-pad cta-section"><div className="cta-kicker">READY WHEN YOU ARE</div><h2>Build with<br /><em>conviction.</em></h2><p>Start with a contract. Leave with a clearer decision.</p><a className="button button-dark" href="#/scanner">Open the scanner <span>↗</span></a></section>
  </div>
}

function FeatureCard({ number, title, copy, color }: { number: string; title: string; copy: string; color: string }) {
  return <article className={`feature-card ${color}`}><div className="feature-card-top"><span>{number}</span><span className="card-arrow">↗</span></div><div className="feature-icon">{color === 'cobalt' ? '◌' : color === 'orange' ? '∕' : '□'}</div><h3>{title}</h3><p>{copy}</p></article>
}

function Dashboard({ onNavigate, onOffline }: { onNavigate: (path: string) => void; onOffline: () => void }) {
  const [health, setHealth] = useState<{ status: string; aptos_network: string; ai_enabled: boolean } | null>(null)
  const [monitor, setMonitor] = useState<{ is_running: boolean; monitored_addresses: string[]; recent_transaction_count: number } | null>(null)
  useEffect(() => { Promise.all([api.health(), api.monitorStatus()]).then(([h, m]) => { setHealth(h); setMonitor(m) }).catch(onOffline) }, [onOffline])
  return <PageShell kicker="Command center" title={<>Security at a<br /><em>glance.</em></>} intro="A calm, evidence-led view of the systems, signals, and decisions that need your attention." action={<a className="button button-dark" href="#/scanner">New analysis <span>↗</span></a>}>
    <div className="status-strip"><div><span className="status-dot" /> {health ? 'API connected' : 'Workspace ready'}<small>{health ? ` · ${health.aptos_network}` : ' · local fallback'}</small></div><div className="strip-right"><span className="signal-pulse" /> Last sync just now <button onClick={() => window.location.reload()} className="icon-button" aria-label="Refresh dashboard">↻</button></div></div>
    <div className="metric-grid"><Metric label="Active risk score" value="17.4" trend="↓ 12.8%" trendType="good" detail="across monitored surfaces" /><Metric label="Open findings" value="24" trend="3 new" trendType="warn" detail="2 require action today" /><Metric label="Policy coverage" value="98%" trend="↑ 4.2%" trendType="good" detail={`${monitor?.monitored_addresses.length || 3} addresses monitored`} /><Metric label="AI availability" value={health?.ai_enabled ? 'ON' : 'READY'} trend={health?.ai_enabled ? 'Live' : 'Fallback'} trendType={health?.ai_enabled ? 'good' : 'neutral'} detail="6 specialist agents" /></div>
    <div className="dashboard-main-grid"><section className="panel risk-panel"><PanelHeader title="Risk signal" meta="30 DAYS" /><div className="large-number">17<span>.4</span><small> / 100</small></div><div className="risk-bar"><i style={{ width: '17.4%' }} /></div><div className="risk-scale"><span>LOW</span><span>MEDIUM</span><span>HIGH</span><span>CRITICAL</span></div><div className="sparkline">{[20, 26, 23, 36, 28, 46, 39, 55, 45, 42, 51, 35, 27, 32, 21, 18, 24, 17].map((h, i) => <i key={i} style={{ height: `${h}%` }} />)}</div><div className="panel-foot"><span>▼ 12.8%</span> vs previous period <span className="foot-date">Aug 06 — Sep 05</span></div></section><section className="panel findings-panel"><PanelHeader title="Priority findings" meta="4 OPEN" link="#/scanner" /><FindingRow severity="critical" title="Entry function without signer" location="vulnerable_token · L18" /><FindingRow severity="high" title="Capability with copy ability" location="insecure_dex · L42" /><FindingRow severity="medium" title="Gas usage threshold exceeded" location="0x8d...91f · 12m ago" /><FindingRow severity="low" title="Missing account constraints" location="solana_router · L108" /></section></div>
    <div className="dashboard-lower-grid"><section className="panel"><PanelHeader title="Coverage map" meta="3 CHAINS" /><div className="coverage-list"><Coverage chain="Aptos" type="Move" value="84" tone="blue" /><Coverage chain="Ethereum" type="Solidity" value="64" tone="orange" /><Coverage chain="Solana" type="Rust" value="52" tone="purple" /></div></section><section className="panel"><PanelHeader title="Recent activity" meta="LIVE" link="#/transactions" /><Activity icon="SC" title="Contract scan completed" detail="vulnerable_token.move" time="2m" /><Activity icon="TX" title="Transaction flagged" detail="0xa91f...c204 · high risk" time="12m" /><Activity icon="AI" title="Audit Master finished" detail="insecure_dex · report ready" time="31m" /></section></div>
  </PageShell>
}

function Metric({ label, value, trend, trendType, detail }: { label: string; value: string; trend: string; trendType: string; detail: string }) {
  return <div className="metric-card"><span className="metric-label">{label}</span><strong>{value}</strong><span className={`trend ${trendType}`}>{trend}</span><small>{detail}</small></div>
}
function PanelHeader({ title, meta, link }: { title: string; meta: string; link?: string }) { return <div className="panel-header"><h3>{title}</h3>{link ? <a href={link} className="panel-meta link">{meta} ↗</a> : <span className="panel-meta">{meta}</span>}</div> }
function FindingRow({ severity, title, location }: { severity: Severity; title: string; location: string }) { return <div className="finding-row"><span className={`severity-mark ${severity}`} /><div><strong>{title}</strong><small>{location}</small></div><span className="row-arrow">→</span></div> }
function Coverage({ chain, type, value, tone }: { chain: string; type: string; value: string; tone: string }) { return <div className="coverage-row"><span className={`chain-icon ${tone}`}>{chain.slice(0, 1)}</span><div><strong>{chain}</strong><small>{type}</small></div><div className="coverage-track"><i className={tone} style={{ width: `${value}%` }} /></div><b>{value}%</b></div> }
function Activity({ icon, title, detail, time }: { icon: string; title: string; detail: string; time: string }) { return <div className="activity-row"><span className="activity-icon">{icon}</span><div><strong>{title}</strong><small>{detail}</small></div><time>{time}</time></div> }

function Scanner({ onOffline }: { onOffline: () => void }) {
  const [language, setLanguage] = useState('move')
  const [code, setCode] = useState('module 0x1::vault {\n  struct AdminCapability has key, copy {}\n\n  public entry fun withdraw(amount: u64) {\n    let vault = borrow_global_mut<Vault>(@0x1);\n    vault.balance = vault.balance - amount;\n  }\n}')
  const [result, setResult] = useState<ScanResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [tab, setTab] = useState<'editor' | 'demo'>('editor')
  const [demos, setDemos] = useState<DemoContract[]>(fallback.demos)
  const runScan = async () => { setLoading(true); try { setResult(await api.analyzeCode(code, language)) } catch { onOffline(); setResult({ ...fallback.scan, language }) } finally { setLoading(false) } }
  useEffect(() => { api.demoContracts().then(data => setDemos(data.contracts)).catch(() => undefined) }, [])
  return <PageShell kicker="Analysis / Source scanner" title={<>Find the flaw<br /><em>before the exploit.</em></>} intro="Pattern-based analysis across Move, Solidity, and Rust — with clear evidence and actionable remediation." action={<button className="button button-dark" onClick={runScan} disabled={loading}>{loading ? 'Analyzing…' : 'Analyze source'} <span>↗</span></button>}>
    <div className="scanner-layout"><section className="scanner-editor panel"><div className="editor-head"><div className="segmented"><button className={tab === 'editor' ? 'selected' : ''} onClick={() => setTab('editor')}>Source editor</button><button className={tab === 'demo' ? 'selected' : ''} onClick={() => setTab('demo')}>Demo contracts</button></div><label className="select-wrap"><span className="sr-only">Language</span><select value={language} onChange={e => setLanguage(e.target.value)}><option value="move">Move / Aptos</option><option value="solidity">Solidity / EVM</option><option value="rust">Rust / Solana</option></select></label></div>{tab === 'editor' ? <div className="code-editor"><div className="line-numbers">{code.split('\n').map((_, i) => <span key={i}>{String(i + 1).padStart(2, '0')}</span>)}</div><textarea aria-label="Smart contract source code" value={code} onChange={e => setCode(e.target.value)} spellCheck={false} /></div> : <div className="demo-picker">{demos.map(demo => <button key={demo.name} onClick={async () => { setCode(`// ${demo.name}\\n// ${demo.description}`); setTab('editor'); try { const data = await api.demoAnalysis(demo.name); setResult({ analysis_id: demo.name, timestamp: new Date().toISOString(), language: 'move', vulnerabilities: data.vulnerabilities.vulnerabilities, severity_counts: { critical: data.vulnerabilities.critical_count, high: data.vulnerabilities.high_count, medium: data.vulnerabilities.medium_count, low: data.vulnerabilities.low_count }, risk_score: { ...data.risk_score, description: `Risk score: ${data.risk_score.score}/100` }, summary: `Found ${demo.vulnerability_count} vulnerabilities` }) } catch { onOffline(); setResult(fallback.scan) } }}><span>{demo.name.replaceAll('_', ' ')}</span><small>{demo.vulnerability_count} findings · {demo.critical_count} critical</small><b>↗</b></button>)}</div>}<div className="editor-foot"><span><i className="status-dot" /> Static analysis ready</span><span>{code.split('\\n').length} lines · {code.length} chars</span></div></section><section className="scan-results">{result ? <ScanResults result={result} /> : <EmptyScan onRun={runScan} />}</section></div>
  </PageShell>
}

function EmptyScan({ onRun }: { onRun: () => void }) { return <div className="empty-state panel"><div className="empty-cross">+</div><span className="eyebrow">Awaiting source</span><h3>Nothing slips<br /><em>through the grid.</em></h3><p>Paste source or select a demo contract to see evidence, severity, and remediation in one pass.</p><button className="text-link" onClick={onRun}>Run the sample scan <span>→</span></button></div> }
function ScanResults({ result }: { result: ScanResult }) {
  const [expanded, setExpanded] = useState<number | null>(0)
  const counts = result.severity_counts
  return <div className="results-stack"><div className="result-summary panel"><div className="result-score"><span>RISK SCORE</span><strong>{result.risk_score.score}<small>/100</small></strong><em className={`level-${result.risk_score.level}`}>{result.risk_score.level}</em></div><div className="result-summary-copy"><span className="eyebrow">ANALYSIS COMPLETE</span><h3>{result.summary}</h3><p>{result.risk_score.description}. Review the evidence below before deployment.</p></div></div><div className="severity-overview panel">{(['critical', 'high', 'medium', 'low'] as const).map(key => <div key={key}><span className={`severity-mark ${key}`} /><strong>{counts[key] || 0}</strong><small>{key}</small></div>)}</div><div className="panel findings-list"><PanelHeader title="Findings" meta={`${result.vulnerabilities.length} TOTAL`} />{result.vulnerabilities.map((v, i) => <FindingDetail key={`${v.title}-${i}`} finding={v} expanded={expanded === i} onToggle={() => setExpanded(expanded === i ? null : i)} />)}</div></div>
}
function FindingDetail({ finding, expanded, onToggle }: { finding: Vulnerability; expanded: boolean; onToggle: () => void }) { return <div className={`finding-detail ${expanded ? 'expanded' : ''}`}><button onClick={onToggle} aria-expanded={expanded}><span className={`severity-mark ${finding.severity}`} /><span className="finding-detail-title"><strong>{finding.title}</strong><small>{finding.location || 'Source analysis'}</small></span><span className="confidence">{Math.round(finding.confidence * 100)}% <small>confidence</small></span><span className="chevron">⌄</span></button>{expanded && <div className="finding-detail-body"><p>{finding.description}</p><div className="recommendation"><span>RECOMMENDATION</span><p>{finding.recommendation}</p></div>{finding.code_snippet && <code>{finding.code_snippet}</code>}</div>}</div> }

function Transactions({ onOffline }: { onOffline: () => void }) {
  const [address, setAddress] = useState('0x8d31...91f')
  const [transactions, setTransactions] = useState<Array<{ hash: string; version: number; sender: string; type: string; success: boolean; gas_used: number; timestamp?: string }>>([])
  const [loading, setLoading] = useState(false)
  const load = async (event?: FormEvent) => { event?.preventDefault(); setLoading(true); try { setTransactions(await api.transactions(address)) } catch { onOffline(); setTransactions([{ hash: '0xa91f...c204', version: 291842301, sender: address, type: 'entry_function_payload', success: true, gas_used: 4821, timestamp: new Date(Date.now() - 12 * 60000).toISOString() }, { hash: '0xc18b...3ad1', version: 291842110, sender: address, type: 'user_transaction', success: false, gas_used: 8942, timestamp: new Date(Date.now() - 48 * 60000).toISOString() }, { hash: '0x4e01...ae8c', version: 291841885, sender: address, type: 'entry_function_payload', success: true, gas_used: 3210, timestamp: new Date(Date.now() - 120 * 60000).toISOString() }]) } finally { setLoading(false) } }
  useEffect(() => { load() }, [])
  return <PageShell kicker="Live monitoring / Aptos" title={<>Watch the<br /><em>moving parts.</em></>} intro="Track wallet activity, surface anomalous behavior, and keep a durable record of every decision." action={<form className="address-form" onSubmit={load}><input aria-label="Aptos address" value={address} onChange={e => setAddress(e.target.value)} /><button className="button button-dark" disabled={loading}>{loading ? 'Loading…' : 'Monitor address'} <span>↗</span></button></form>}>
    <div className="status-strip"><div><span className="status-dot" /> Monitor active <small> · polling every 5s</small></div><div className="strip-right">{transactions.length || 0} transactions in view <span className="signal-pulse" /></div></div>
    <div className="metric-grid three"><Metric label="Transactions reviewed" value={String(transactions.length || 0).padStart(2, '0')} trend="live" trendType="good" detail="in current address view" /><Metric label="Flagged this period" value="02" trend="1 high" trendType="warn" detail="requires review" /><Metric label="Monitor state" value="ON" trend="Aptos" trendType="neutral" detail="testnet environment" /></div>
    <section className="panel table-panel"><PanelHeader title="Transaction stream" meta={`${transactions.length} EVENTS`} /><div className="table-scroll"><table><thead><tr><th>STATUS</th><th>TRANSACTION</th><th>TYPE</th><th>GAS USED</th><th>TIME</th><th /></tr></thead><tbody>{transactions.map(tx => <tr key={tx.hash}><td><span className={`table-status ${tx.success ? 'success' : 'failed'}`}><i />{tx.success ? 'Clear' : 'Flagged'}</span></td><td><strong className="mono">{tx.hash.slice(0, 13)}…</strong><small className="mono">v{tx.version}</small></td><td>{tx.type.replaceAll('_', ' ')}</td><td>{tx.gas_used.toLocaleString()}</td><td>{tx.timestamp ? relativeTime(tx.timestamp) : '—'}</td><td><button className="icon-button" aria-label={`Inspect transaction ${tx.hash}`}>↗</button></td></tr>)}</tbody></table></div></section>
  </PageShell>
}

function relativeTime(value: string) { const minutes = Math.max(1, Math.round((Date.now() - new Date(value).getTime()) / 60000)); return minutes < 60 ? `${minutes}m ago` : `${Math.round(minutes / 60)}h ago` }

function Agents({ onOffline }: { onOffline: () => void }) {
  const [agents, setAgents] = useState<Agent[]>(fallback.agents)
  const [selected, setSelected] = useState<Agent>(fallback.agents[0])
  const [message, setMessage] = useState('')
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'agent'; text: string }>>([{ role: 'agent', text: 'I’m ready to review your security context. Ask about an exploit path, a policy, or paste a finding for a second opinion.' }])
  const [sending, setSending] = useState(false)
  useEffect(() => { api.agents().then(data => { setAgents(data.agents); setSelected(data.agents[0]) }).catch(onOffline) }, [onOffline])
  const send = async (event: FormEvent) => { event.preventDefault(); if (!message.trim()) return; const current = message; setMessage(''); setMessages(prev => [...prev, { role: 'user', text: current }]); setSending(true); try { const response = await api.chat(selected.id, current); setMessages(prev => [...prev, { role: 'agent', text: response.message }]) } catch { onOffline(); setMessages(prev => [...prev, { role: 'agent', text: 'The live agent is unavailable, but the workspace is still usable. Connect the backend to continue this session.' }]) } finally { setSending(false) } }
  return <PageShell kicker="Intelligence / Specialist agents" title={<>Bring a sharper<br /><em>point of view.</em></>} intro="Six focused agents. One shared context. Ask the question your dashboard cannot." action={<span className="powered-label"><span className="status-dot" /> Powered by On-Demand.io</span>}>
    <div className="agents-layout"><section className="agent-roster panel"><PanelHeader title="Specialists" meta={`${agents.length} AVAILABLE`} />{agents.map(agent => <button key={agent.id} className={`agent-row ${selected.id === agent.id ? 'selected' : ''}`} onClick={() => { setSelected(agent); setMessages([{ role: 'agent', text: `I’m ${agent.name}. ${agent.description} What should we inspect?` }]) }}><span className="agent-avatar" style={{ backgroundColor: agent.color }}>{agent.icon || agent.name[0]}</span><span><strong>{agent.name}</strong><small>{agent.description}</small></span><span className="agent-arrow">↗</span></button>)}</section><section className="agent-chat panel"><div className="chat-head"><span className="agent-avatar large" style={{ backgroundColor: selected.color }}>{selected.icon || selected.name[0]}</span><div><span className="eyebrow">CURRENT SPECIALIST</span><h3>{selected.name}</h3></div><span className="chat-status"><i /> Online</span></div><div className="capability-row">{selected.capabilities.map(item => <span key={item}>{item}</span>)}</div><div className="chat-messages" aria-live="polite">{messages.map((item, i) => <div key={i} className={`chat-message ${item.role}`}><span>{item.role === 'agent' ? selected.name : 'You'}</span><p>{item.text}</p></div>)}{sending && <div className="typing"><i /><i /><i /> Thinking</div>}</div><form className="chat-input" onSubmit={send}><input value={message} onChange={e => setMessage(e.target.value)} placeholder={`Ask ${selected.name} a question…`} aria-label="Message agent" /><button aria-label="Send message" disabled={sending}>↑</button></form></section></div>
  </PageShell>
}

function Compliance({ onOffline }: { onOffline: () => void }) {
  const [policies, setPolicies] = useState<Policy[]>(fallback.policies)
  const [sender, setSender] = useState('0x8d31...91f')
  const [checking, setChecking] = useState(false)
  const [checkResult, setCheckResult] = useState<{ passed: boolean; violations: Array<{ policy_name: string; severity: Severity; message: string }>; policies_checked: number } | null>(null)
  useEffect(() => { api.policies().then(setPolicies).catch(onOffline) }, [onOffline])
  const check = async (e: FormEvent) => { e.preventDefault(); setChecking(true); try { setCheckResult(await api.checkCompliance({ sender, value: 1800000000000, gas_used: 4821 })) } catch { onOffline(); setCheckResult({ passed: false, violations: [{ policy_name: 'Maximum transaction value', severity: 'high', message: 'Transaction exceeds the configured value threshold.' }], policies_checked: policies.length }) } finally { setChecking(false) } }
  return <PageShell kicker="Governance / Policy engine" title={<>Make trust<br /><em>operational.</em></>} intro="Encode your risk appetite as living policy. Every check returns the rule, evidence, and action behind the decision." action={<button className="button button-dark" onClick={() => document.getElementById('policy-check')?.scrollIntoView({ behavior: 'smooth' })}>Run policy check <span>↗</span></button>}>
    <div className="compliance-top"><div className="compliance-score panel"><div className="score-ring"><strong>98</strong><small>%</small></div><div><span className="eyebrow">POLICY COVERAGE</span><h3>Strong controls.<br /><em>Clear evidence.</em></h3><p>Across {policies.length} active policies and 3 monitored chains.</p></div></div><div className="compliance-breakdown panel"><PanelHeader title="Control posture" meta="CURRENT" /><div className="posture-row"><span><i className="posture-dot green" />Passing</span><strong>94%</strong><div><i style={{ width: '94%' }} /></div></div><div className="posture-row"><span><i className="posture-dot orange" />Review</span><strong>4%</strong><div><i style={{ width: '4%' }} /></div></div><div className="posture-row"><span><i className="posture-dot red" />Blocked</span><strong>2%</strong><div><i style={{ width: '2%' }} /></div></div></div></div>
    <div className="compliance-grid"><section className="panel policy-list"><PanelHeader title="Active policies" meta={`${policies.length} RULES`} />{policies.map(policy => <div className="policy-row" key={policy.name}><span className={`policy-icon ${policy.enabled ? 'enabled' : ''}`}>{policy.enabled ? '✓' : '—'}</span><div><strong>{policy.name}</strong><small>{policy.description}</small></div><span className={`severity-tag ${policy.severity}`}>{policy.severity}</span><button className="icon-button" aria-label={`View ${policy.name}`}>↗</button></div>)}</section><section className="panel check-panel" id="policy-check"><PanelHeader title="Test a transaction" meta="LIVE CHECK" /><form onSubmit={check}><label>Sender address<input value={sender} onChange={e => setSender(e.target.value)} /></label><label>Transaction value <span className="input-suffix">APT octas</span><input defaultValue="1,800,000,000,000" /></label><label>Gas used<input defaultValue="4,821" /></label><button className="button button-dark full" disabled={checking}>{checking ? 'Checking policies…' : 'Evaluate transaction'} <span>↗</span></button></form>{checkResult && <div className={`check-result ${checkResult.passed ? 'passed' : 'blocked'}`}><strong>{checkResult.passed ? '✓ Transaction passed' : '× Transaction blocked'}</strong><span>{checkResult.violations.length ? checkResult.violations[0].message : `${checkResult.policies_checked} policies checked successfully.`}</span></div>}</section></div>
  </PageShell>
}

function Workflows({ onOffline }: { onOffline: () => void }) {
  const [workflows, setWorkflows] = useState<Workflow[]>(fallback.workflows)
  const [running, setRunning] = useState<string | null>(null)
  const [result, setResult] = useState<string | null>(null)
  useEffect(() => { api.workflows().then(data => setWorkflows(data.workflows)).catch(onOffline) }, [onOffline])
  const execute = async (workflow: Workflow) => { setRunning(workflow.id); setResult(null); try { const data = await api.executeWorkflow(workflow.id); setResult(data.message || data.status || 'Workflow executed successfully') } catch { onOffline(); setResult('Demo execution queued locally — connect the workflow API to execute live.') } finally { setRunning(null) } }
  return <PageShell kicker="Automation / Orchestration" title={<>Move from<br /><em>signal to action.</em></>} intro="Pre-configured workflows coordinate the right data, analysis, and execution step — without losing the audit trail." action={<span className="powered-label"><span className="status-dot" /> Automation ready</span>}>
    <div className="workflow-list">{workflows.map(workflow => <section className="workflow-card panel" key={workflow.id}><div className="workflow-intro"><span className="workflow-icon">{workflow.icon}</span><span className="eyebrow">ON-DEMAND WORKFLOW</span><h3>{workflow.name}</h3><p>{workflow.description}</p><button className="button button-dark" onClick={() => execute(workflow)} disabled={running === workflow.id}>{running === workflow.id ? 'Executing…' : 'Execute workflow'} <span>↗</span></button>{result && running === null && <small className="workflow-result"><i /> {result}</small>}</div><div className="workflow-steps"><div className="steps-label">EXECUTION PATH <span>{workflow.steps.length} STEPS</span></div>{workflow.steps.map((step, i) => <div className={`workflow-step ${i === 0 ? 'first' : ''}`} key={step.agent}><span>{step.icon}</span><div><strong>{step.agent}</strong><small>{step.task}</small></div>{i < workflow.steps.length - 1 && <b>↓</b>}</div>)}</div></section>)}</div>
  </PageShell>
}

function DemoLab({ onNavigate, onOffline }: { onNavigate: (path: string) => void; onOffline: () => void }) {
  const [demos, setDemos] = useState(fallback.demos)
  const [selected, setSelected] = useState<DemoContract | null>(null)
  useEffect(() => { api.demoContracts().then(data => setDemos(data.contracts)).catch(onOffline) }, [onOffline])
  return <PageShell kicker="Research / Demonstration lab" title={<>See the system<br /><em>under load.</em></>} intro="Intentionally vulnerable contracts, analyzed with the same patterns used in production. A safe way to learn the signal." action={<a className="button button-dark" href="#/scanner">Open source scanner <span>↗</span></a>}>
    <div className="demo-lab-grid">{demos.map((demo, i) => <button className={`demo-card ${selected?.name === demo.name ? 'selected' : ''}`} key={demo.name} onClick={() => setSelected(demo)}><div className="demo-card-top"><span>0{i + 1}</span><span className="card-arrow">↗</span></div><div className={`demo-graphic graphic-${i}`}><span>{i === 0 ? '◈' : i === 1 ? '⌁' : '◇'}</span></div><div className="demo-card-copy"><span className="eyebrow">{i === 0 ? 'APTOS / MOVE' : i === 1 ? 'APTOS / MOVE' : 'APTOS / MOVE'}</span><h3>{demo.name.replaceAll('_', ' ')}</h3><p>{demo.description}</p><div className="demo-severity"><span className="severity-mark critical" /> {demo.critical_count} critical <span className="severity-mark high" /> {demo.high_count} high <b>{demo.vulnerability_count} total</b></div></div></button>)}</div>{selected && <div className="demo-modal-backdrop" onClick={() => setSelected(null)}><section className="demo-modal panel" onClick={e => e.stopPropagation()}><button className="modal-close" onClick={() => setSelected(null)} aria-label="Close demo details">×</button><span className="eyebrow">SELECTED CONTRACT</span><h3>{selected.name.replaceAll('_', ' ')}</h3><p>{selected.description}</p><div className="modal-stats"><Metric label="Critical" value={String(selected.critical_count)} trend="priority" trendType="warn" detail="immediate review" /><Metric label="High" value={String(selected.high_count)} trend="review" trendType="neutral" detail="needs attention" /><Metric label="Total findings" value={String(selected.vulnerability_count)} trend="detected" trendType="good" detail="pattern matches" /></div><a className="button button-dark" href="#/scanner" onClick={() => onNavigate('/scanner')}>Analyze this contract <span>↗</span></a></section></div>}</PageShell>
}

function PageShell({ kicker, title, intro, action, children }: { kicker: string; title: ReactNode; intro: string; action?: ReactNode; children: ReactNode }) {
  return <div className="page-shell section-pad"><div className="page-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> {kicker}</div><h1>{title}</h1><p>{intro}</p></div>{action && <div className="page-action">{action}</div>}</div>{children}</div>
}

function Footer() { return <footer className="footer section-pad"><div className="footer-brand"><span className="brand-mark"><i /><i /><i /></span><strong>ChainSentinel<span className="brand-dot">.</span>ai</strong><p>Blockchain security intelligence<br />for teams that ship value.</p></div><div className="footer-links"><div><span>EXPLORE</span><a href="#/dashboard">Workspace</a><a href="#/scanner">Scanner</a><a href="#/agents">AI agents</a></div><div><span>RESOURCES</span><a href="#/demo">Demo lab</a><a href="http://localhost:8000/docs" target="_blank" rel="noreferrer">API documentation ↗</a><a href="#/compliance">Policy engine</a></div></div><div className="footer-bottom"><span>© 2026 ChainSentinel.ai</span><span>APTOS TESTNET <i className="status-dot" /> OPERATIONAL</span></div></footer>
}

export default App
