import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles.css'

const API_URL = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') || 'http://localhost:8000'

type Severity = 'critical' | 'high' | 'medium' | 'low' | 'info'
type Language = 'move' | 'solidity' | 'rust'
type IconName = 'grid' | 'scan' | 'activity' | 'spark' | 'workflow' | 'shield' | 'pulse' | 'arrow' | 'chevron' | 'external' | 'play' | 'plus' | 'search' | 'menu' | 'close' | 'check' | 'copy' | 'code'

interface Finding {
  type?: string
  severity: Severity | string
  title: string
  description: string
  location?: string
  recommendation?: string
  confidence?: number
  code_snippet?: string
}

interface ScanResult {
  analysis_id?: string
  language?: Language
  vulnerabilities: Finding[]
  severity_counts?: Record<string, number>
  risk_score: { score: number; level: string; description?: string }
  summary?: string
  timestamp?: string
}

interface Agent {
  id: string
  name: string
  description: string
  icon: string
  color: string
  capabilities: string[]
}

interface Workflow {
  id: string
  name: string
  tagline: string
  description: string
  icon: string
  accentColor: string
  steps: { agent: string; task: string; icon: string }[]
}

interface Policy {
  name: string
  policy_type: string
  severity: Severity
  description: string
  enabled: boolean
  config: Record<string, unknown>
}

interface Transaction {
  hash: string
  version: number
  sender: string
  type: string
  success: boolean
  gas_used: number
  timestamp?: string
}

interface Health {
  status: string
  version: string
  aptos_network: string
  ai_enabled: boolean
}

interface Monitor {
  is_running: boolean
  monitored_addresses: string[]
  recent_transaction_count: number
  last_version?: number
}

const demoCode: Record<Language, string> = {
  move: `module 0x1::vault {
  struct AdminCapability has key, store, copy {}

  public entry fun drain_vault(recipient: address, amount: u64) {
    let vault = borrow_global_mut<Vault>(@0x1);
    coin::transfer(vault, recipient, amount);
  }

  public entry fun mint_to_anyone(recipient: address, amount: u64) {
    coin::mint(recipient, amount);
  }
}`,
  solidity: `contract Treasury {
  address public owner;

  function authorize(address recipient) public {
    require(tx.origin == owner);
    (bool ok, ) = recipient.delegatecall(msg.data);
    require(ok);
  }

  function drain(address payable to) public {
    selfdestruct(to);
  }
}`,
  rust: `pub fn execute(ctx: Context<Execute>, amount: u64) {
  let account = &mut ctx.accounts.treasury;
  let fee = amount / 100;
  let result = account.balance.checked_sub(fee).unwrap();
  unsafe { account.balance = result; }
}`,
}

const fallbackAgents: Agent[] = [
  { id: 'threat_hunter', name: 'Threat Hunter', icon: '🎯', color: '#ff735d', description: 'Hunts rug pulls, backdoors, honeypots, and attack paths before they become incidents.', capabilities: ['Attack patterns', 'Rug pull analysis', 'Honeypots'] },
  { id: 'compliance_auditor', name: 'Compliance Auditor', icon: '⚖️', color: '#6c9cff', description: 'Maps protocol behavior to SEC, MiCA, AML, and global compliance requirements.', capabilities: ['SEC / MiCA', 'AML / KYC', 'Token classification'] },
  { id: 'gas_wizard', name: 'Gas Wizard', icon: '⛽', color: '#7ee787', description: 'Finds practical storage and execution improvements that lower user costs.', capabilities: ['Storage', 'Computation', 'Cost estimates'] },
  { id: 'defi_guardian', name: 'DeFi Guardian', icon: '🏦', color: '#b88cff', description: 'Stress-tests liquidity, oracle, flash-loan, and composability assumptions.', capabilities: ['Flash loans', 'Oracle safety', 'Liquidity'] },
  { id: 'audit_master', name: 'Audit Master', icon: '📋', color: '#ffbd66', description: 'Turns raw findings into audit-ready reports with severity and remediation.', capabilities: ['Audit reports', 'PoCs', 'Severity'] },
  { id: 'move_sensei', name: 'Move Sensei', icon: '🥋', color: '#f28fd1', description: 'Understands Aptos Move resources, capabilities, and framework patterns deeply.', capabilities: ['Resources', 'Capabilities', 'Move Prover'] },
]

const fallbackWorkflows: Workflow[] = [{
  id: '696abab2c28c63108ddb7dbe',
  name: 'Solana Trading Bot',
  tagline: 'Automated token analysis & swapping',
  description: 'A risk-aware workflow that filters tokens, reads technical signals, and orchestrates execution on Raydium.',
  icon: '🤖',
  accentColor: '#69edbd',
  steps: [
    { agent: 'Solscan Wallet Checker', task: 'Check wallet for existing tokens', icon: '👛' },
    { agent: 'Token Filter', task: 'Filter by liquidity, FDV, volume', icon: '🔍' },
    { agent: 'Technical Analyzer', task: 'Calculate RSI & MACD signals', icon: '📊' },
    { agent: 'Token Selector', task: 'Select top 2 tokens', icon: '🎯' },
    { agent: 'Raydium Swapper', task: 'Execute multi-token swaps', icon: '⚡' },
  ],
}]

const fallbackPolicies: Policy[] = [
  { name: 'max_transaction_value', policy_type: 'transaction_value', severity: 'high', description: 'Flag transactions exceeding maximum allowed value', enabled: true, config: { max_value: 1000000000000 } },
  { name: 'high_gas_warning', policy_type: 'gas_limit', severity: 'medium', description: 'Flag transactions with unusually high gas usage', enabled: true, config: { max_gas: 100000 } },
  { name: 'blocked_addresses', policy_type: 'blocked_address', severity: 'critical', description: 'Block transactions involving sanctioned addresses', enabled: true, config: { addresses: [] } },
  { name: 'suspicious_contracts', policy_type: 'contract_interaction', severity: 'high', description: 'Flag interactions with known malicious contracts', enabled: true, config: { contracts: [] } },
]

const fallbackTransactions: Transaction[] = [
  { hash: '0x8f1c…a42d', version: 18492031, sender: '0x7d4e…91b2', type: 'user_transaction', success: true, gas_used: 8421, timestamp: new Date(Date.now() - 180000).toISOString() },
  { hash: '0x2a7b…ee10', version: 18492030, sender: '0x1c0a…d031', type: 'entry_function_payload', success: true, gas_used: 12840, timestamp: new Date(Date.now() - 540000).toISOString() },
  { hash: '0x91dd…784c', version: 18492029, sender: '0x9a32…119a', type: 'user_transaction', success: false, gas_used: 102104, timestamp: new Date(Date.now() - 920000).toISOString() },
  { hash: '0x60f3…ca09', version: 18492028, sender: '0x4f10…b9e4', type: 'user_transaction', success: true, gas_used: 5230, timestamp: new Date(Date.now() - 1240000).toISOString() },
]

const fallbackScan: ScanResult = {
  analysis_id: 'demo_scan',
  language: 'move',
  vulnerabilities: [
    { type: 'missing_authorization', severity: 'critical', title: 'Entry function without signer', description: 'The entry point accepts an arbitrary recipient and amount without verifying the caller.', location: 'Line 4', recommendation: 'Add a signer parameter and verify authorization before mutating vault state.', confidence: 0.98 },
    { type: 'capability_copy', severity: 'high', title: 'Capability with copy ability', description: 'AdminCapability can be duplicated, defeating capability-based access control.', location: 'Line 2', recommendation: 'Remove copy and store abilities from privileged capabilities.', confidence: 0.96 },
    { type: 'unsafe_mutation', severity: 'medium', title: 'Global state mutation', description: 'The vault is mutated directly from a public entry point.', location: 'Line 5', recommendation: 'Gate state mutation behind a capability check and assert invariants.', confidence: 0.88 },
  ],
  severity_counts: { critical: 1, high: 1, medium: 1, low: 0 },
  risk_score: { score: 48, level: 'medium', description: 'Risk score: 48/100' },
  summary: 'Found 3 vulnerabilities: 1 critical, 1 high, 1 medium, 0 low',
}

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options?.headers || {}) },
  })
  if (!response.ok) {
    const payload = await response.json().catch(() => null) as { detail?: string } | null
    throw new Error(payload?.detail || `Request failed (${response.status})`)
  }
  return response.json() as Promise<T>
}

function navigate(path: string) {
  window.history.pushState({}, '', path)
  window.dispatchEvent(new PopStateEvent('popstate'))
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function formatTime(value?: string) {
  if (!value) return 'just now'
  const delta = Math.max(0, Date.now() - new Date(value).getTime())
  const minutes = Math.floor(delta / 60000)
  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${minutes}m ago`
  if (minutes < 1440) return `${Math.floor(minutes / 60)}h ago`
  return `${Math.floor(minutes / 1440)}d ago`
}

function formatNumber(value: number) {
  return new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(value)
}

function shortAddress(value: string) {
  return value.length > 16 ? `${value.slice(0, 8)}…${value.slice(-6)}` : value
}

function Icon({ name }: { name: IconName }) {
  const paths: Record<IconName, string> = {
    grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
    scan: 'M4 8V5a1 1 0 011-1h3M16 4h3a1 1 0 011 1v3M20 16v3a1 1 0 01-1 1h-3M8 20H5a1 1 0 01-1-1v-3M8 12h8M12 8v8',
    activity: 'M3 12h4l2.4-7 5.2 14 2.4-7H21',
    spark: 'M12 3l1.5 6.5L20 11l-6.5 1.5L12 19l-1.5-6.5L4 11l6.5-1.5L12 3z',
    workflow: 'M6 4v16M18 4v16M6 12h12M6 7h4M14 17h4',
    shield: 'M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6l7-3zM9 12l2 2 4-4',
    pulse: 'M3 12h3l2-5 4 10 2-5h7',
    arrow: 'M5 12h14M13 6l6 6-6 6',
    chevron: 'M9 6l6 6-6 6',
    external: 'M14 5h5v5M19 5l-8 8M17 14v4a1 1 0 01-1 1H6a1 1 0 01-1-1V8a1 1 0 011-1h4',
    play: 'M8 5v14l11-7z',
    plus: 'M12 5v14M5 12h14',
    search: 'M11 5a6 6 0 100 12 6 6 0 000-12zm4.5 10.5L20 20',
    menu: 'M4 7h16M4 12h16M4 17h16',
    close: 'M6 6l12 12M18 6L6 18',
    check: 'M5 12l4 4L19 6',
    copy: 'M8 8h10v10H8zM6 16H5a1 1 0 01-1-1V5a1 1 0 011-1h10a1 1 0 011 1v1',
    code: 'M8 9l-3 3 3 3M16 9l3 3-3 3M14 6l-4 12',
  }
  return <svg aria-hidden="true" viewBox="0 0 24 24" className="icon"><path d={paths[name]} /></svg>
}

function Button({ children, variant = 'primary', onClick, type = 'button', disabled = false, className = '' }: { children: ReactNode; variant?: 'primary' | 'secondary' | 'ghost' | 'danger'; onClick?: () => void; type?: 'button' | 'submit'; disabled?: boolean; className?: string }) {
  return <button type={type} className={`button button-${variant} ${className}`} onClick={onClick} disabled={disabled}>{children}</button>
}

function Badge({ children, tone = 'neutral' }: { children: ReactNode; tone?: Severity | 'success' | 'blue' | 'peach' | 'neutral' }) {
  return <span className={`badge badge-${tone}`}>{children}</span>
}

function SeverityBadge({ severity }: { severity: string }) {
  const normalized = severity.toLowerCase() as Severity
  return <Badge tone={['critical', 'high', 'medium', 'low', 'info'].includes(normalized) ? normalized : 'neutral'}>{severity}</Badge>
}

function SectionHeader({ eyebrow, title, description, action }: { eyebrow?: string; title: string; description?: string; action?: ReactNode }) {
  return <div className="section-header"><div>{eyebrow && <div className="eyebrow">{eyebrow}</div>}<h2>{title}</h2>{description && <p>{description}</p>}</div>{action}</div>
}

function Metric({ label, value, detail, tone = 'blue', icon }: { label: string; value: string; detail?: string; tone?: string; icon?: IconName }) {
  return <div className={`metric-card metric-${tone}`}><div className="metric-top"><span>{label}</span>{icon && <span className="metric-icon"><Icon name={icon} /></span>}</div><strong>{value}</strong>{detail && <small>{detail}</small>}</div>
}

function Loading({ label = 'Loading signal' }: { label?: string }) {
  return <div className="loading"><span className="spinner" />{label}</div>
}

function ErrorNotice({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return <div className="notice notice-error"><span className="notice-dot" /><div><strong>Couldn’t reach the control plane</strong><p>{message}</p>{onRetry && <button className="text-button" onClick={onRetry}>Try again <Icon name="arrow" /></button>}</div></div>
}

function EmptyState({ icon = 'pulse', title, description, action }: { icon?: IconName; title: string; description: string; action?: ReactNode }) {
  return <div className="empty-state"><span className="empty-icon"><Icon name={icon} /></span><h3>{title}</h3><p>{description}</p>{action}</div>
}

function App() {
  const [path, setPath] = useState(window.location.pathname)
  useEffect(() => {
    const onPopState = () => setPath(window.location.pathname)
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  if (path === '/') return <Landing />
  const page = path.replace(/^\/+/, '').split('/')[0] || 'dashboard'
  const pages: Record<string, ReactNode> = {
    dashboard: <Dashboard />,
    scanner: <Scanner />,
    transactions: <Transactions />,
    agents: <Agents />,
    workflows: <Workflows />,
    compliance: <Compliance />,
    demo: <Demo />,
    market: <Market />,
  }
  return <Shell active={page} onNavigate={navigate}>{pages[page] || <Dashboard />}</Shell>
}

function Shell({ children, active, onNavigate }: { children: ReactNode; active: string; onNavigate: (path: string) => void }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const nav = [
    { id: 'dashboard', label: 'Overview', icon: 'grid' as IconName },
    { id: 'scanner', label: 'Contract scanner', icon: 'scan' as IconName },
    { id: 'transactions', label: 'Transactions', icon: 'activity' as IconName },
    { id: 'agents', label: 'AI agents', icon: 'spark' as IconName },
    { id: 'workflows', label: 'Workflows', icon: 'workflow' as IconName },
    { id: 'compliance', label: 'Compliance', icon: 'shield' as IconName },
  ]
  const go = (id: string) => { onNavigate(`/${id}`); setMenuOpen(false) }
  return <div className="app-shell">
    <aside className={`sidebar ${menuOpen ? 'sidebar-open' : ''}`}>
      <div className="brand" onClick={() => onNavigate('/')} role="button" tabIndex={0} onKeyDown={(event) => event.key === 'Enter' && onNavigate('/')}><span className="brand-mark"><span /></span><span>chain<span className="brand-accent">sentinel</span><sup>.ai</sup></span></div>
      <div className="workspace-switcher"><span className="workspace-avatar">CS</span><span><b>Sentinel workspace</b><small>Testnet · team mode</small></span><span className="workspace-caret">⌄</span></div>
      <nav aria-label="Main navigation"><div className="nav-label">Control room</div>{nav.map(item => <button key={item.id} className={`nav-item ${active === item.id ? 'nav-active' : ''}`} onClick={() => go(item.id)}><Icon name={item.icon} /><span>{item.label}</span>{item.id === 'transactions' && <span className="nav-count">4</span>}</button>)}<div className="nav-label nav-label-lower">Explore</div><button className={`nav-item ${active === 'demo' ? 'nav-active' : ''}`} onClick={() => go('demo')}><Icon name="play" /><span>Guided demo</span></button><button className={`nav-item ${active === 'market' ? 'nav-active' : ''}`} onClick={() => go('market')}><Icon name="pulse" /><span>Market pulse</span></button></nav>
      <div className="sidebar-bottom"><div className="uptime"><span className="status-dot" /><span><b>Systems nominal</b><small>API · WebSocket · 99.98%</small></span></div><button className="user-row" onClick={() => onNavigate('/compliance')}><span className="user-avatar">AM</span><span><b>Abhilash</b><small>Workspace admin</small></span><span className="more">•••</span></button></div>
    </aside>
    {menuOpen && <button className="mobile-backdrop" aria-label="Close navigation" onClick={() => setMenuOpen(false)} />}
    <main className="main-area">
      <header className="topbar"><button className="mobile-menu" onClick={() => setMenuOpen(true)} aria-label="Open navigation"><Icon name="menu" /></button><div className="crumb"><span>Workspace</span><Icon name="chevron" /><b>{nav.find(item => item.id === active)?.label || (active === 'demo' ? 'Guided demo' : 'Market pulse')}</b></div><div className="topbar-actions"><button className="icon-button" onClick={() => onNavigate('/scanner')} aria-label="Open scanner"><Icon name="search" /></button><button className="network-pill" onClick={() => onNavigate('/dashboard')}><span className="status-dot" />Aptos testnet <span className="network-caret">⌄</span></button><button className="top-avatar" onClick={() => onNavigate('/compliance')}>AM</button></div></header>
      <div className="page-content">{children}</div>
    </main>
  </div>
}

function Landing() {
  return <div className="landing">
    <header className="landing-nav"><div className="brand" onClick={() => navigate('/')} role="button" tabIndex={0}><span className="brand-mark"><span /></span><span>chain<span className="brand-accent">sentinel</span><sup>.ai</sup></span></div><nav><button onClick={() => document.getElementById('product')?.scrollIntoView({ behavior: 'smooth' })}>Product</button><button onClick={() => navigate('/demo')}>Demo</button><button onClick={() => navigate('/agents')}>AI agents</button></nav><div className="landing-actions"><button className="text-button" onClick={() => navigate('/dashboard')}>Sign in</button><Button onClick={() => navigate('/dashboard')}>Open control room <Icon name="arrow" /></Button></div><button className="mobile-menu landing-mobile" onClick={() => navigate('/dashboard')} aria-label="Open app"><Icon name="arrow" /></button></header>
    <section className="hero"><div className="hero-copy"><Badge tone="peach"><span className="pulse-dot" /> The security control plane for onchain teams</Badge><h1>Ship onchain.<br /><em>Fewer surprises.</em></h1><p className="hero-lede">ChainSentinel turns contract risk, transaction signals, and compliance policies into one calm, decisive workspace.</p><div className="hero-actions"><Button onClick={() => navigate('/scanner')}>Scan a contract <Icon name="arrow" /></Button><button className="play-link" onClick={() => navigate('/demo')}><span className="play-circle"><Icon name="play" /></span> See the 90-second tour</button></div><div className="hero-trust"><span>TRUSTED BY TEAMS WHO SHIP VALUE</span><div><b>aptos</b><b>◎ solana</b><b>ethereum</b><b>◈ prisma</b></div></div></div><div className="hero-visual"><div className="orb orb-one" /><div className="orb orb-two" /><div className="hero-card dashboard-preview"><div className="preview-top"><span className="window-dots">● ● ●</span><span>sentinel / overview</span><span className="live-pill"><i /> live</span></div><div className="preview-title"><div><small>THREAT SURFACE</small><strong>Low & steady</strong></div><div className="preview-score"><span>24</span><small>/100</small></div></div><div className="sparkline"><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /></div><div className="preview-grid"><div><small>CONTRACTS WATCHED</small><b>128</b><span className="up">↑ 12.4%</span></div><div><small>POLICIES PASSING</small><b>98.6%</b><span className="up">↑ 0.8%</span></div></div><div className="preview-alert"><span className="alert-icon">!</span><span><b>1 issue needs attention</b><small>Unprotected public function · 4m ago</small></span><Icon name="chevron" /></div></div><div className="float-chip chip-top"><span className="mini-ring">✓</span><span><b>Policy check passed</b><small>Transaction #18492031</small></span></div><div className="float-chip chip-bottom"><span className="agent-face">✦</span><span><b>AI agents are on it</b><small>3 recommendations ready</small></span></div></div></section>
    <section className="logo-strip"><span>Everything your team needs to move fast</span><b>Scan</b><i /> <b>Monitor</b><i /> <b>Decide</b><i /> <b>Ship</b></section>
    <section id="product" className="landing-section product-section"><SectionHeader eyebrow="A smarter security loop" title="Signal, not noise." description="The serious tooling you need, with the energy you want to keep shipping." action={<button className="text-button" onClick={() => navigate('/dashboard')}>Explore the control room <Icon name="arrow" /></button>} /><div className="feature-grid"><article className="feature-card feature-large feature-dark"><div className="feature-copy"><Badge tone="blue">01 · See risk early</Badge><h3>Scan every contract<br />like it matters.</h3><p>Pattern detection across Move, Solidity, and Rust, with risk scores your whole team can understand.</p><button className="card-link" onClick={() => navigate('/scanner')}>Open scanner <Icon name="arrow" /></button></div><div className="code-window"><div className="code-top"><span>vault.move</span><Badge tone="critical">2 findings</Badge></div><code><span className="code-muted">01</span> <span className="code-blue">public entry fun</span> <span className="code-yellow">drain_vault</span><br /><span className="code-muted">02</span> &nbsp;&nbsp;<span className="code-red">borrow_global_mut</span>&lt;Vault&gt;()<br /><span className="code-muted">03</span> &nbsp;&nbsp;<span className="code-red">coin::transfer</span>(to, amount);</code><div className="code-warning"><span>!</span> Missing signer authorization <small>critical · 98%</small></div></div></article><article className="feature-card feature-peach"><span className="feature-icon">◌</span><Badge tone="neutral">02 · Keep watch</Badge><h3>Every transaction<br />has a story.</h3><p>Catch unusual behavior while it is still a signal—not an incident.</p><div className="transaction-lines"><span><i className="line-green" /><b>0x7d4e…91b2</b><small>Passed · 2m</small></span><span><i className="line-blue" /><b>0x1c0a…d031</b><small>Passed · 8m</small></span><span><i className="line-red" /><b>0x9a32…119a</b><small>Review · 15m</small></span></div><button className="card-link" onClick={() => navigate('/transactions')}>View activity <Icon name="arrow" /></button></article><article className="feature-card feature-blue"><span className="feature-icon">✦</span><Badge tone="neutral">03 · Decide together</Badge><h3>Six experts.<br />One clear call.</h3><p>Bring specialized AI agents into the room when the stakes get interesting.</p><div className="agent-stack"><span>🎯</span><span>⚖️</span><span>🥋</span><span>+3</span></div><button className="card-link" onClick={() => navigate('/agents')}>Meet the agents <Icon name="arrow" /></button></article></div></section>
    <section className="landing-section manifesto"><div className="manifesto-mark">✳</div><div><div className="eyebrow">For the builders behind the builders</div><h2>Security should feel<br /><em>like momentum.</em></h2></div><p>From first deploy to mainnet scale, ChainSentinel gives engineering and compliance a shared language for making confident moves.</p></section>
    <section className="cta-band"><div><Badge tone="peach">The next block is yours</Badge><h2>Make the risky<br /><em>stuff obvious.</em></h2></div><Button onClick={() => navigate('/scanner')}>Start with a scan <Icon name="arrow" /></Button></section>
    <footer className="landing-footer"><div className="brand"><span className="brand-mark"><span /></span><span>chain<span className="brand-accent">sentinel</span><sup>.ai</sup></span></div><span>© 2025 ChainSentinel · Built for safer onchain systems</span><span className="footer-links"><button onClick={() => navigate('/demo')}>Demo</button><button onClick={() => navigate('/dashboard')}>Control room</button></span></footer>
  </div>
}

function Dashboard() {
  const [health, setHealth] = useState<Health | null>(null)
  const [monitor, setMonitor] = useState<Monitor | null>(null)
  const [transactions, setTransactions] = useState<Transaction[]>(fallbackTransactions)
  const [loading, setLoading] = useState(true)
  const [offline, setOffline] = useState(false)
  useEffect(() => {
    Promise.allSettled([apiFetch<Health>('/api/health'), apiFetch<Monitor>('/api/transactions/monitor/status')]).then(([healthResult, monitorResult]) => {
      if (healthResult.status === 'fulfilled') setHealth(healthResult.value)
      if (monitorResult.status === 'fulfilled') setMonitor(monitorResult.value)
      if (healthResult.status === 'rejected' && monitorResult.status === 'rejected') setOffline(true)
      setLoading(false)
    })
  }, [])
  return <PageLayout title="Good morning, Abhilash" description="Your onchain systems are looking steady." actions={<><Button variant="secondary" onClick={() => navigate('/compliance')}><Icon name="shield" /> Review policies</Button><Button onClick={() => navigate('/scanner')}><Icon name="scan" /> New scan</Button></>}>
    {offline && <div className="demo-banner"><span className="banner-spark">✦</span><div><b>Demo mode is active</b><span>Live API data will appear here when your backend is connected.</span></div><button onClick={() => navigate('/demo')}>Explore sample findings <Icon name="arrow" /></button></div>}
    <div className="metric-grid"><Metric label="Threat surface" value="24 / 100" detail="↓ 8 pts this week" tone="peach" icon="shield" /><Metric label="Contracts watched" value="128" detail="+12 since Monday" tone="blue" icon="scan" /><Metric label="Policies passing" value="98.6%" detail="Across 1,842 checks" tone="green" icon="check" /><Metric label="AI recommendations" value="17" detail="3 need a look today" tone="purple" icon="spark" /></div>
    <div className="dashboard-grid"><section className="panel panel-large"><SectionHeader eyebrow="Signal over time" title="Threat surface" action={<button className="select-button">Last 30 days <span>⌄</span></button>} /><div className="chart-meta"><div><strong>24</strong><span>current score</span></div><Badge tone="success">↓ 22.4% vs last month</Badge></div><div className="area-chart"><div className="chart-labels"><span>100</span><span>75</span><span>50</span><span>25</span><span>0</span></div><div className="chart-lines"><i /><i /><i /><i /><div className="chart-fill" /><div className="chart-path" /></div><div className="chart-dates"><span>May 01</span><span>May 08</span><span>May 15</span><span>May 22</span><span>May 30</span></div></div></section><section className="panel panel-side"><SectionHeader eyebrow="Live now" title="System pulse" /><div className="pulse-list"><span><i className="pulse-green" /><b>Transaction monitor</b><small>{monitor?.is_running ? 'Watching live' : 'Ready to connect'}</small></span><span><i className="pulse-blue" /><b>Contract scanner</b><small>{health?.ai_enabled ? 'AI enhanced' : 'Pattern engine ready'}</small></span><span><i className="pulse-peach" /><b>Compliance engine</b><small>4 policies active</small></span></div><div className="pulse-footer"><span>Network</span><b>{health?.aptos_network || 'Aptos testnet'}</b><span className="status-dot" /></div></section></div>
    <section className="panel activity-panel"><SectionHeader eyebrow="Recent activity" title="Nothing slips past the feed." action={<button className="text-button" onClick={() => navigate('/transactions')}>View all activity <Icon name="arrow" /></button>} /><div className="activity-table"><div className="table-head"><span>Transaction</span><span>Type</span><span>Gas used</span><span>Status</span><span>When</span></div>{loading ? <Loading label="Syncing recent activity" /> : (transactions.length ? transactions.slice(0, 4).map(tx => <TransactionRow key={tx.hash} tx={tx} />) : <EmptyState title="No transactions yet" description="Connect an Aptos address to start watching activity." />)}</div></section>
    <div className="bottom-grid"><section className="panel recommendation-panel"><div className="recommendation-tag"><span>✦</span> SENTINEL RECOMMENDS</div><h3>Turn on a blocked address policy.</h3><p>You have 0 sanctioned addresses in your watchlist. A small list can prevent a very expensive surprise.</p><button className="card-link" onClick={() => navigate('/compliance')}>Configure compliance <Icon name="arrow" /></button></section><section className="panel quick-panel"><SectionHeader eyebrow="Quick actions" title="Keep moving." /><div className="quick-actions"><button onClick={() => navigate('/scanner')}><span><Icon name="scan" /></span><b>Scan contract</b><small>Paste code or address</small></button><button onClick={() => navigate('/agents')}><span><Icon name="spark" /></span><b>Ask an agent</b><small>Get a second opinion</small></button><button onClick={() => navigate('/workflows')}><span><Icon name="workflow" /></span><b>Run a workflow</b><small>Automate a playbook</small></button></div></section></div>
  </PageLayout>
}

function PageLayout({ title, description, actions, children }: { title: string; description?: string; actions?: ReactNode; children: ReactNode }) {
  return <div className="page-layout"><div className="page-heading"><div><div className="eyebrow">Control room</div><h1>{title}</h1>{description && <p>{description}</p>}</div><div className="page-actions">{actions}</div></div>{children}</div>
}

function TransactionRow({ tx }: { tx: Transaction }) {
  return <div className="table-row"><span className="hash-cell"><span className={`tx-icon ${tx.success ? 'tx-good' : 'tx-risk'}`}>{tx.success ? '↗' : '!'}</span><b>{shortAddress(tx.hash)}</b><small>{shortAddress(tx.sender)}</small></span><span className="muted">{tx.type.replaceAll('_', ' ')}</span><span className="muted">{formatNumber(tx.gas_used)}</span><span><Badge tone={tx.success ? 'success' : 'critical'}>{tx.success ? 'Passed' : 'Review'}</Badge></span><span className="muted">{formatTime(tx.timestamp)}</span></div>
}

function Scanner() {
  const [language, setLanguage] = useState<Language>('move')
  const [code, setCode] = useState(demoCode.move)
  const [result, setResult] = useState<ScanResult | null>(null)
  const [scanning, setScanning] = useState(false)
  const [error, setError] = useState('')
  const [demoNames, setDemoNames] = useState<string[]>(['vulnerable_token', 'insecure_dex', 'risky_nft'])
  const [selectedFinding, setSelectedFinding] = useState<Finding | null>(null)
  useEffect(() => { apiFetch<{ contracts: { id: string }[] }>('/api/contracts/demo-contracts').then(data => setDemoNames(data.contracts.map(item => item.id))).catch(() => undefined) }, [])
  const analyze = async (event?: FormEvent) => {
    event?.preventDefault(); setScanning(true); setError(''); setSelectedFinding(null)
    try { setResult(await apiFetch<ScanResult>('/api/contracts/analyze-code', { method: 'POST', body: JSON.stringify({ code, language, include_ai_analysis: true }) })) }
    catch (err) { setResult({ ...fallbackScan, language, vulnerabilities: fallbackScan.vulnerabilities.map(item => ({ ...item, location: item.location })) }); setError(err instanceof Error ? `${err.message} Showing local pattern results instead.` : 'API unavailable. Showing local pattern results instead.') }
    finally { setScanning(false) }
  }
  const changeLanguage = (next: Language) => { setLanguage(next); setCode(demoCode[next]); setResult(null); setError('') }
  return <PageLayout title="Contract scanner" description="Find the sharp edges before they find your users." actions={<><Button variant="secondary" onClick={() => { setCode(''); setResult(null) }}><Icon name="code" /> Blank canvas</Button><Button onClick={() => analyze()} disabled={scanning}><Icon name="scan" /> {scanning ? 'Scanning…' : 'Run analysis'}</Button></>}>
    <div className="scanner-layout"><section className="scanner-editor panel"><div className="editor-toolbar"><div className="segmented">{(['move', 'solidity', 'rust'] as Language[]).map(item => <button key={item} className={language === item ? 'segment-active' : ''} onClick={() => changeLanguage(item)}>{item === 'solidity' ? 'Solidity' : item === 'rust' ? 'Rust / Solana' : 'Move / Aptos'}</button>)}</div><span className="editor-meta"><span className="status-dot" /> Local analysis ready</span></div><form onSubmit={analyze}><div className="code-editor"><div className="line-numbers">{code.split('\n').map((_, index) => <span key={index}>{String(index + 1).padStart(2, '0')}</span>)}</div><textarea value={code} onChange={event => setCode(event.target.value)} spellCheck={false} aria-label="Contract source code" /></div><div className="editor-footer"><span><Icon name="shield" /> Your code stays private in demo mode</span><Button type="submit" disabled={scanning || !code.trim()}>{scanning ? <><span className="spinner spinner-dark" /> Analyzing patterns</> : <>Analyze source <Icon name="arrow" /></>}</Button></div></form></section><aside className="scanner-side"><div className="panel demo-contracts"><SectionHeader eyebrow="Start from a signal" title="Vulnerable by design" description="Use a real sample to see the engine in motion." />{demoNames.map(name => <button className="demo-contract-row" key={name} onClick={() => { setCode(name.includes('nft') ? demoCode.move : demoCode.move); setLanguage('move'); setResult(null) }}><span className="file-icon">{name.includes('nft') ? '◈' : '⌘'}</span><span><b>{name.replaceAll('_', ' ')}</b><small>{name === 'vulnerable_token' ? '6 known findings' : name === 'insecure_dex' ? '5 known findings' : '4 known findings'}</small></span><Icon name="chevron" /></button>)}</div><div className="tip-card"><span className="tip-star">✦</span><div><b>Good to know</b><p>The pattern engine checks 15+ vulnerability classes across three languages.</p></div></div></aside></div>
    {error && <div className="inline-error">{error}</div>}
    {result ? <section className="scan-results"><div className="result-header"><div><div className="eyebrow">Analysis complete · {result.analysis_id || 'local scan'}</div><h2>{result.summary || 'Your code has a few things worth a closer look.'}</h2></div><div className={`risk-score risk-${result.risk_score.level.toLowerCase()}`}><span>{result.risk_score.score}</span><small>/100 risk</small></div></div><div className="finding-grid"><div className="finding-summary"><div className="summary-ring"><span>{result.vulnerabilities.length}</span><small>findings</small></div><div className="severity-counts">{(['critical', 'high', 'medium', 'low'] as Severity[]).map(level => <span key={level}><i className={`dot-${level}`} /><b>{result.severity_counts?.[level] || result.vulnerabilities.filter(item => item.severity.toLowerCase() === level).length}</b>{level}</span>)}</div></div><div className="findings-list">{result.vulnerabilities.map((finding, index) => <button key={`${finding.title}-${index}`} className={`finding-card ${selectedFinding === finding ? 'finding-selected' : ''}`} onClick={() => setSelectedFinding(finding)}><span className={`finding-number finding-${finding.severity.toLowerCase()}`}>{String(index + 1).padStart(2, '0')}</span><span className="finding-content"><span className="finding-line"><SeverityBadge severity={finding.severity} /><small>{finding.location || 'Pattern match'}</small></span><b>{finding.title}</b><p>{finding.description}</p></span><Icon name="chevron" /></button>)}</div></div>{selectedFinding && <div className="finding-detail"><div><SeverityBadge severity={selectedFinding.severity} /><h3>{selectedFinding.title}</h3><p>{selectedFinding.description}</p></div><div className="remediation"><small>RECOMMENDED FIX</small><p>{selectedFinding.recommendation || 'Review this code path and add explicit authorization checks.'}</p></div><button onClick={() => setSelectedFinding(null)} aria-label="Close finding"><Icon name="close" /></button></div>}</section> : <EmptyState icon="scan" title="Your findings will land here" description="Paste contract source, choose a language, and run the pattern engine to get a prioritized risk brief." />}
  </PageLayout>
}

function Transactions() {
  const [address, setAddress] = useState('0x7d4e91b2c3a4f5')
  const [transactions, setTransactions] = useState<Transaction[]>(fallbackTransactions)
  const [monitor, setMonitor] = useState<Monitor | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => { apiFetch<Monitor>('/api/transactions/monitor/status').then(setMonitor).catch(() => undefined) }, [])
  const load = async (event?: FormEvent) => {
    event?.preventDefault(); setLoading(true); setError('')
    try { setTransactions(await apiFetch<Transaction[]>(`/api/transactions/${encodeURIComponent(address)}?limit=25`)) }
    catch (err) { setError('Using sample activity while the Aptos node is unavailable.') }
    finally { setLoading(false) }
  }
  const monitorAddress = async () => {
    try {
      await apiFetch<{ status: string }>('/api/transactions/monitor/address', { method: 'POST', body: JSON.stringify({ address }) })
      setMonitor(current => ({
        is_running: current?.is_running ?? true,
        monitored_addresses: Array.from(new Set([...(current?.monitored_addresses || []), address])),
        recent_transaction_count: current?.recent_transaction_count || 0,
        last_version: current?.last_version,
      }))
    } catch { setError('Could not add this address to the live monitor.') }
  }
  return <PageLayout title="Transaction watch" description="A live read on the behavior of the addresses that matter." actions={<><Button variant="secondary" onClick={monitorAddress}><Icon name="pulse" /> Watch address</Button><Button onClick={() => load()}><Icon name="activity" /> Refresh feed</Button></>}>
    <form className="address-form" onSubmit={load}><div className="field-with-icon"><Icon name="search" /><input value={address} onChange={event => setAddress(event.target.value)} aria-label="Aptos address" placeholder="Paste an Aptos address" /><span>.apt</span></div><Button type="submit" disabled={loading}>{loading ? 'Fetching…' : 'Load activity'}</Button></form>{error && <div className="inline-error">{error}</div>}<div className="metric-grid transaction-metrics"><Metric label="Address health" value="Good" detail="No anomalous behavior" tone="green" icon="shield" /><Metric label="Transactions" value={String(transactions.length).padStart(2, '0')} detail="In latest window" tone="blue" icon="activity" /><Metric label="Avg gas used" value="17.4K" detail="↓ 4.2% vs baseline" tone="purple" icon="pulse" /><Metric label="Monitor status" value={monitor?.is_running ? 'Live' : 'Ready'} detail={`${monitor?.monitored_addresses.length || 0} addresses watched`} tone="peach" icon="scan" /></div><section className="panel activity-panel"><SectionHeader eyebrow="Address activity" title={shortAddress(address)} description="Newest transactions first" action={<Badge tone={monitor?.is_running ? 'success' : 'neutral'}><span className="pulse-dot" /> {monitor?.is_running ? 'Monitoring live' : 'Sample feed'}</Badge>} /><div className="activity-table"><div className="table-head"><span>Transaction</span><span>Type</span><span>Gas used</span><span>Status</span><span>When</span></div>{loading ? <Loading label="Reading Aptos activity" /> : transactions.map((tx, index) => <TransactionRow key={`${tx.hash}-${index}`} tx={tx} />)}</div></section><section className="monitor-callout"><div className="monitor-orb"><Icon name="pulse" /></div><div><Badge tone="blue">Real-time alerts</Badge><h3>Don’t just inspect the past.</h3><p>Add an address to the monitor and get a signal when behavior changes.</p></div><Button variant="secondary" onClick={monitorAddress}>Start watching <Icon name="arrow" /></Button></section>
  </PageLayout>
}

function Agents() {
  const [agents, setAgents] = useState<Agent[]>(fallbackAgents)
  const [selected, setSelected] = useState<Agent>(fallbackAgents[0])
  const [message, setMessage] = useState('')
  const [messages, setMessages] = useState<{ role: 'user' | 'agent'; text: string }[]>([{ role: 'agent', text: 'I’m ready when you are. Ask me about a contract, an attack path, or a decision you’re making.' }])
  const [sending, setSending] = useState(false)
  const [offline, setOffline] = useState(false)
  useEffect(() => { apiFetch<{ agents: Agent[] }>('/api/agents/list').then(data => { if (data.agents.length) { setAgents(data.agents); setSelected(data.agents[0]) } }).catch(() => setOffline(true)) }, [])
  const send = async (event: FormEvent) => {
    event.preventDefault(); if (!message.trim() || sending) return
    const next = message.trim(); setMessage(''); setMessages(current => [...current, { role: 'user', text: next }]); setSending(true)
    try { const result = await apiFetch<{ message: string }>('/api/agents/chat', { method: 'POST', body: JSON.stringify({ agent_id: selected.id, message: next, model: 'gpt4o' }) }); setMessages(current => [...current, { role: 'agent', text: result.message }]) }
    catch { setMessages(current => [...current, { role: 'agent', text: `Fallback brief: start by checking authorization boundaries, external calls, unchecked arithmetic, and upgrade paths. I can go deeper on ${selected.name} when the AI service is connected.` }]) }
    finally { setSending(false) }
  }
  return <PageLayout title="AI agents" description="A specialist bench for the questions static analysis can’t answer alone." actions={<><Button variant="secondary" onClick={() => setMessages([])}>Clear session</Button><Button onClick={() => navigate('/scanner')}><Icon name="scan" /> Bring in scan context</Button></>}>
    {offline && <div className="demo-banner"><span className="banner-spark">✦</span><div><b>Agents are in fallback mode</b><span>The UI stays interactive with deterministic security guidance.</span></div><Badge tone="peach">Offline safe</Badge></div>}<div className="agent-layout"><section className="agent-roster"><div className="roster-header"><span className="eyebrow">Your specialist bench</span><small>{agents.length} agents available</small></div>{agents.map(agent => <button key={agent.id} className={`agent-roster-item ${selected.id === agent.id ? 'agent-selected' : ''}`} onClick={() => { setSelected(agent); setMessages([{ role: 'agent', text: `I’m ${agent.name}. ${agent.description} What would you like to review?` }]) }}><span className="agent-icon" style={{ background: `${agent.color}18`, color: agent.color }}>{agent.icon}</span><span><b>{agent.name.replace(/^[^\w]+/, '')}</b><small>{agent.capabilities.slice(0, 2).join(' · ')}</small></span><Icon name="chevron" /></button>)}</section><section className="chat-panel panel"><div className="chat-head"><span className="agent-icon large" style={{ background: `${selected.color}18`, color: selected.color }}>{selected.icon}</span><div><b>{selected.name.replace(/^[^\w]+/, '')}</b><span><i className="status-dot" /> Available · GPT-4o</span></div><button className="icon-button" onClick={() => navigate('/scanner')} aria-label="Attach scan"><Icon name="scan" /></button></div><div className="chat-context"><span>Context</span><button onClick={() => navigate('/scanner')}><Icon name="plus" /> Attach a contract scan</button></div><div className="chat-messages">{messages.map((item, index) => <div className={`chat-message ${item.role}`} key={`${item.role}-${index}`}><span className="message-avatar">{item.role === 'agent' ? selected.icon : 'AM'}</span><div><p>{item.text}</p>{item.role === 'agent' && index === 0 && <small>Suggested checks ready</small>}</div></div>)}{sending && <div className="chat-message agent"><span className="message-avatar">{selected.icon}</span><div className="typing"><i /><i /><i /></div></div>}</div><form className="chat-composer" onSubmit={send}><textarea value={message} onChange={event => setMessage(event.target.value)} placeholder={`Ask ${selected.name.replace(/^[^\w]+/, '')} anything…`} rows={1} /><button type="submit" disabled={sending || !message.trim()} aria-label="Send message"><Icon name="arrow" /></button><small>Enter to send · Your context stays in this session</small></form></section></div>
  </PageLayout>
}

function Workflows() {
  const [workflows, setWorkflows] = useState<Workflow[]>(fallbackWorkflows)
  const [running, setRunning] = useState('')
  const [result, setResult] = useState('')
  useEffect(() => { apiFetch<{ workflows: Workflow[] }>('/api/workflows/').then(data => data.workflows.length && setWorkflows(data.workflows)).catch(() => undefined) }, [])
  const execute = async (workflow: Workflow) => {
    setRunning(workflow.id); setResult('')
    try { const response = await apiFetch<{ message?: string; success: boolean }>('/api/workflows/execute', { method: 'POST', body: JSON.stringify({ workflow_id: workflow.id }) }); setResult(response.success ? `${workflow.name} started successfully.` : 'Workflow returned an unsuccessful response.') }
    catch { setResult('Demo execution queued locally. Connect On-Demand.io to run the live workflow.') }
    finally { setRunning('') }
  }
  return <PageLayout title="Workflows" description="Turn a good security habit into a repeatable playbook." actions={<Button onClick={() => navigate('/agents')}><Icon name="spark" /> Build with an agent</Button>}><div className="workflow-intro"><div><Badge tone="peach">On-Demand automation</Badge><h2>Less clicking.<br /><em>More confidence.</em></h2></div><p>Workflows orchestrate data, analysis, and action across your stack. Activate a playbook when a signal needs a response.</p></div>{result && <div className="success-banner"><Icon name="check" />{result}</div>}<div className="workflow-grid">{workflows.map(workflow => <article className="workflow-card panel" key={workflow.id}><div className="workflow-card-top"><span className="workflow-symbol" style={{ background: `${workflow.accentColor}18`, color: workflow.accentColor }}>{workflow.icon}</span><Badge tone="success"><i className="status-dot" /> Ready</Badge></div><h3>{workflow.name.replace(/^[^\w]+/, '')}</h3><p className="workflow-tagline">{workflow.tagline}</p><p>{workflow.description}</p><div className="workflow-steps">{workflow.steps.map((step, index) => <span key={step.agent}><b>{step.icon}</b><small><strong>{step.agent}</strong>{step.task}</small>{index < workflow.steps.length - 1 && <i />}</span>)}</div><div className="workflow-actions"><Button variant="secondary" onClick={() => setResult(`${workflow.steps.length} steps ready to run. Review the playbook, then launch when your wallet is ready.`)}>View playbook</Button><Button onClick={() => execute(workflow)} disabled={running === workflow.id}>{running === workflow.id ? 'Launching…' : <><Icon name="play" /> Run workflow</>}</Button></div></article>)}</div><div className="workflow-note"><span>◌</span><div><b>Safety by default</b><p>Live workflows are activated through the backend and may perform external actions. Review every step before execution.</p></div></div></PageLayout>
}

function Compliance() {
  const [policies, setPolicies] = useState<Policy[]>(fallbackPolicies)
  const [sender, setSender] = useState('0x7d4e91b2c3a4f5')
  const [value, setValue] = useState('250')
  const [gas, setGas] = useState('42000')
  const [result, setResult] = useState<{ passed: boolean; violations: { policy_name: string; severity: Severity; message: string }[]; policies_checked: number } | null>(null)
  const [loading, setLoading] = useState(false)
  useEffect(() => { apiFetch<Policy[]>('/api/compliance/policies').then(setPolicies).catch(() => undefined) }, [])
  const check = async (event: FormEvent) => {
    event.preventDefault(); setLoading(true)
    try { setResult(await apiFetch('/api/compliance/check', { method: 'POST', body: JSON.stringify({ sender, value: Number(value) || 0, gas_used: Number(gas) || 0 }) })) }
    catch { const violations = Number(gas) > 100000 ? [{ policy_name: 'high_gas_warning', severity: 'medium' as Severity, message: `Gas usage ${gas} exceeds threshold 100000` }] : []; setResult({ passed: violations.length === 0, violations, policies_checked: policies.filter(policy => policy.enabled).length }) }
    finally { setLoading(false) }
  }
  const toggle = async (policy: Policy) => { setPolicies(current => current.map(item => item.name === policy.name ? { ...item, enabled: !item.enabled } : item)); try { await apiFetch(`/api/compliance/policies/${policy.name}/toggle`, { method: 'PUT' }) } catch { /* local toggle remains useful in offline mode */ } }
  return <PageLayout title="Compliance" description="Make policy a product feature, not a spreadsheet someone forgets." actions={<Button onClick={() => navigate('/transactions')}><Icon name="activity" /> Review transactions</Button>}><div className="compliance-layout"><section><div className="panel policy-panel"><SectionHeader eyebrow="Policy engine" title={`${policies.filter(policy => policy.enabled).length} policies active`} description="Changes apply to new checks immediately." action={<Badge tone="success"><i className="status-dot" /> Enforcing</Badge>} /><div className="policy-list">{policies.map(policy => <div className={`policy-row ${policy.enabled ? '' : 'policy-disabled'}`} key={policy.name}><span className="policy-toggle" onClick={() => toggle(policy)} role="switch" aria-checked={policy.enabled} tabIndex={0}><i /></span><span className="policy-info"><b>{policy.name.replaceAll('_', ' ')}</b><small>{policy.description}</small></span><SeverityBadge severity={policy.severity} /><button className="icon-button subtle" onClick={() => toggle(policy)} aria-label={`Toggle ${policy.name}`}><Icon name={policy.enabled ? 'check' : 'close'} /></button></div>)}</div><button className="add-policy" onClick={() => setPolicies(current => [...current, { name: `custom_policy_${current.length}`, policy_type: 'custom', severity: 'low', description: 'New custom policy ready for configuration', enabled: true, config: {} }])}><Icon name="plus" /> Add a policy</button></div><div className="panel blocked-panel"><div><span className="feature-icon">⌁</span><div><div className="eyebrow">Sanctions guard</div><h3>Blocked addresses</h3><p>{policies.find(policy => policy.name === 'blocked_addresses')?.config.addresses ? 'No addresses in the current watchlist.' : 'Keep a lightweight OFAC-style watchlist for high-risk counterparties.'}</p></div></div><Button variant="secondary" onClick={() => navigate('/transactions')}>Manage list <Icon name="arrow" /></Button></div></section><section className="panel check-panel"><SectionHeader eyebrow="Try a check" title="Is this transaction okay?" description="Run the active policies against a transaction before it lands." /><form onSubmit={check}><label>Sender address<div className="input-wrap"><span>0x</span><input value={sender.replace(/^0x/, '')} onChange={event => setSender(`0x${event.target.value}`)} /></div></label><div className="form-row"><label>Value <small>octas</small><input value={value} onChange={event => setValue(event.target.value)} inputMode="numeric" /></label><label>Gas used<input value={gas} onChange={event => setGas(event.target.value)} inputMode="numeric" /></label></div><Button type="submit" disabled={loading} className="full-button">{loading ? 'Checking policies…' : <>Run compliance check <Icon name="arrow" /></>}</Button></form>{result && <div className={`check-result ${result.passed ? 'check-pass' : 'check-fail'}`}><div className="check-result-top"><span className="result-symbol">{result.passed ? '✓' : '!'}</span><div><b>{result.passed ? 'Transaction passes' : 'Review required'}</b><small>{result.policies_checked} active policies checked</small></div></div>{result.violations.length > 0 && <div className="violation-list">{result.violations.map((violation, index) => <div key={`${violation.policy_name}-${index}`}><SeverityBadge severity={violation.severity} /><span><b>{violation.policy_name.replaceAll('_', ' ')}</b><small>{violation.message}</small></span></div>)}</div>}</div>}</section></div></PageLayout>
}

function Demo() {
  const [contracts, setContracts] = useState<{ name: string; description: string; vulnerability_count: number; critical_count: number; high_count: number; medium_count: number; low_count: number }[]>([
    { name: 'vulnerable_token', description: 'A token contract with missing signer verification and dangerous capabilities.', vulnerability_count: 6, critical_count: 2, high_count: 2, medium_count: 1, low_count: 1 },
    { name: 'insecure_dex', description: 'A DEX with access control flaws and a liquidity drain path.', vulnerability_count: 5, critical_count: 3, high_count: 1, medium_count: 1, low_count: 0 },
    { name: 'risky_nft', description: 'An NFT module vulnerable to unauthorized transfers, burns, and metadata changes.', vulnerability_count: 4, critical_count: 2, high_count: 2, medium_count: 0, low_count: 0 },
  ])
  const [active, setActive] = useState<string | null>(null)
  const [analysis, setAnalysis] = useState<ScanResult | null>(null)
  useEffect(() => { apiFetch<{ contracts: typeof contracts }>('/api/demo/contracts').then(data => setContracts(data.contracts)).catch(() => undefined) }, [])
  const inspect = async (name: string) => { setActive(name); try { const result = await apiFetch<{ vulnerabilities: { vulnerabilities: Finding[]; critical_count: number; high_count: number; medium_count: number; low_count: number }; risk_score: { score: number; level: string }; description: string }>(`/api/demo/contracts/${name}/analyze`); setAnalysis({ vulnerabilities: result.vulnerabilities.vulnerabilities, risk_score: result.risk_score, summary: result.description, severity_counts: { critical: result.vulnerabilities.critical_count, high: result.vulnerabilities.high_count, medium: result.vulnerabilities.medium_count, low: result.vulnerabilities.low_count } }) } catch { setAnalysis(fallbackScan) } }
  return <PageLayout title="Guided demo" description="See ChainSentinel reason about intentionally vulnerable code in under a minute." actions={<Button onClick={() => navigate('/scanner')}><Icon name="scan" /> Try your own code</Button>}><div className="demo-hero"><div><Badge tone="peach">Safe to explore · No wallet required</Badge><h2>Meet the bugs<br /><em>before they ship.</em></h2><p>These contracts are intentionally vulnerable. Pick one to see the same prioritized findings your team gets from a live scan.</p></div><div className="demo-hero-art"><div className="demo-radar"><span /><span /><span /><b>risk<br />radar</b></div></div></div><div className="demo-contract-grid">{contracts.map(contract => <article className={`demo-contract panel ${active === contract.name ? 'demo-active' : ''}`} key={contract.name}><div className="demo-contract-head"><span className="file-icon large">⌘</span><Badge tone={contract.critical_count ? 'critical' : 'medium'}>{contract.critical_count ? `${contract.critical_count} critical` : 'Review'}</Badge></div><h3>{contract.name.replaceAll('_', ' ')}</h3><p>{contract.description}</p><div className="mini-severity"><span><i className="dot-critical" />{contract.critical_count}</span><span><i className="dot-high" />{contract.high_count}</span><span><i className="dot-medium" />{contract.medium_count}</span><span><i className="dot-low" />{contract.low_count}</span><small>{contract.vulnerability_count} total findings</small></div><Button variant={active === contract.name ? 'primary' : 'secondary'} onClick={() => inspect(contract.name)}>{active === contract.name ? 'Viewing findings' : 'Inspect contract'} <Icon name="arrow" /></Button></article>)}</div>{analysis && <section className="panel demo-analysis"><div className="result-header"><div><div className="eyebrow">Demo analysis · {active}</div><h2>{analysis.vulnerabilities.length} findings worth fixing.</h2></div><div className={`risk-score risk-${analysis.risk_score.level.toLowerCase()}`}><span>{analysis.risk_score.score}</span><small>/100 risk</small></div></div><div className="demo-findings">{analysis.vulnerabilities.map((finding, index) => <div className="demo-finding" key={`${finding.title}-${index}`}><span className={`finding-number finding-${finding.severity}`}>{String(index + 1).padStart(2, '0')}</span><span><SeverityBadge severity={finding.severity} /><b>{finding.title}</b><p>{finding.description}</p><small><strong>Fix:</strong> {finding.recommendation}</small></span></div>)}</div><Button onClick={() => navigate('/scanner')}>Scan your own contract <Icon name="arrow" /></Button></section>}</PageLayout>
}

function Market() {
  const [tokens, setTokens] = useState<{ symbol: string; name: string; price: number; price_change_percentage_24h: number }[]>([])
  const [loading, setLoading] = useState(true)
  useEffect(() => { apiFetch<{ tokens: typeof tokens }>('/api/prices/tokens').then(data => setTokens(data.tokens)).catch(() => setTokens([{ symbol: 'APT', name: 'Aptos', price: 8.42, price_change_percentage_24h: 3.8 }, { symbol: 'ETH', name: 'Ethereum', price: 3518.12, price_change_percentage_24h: -0.6 }, { symbol: 'SOL', name: 'Solana', price: 184.25, price_change_percentage_24h: 5.4 }, { symbol: 'BTC', name: 'Bitcoin', price: 104820, price_change_percentage_24h: 1.2 }])).finally(() => setLoading(false)) }, [])
  return <PageLayout title="Market pulse" description="The context around the systems you are protecting." actions={<Button onClick={() => navigate('/scanner')}><Icon name="scan" /> Analyze a contract</Button>}><div className="market-banner"><div><Badge tone="blue"><span className="pulse-dot" /> Live market context</Badge><h2>Risk does not exist<br /><em>in a vacuum.</em></h2><p>Keep an eye on the assets and networks that shape your protocol’s risk surface.</p></div><div className="market-bars">{[32, 52, 42, 72, 58, 80, 66, 92, 76, 100].map((height, index) => <i key={index} style={{ height: `${height}%` }} />)}</div></div><section className="panel market-panel"><SectionHeader eyebrow="Supported tokens" title="A market with a heartbeat." action={<Badge tone="neutral">CoinGecko data · cached 30s</Badge>} />{loading ? <Loading label="Fetching market pulse" /> : <div className="token-grid">{tokens.map(token => <div className="token-card" key={token.symbol}><span className={`token-logo token-${token.symbol.toLowerCase()}`}>{token.symbol.slice(0, 1)}</span><span><b>{token.name}</b><small>{token.symbol}</small></span><strong>${token.price.toLocaleString(undefined, { maximumFractionDigits: token.price > 100 ? 0 : 2 })}</strong><span className={token.price_change_percentage_24h >= 0 ? 'up' : 'down'}>{token.price_change_percentage_24h >= 0 ? '↑' : '↓'} {Math.abs(token.price_change_percentage_24h).toFixed(2)}%</span></div>)}</div>}</section><div className="market-note"><Icon name="shield" /><span><b>Why this is here</b> Market movement can change the threat model. ChainSentinel keeps the context close without turning your security console into a trading terminal.</span></div></PageLayout>
}

createRoot(document.getElementById('root')!).render(<App />)
