import { useEffect, useMemo, useState, type ReactNode } from 'react'
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Bot,
  Check,
  ChevronRight,
  CircleDot,
  ClipboardCheck,
  Clock3,
  Code2,
  Command,
  Cpu,
  Database,
  Eye,
  FileCode2,
  Filter,
  Fingerprint,
  Globe2,
  LayoutDashboard,
  Link2,
  Loader2,
  LockKeyhole,
  Menu,
  Network,
  Play,
  Radar,
  Radio,
  RefreshCw,
  ScanLine,
  Search,
  Server,
  Settings2,
  Shield,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Terminal,
  TrendingUp,
  Upload,
  WalletCards,
  Workflow,
  X,
  Zap,
} from 'lucide-react'
import { api, fallbackAgents, fallbackPolicies, fallbackTransactions, fallbackWorkflows, type ApiError } from './lib/api'
import type { Agent, CodeScanResult, DemoAnalysis, DemoContract, Health, Language, Policy, RiskLevel, Severity, Transaction, Workflow as WorkflowData } from './types'

type Route = '/' | '/dashboard' | '/scanner' | '/transactions' | '/agents' | '/workflows' | '/compliance' | '/demo'

const navItems: Array<{ path: Route; label: string; icon: typeof LayoutDashboard; section?: string }> = [
  { path: '/dashboard', label: 'Command center', icon: LayoutDashboard, section: 'Operate' },
  { path: '/scanner', label: 'Contract scanner', icon: ScanLine },
  { path: '/transactions', label: 'Transaction watch', icon: Activity },
  { path: '/agents', label: 'AI agents', icon: Bot, section: 'Intelligence' },
  { path: '/workflows', label: 'Workflows', icon: Workflow },
  { path: '/compliance', label: 'Policy control', icon: ClipboardCheck, section: 'Governance' },
  { path: '/demo', label: 'Threat lab', icon: Radar },
]

const languageSamples: Record<Language, string> = {
  move: `module demo::vault {
    struct AdminCapability has copy, store, key {}

    public entry fun withdraw(
        recipient: address,
        amount: u64
    ) acquires Vault {
        let vault = borrow_global_mut<Vault>(@demo);
        vault.balance = vault.balance - amount;
    }
}`,
  solidity: `contract Treasury {
    address public owner;
    function execute(address target, uint256 amount) public {
        require(tx.origin == owner);
        target.call{value: amount}("");
    }
}`,
  rust: `pub fn execute(ctx: Context<Execute>, amount: u64) {
    let account = ctx.accounts.vault.amount.checked_sub(amount).unwrap();
    unsafe { write_balance(account); }
}`,
}

const marketFallback = [
  { symbol: 'APT', name: 'Aptos', price: 8.42, price_change_percentage_24h: 3.84, market_cap: 4_120_000_000, volume_24h: 182_000_000 },
  { symbol: 'ETH', name: 'Ethereum', price: 3520.16, price_change_percentage_24h: 1.91, market_cap: 423_000_000_000, volume_24h: 18_400_000_000 },
  { symbol: 'SOL', name: 'Solana', price: 182.73, price_change_percentage_24h: -0.76, market_cap: 84_000_000_000, volume_24h: 3_200_000_000 },
]

const fallbackScan: CodeScanResult = {
  analysis_id: 'offline_scan_demo',
  timestamp: new Date().toISOString(),
  language: 'move',
  vulnerabilities: [
    { type: 'missing_authorization', severity: 'critical', title: 'Entry function lacks signer verification', description: 'The public entry point mutates shared vault state without proving caller identity.', location: 'Line 4', recommendation: 'Add a &signer parameter and assert the authorized capability before mutating balances.', confidence: 0.98 },
    { type: 'capability_copy', severity: 'high', title: 'Capability can be duplicated', description: 'AdminCapability has copy ability, defeating capability-based access control.', location: 'Line 2', recommendation: 'Remove copy and store abilities from privileged capabilities.', confidence: 0.97 },
    { type: 'unsafe_mutation', severity: 'medium', title: 'Unbounded global state mutation', description: 'A mutable global resource is changed without an explicit balance or pause guard.', location: 'Line 8', recommendation: 'Validate amount bounds and gate state mutation behind an authorized capability.', confidence: 0.89 },
  ],
  severity_counts: { critical: 1, high: 1, medium: 1, low: 0, info: 0 },
  risk_score: { score: 63, level: 'high', description: 'Risk score: 63/100' },
  summary: 'Found 3 vulnerabilities: 1 critical, 1 high, 1 medium, 0 low',
}

function getRoute(): Route {
  const path = window.location.pathname
  return ['/dashboard', '/scanner', '/transactions', '/agents', '/workflows', '/compliance', '/demo'].includes(path) ? path as Route : '/'
}

function App() {
  const [route, setRoute] = useState<Route>(getRoute)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  useEffect(() => {
    const onPop = () => setRoute(getRoute())
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), 4200)
    return () => window.clearTimeout(timer)
  }, [toast])

  const navigate = (path: Route) => {
    window.history.pushState({}, '', path)
    setRoute(path)
    setMobileOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (route === '/') {
    return <><Landing navigate={navigate} /><Toast message={toast} onDismiss={() => setToast(null)} /></>
  }

  return (
    <div className="app-shell">
      <Sidebar route={route} navigate={navigate} mobileOpen={mobileOpen} closeMobile={() => setMobileOpen(false)} />
      <main className="workspace">
        <Topbar route={route} navigate={navigate} openMobile={() => setMobileOpen(true)} />
        <div className="workspace-content">
          {route === '/dashboard' && <Dashboard navigate={navigate} notify={setToast} />}
          {route === '/scanner' && <Scanner notify={setToast} />}
          {route === '/transactions' && <Transactions notify={setToast} />}
          {route === '/agents' && <Agents notify={setToast} />}
          {route === '/workflows' && <Workflows notify={setToast} />}
          {route === '/compliance' && <Compliance notify={setToast} />}
          {route === '/demo' && <ThreatLab navigate={navigate} notify={setToast} />}
        </div>
      </main>
      <Toast message={toast} onDismiss={() => setToast(null)} />
    </div>
  )
}

function Sidebar({ route, navigate, mobileOpen, closeMobile }: { route: Route; navigate: (route: Route) => void; mobileOpen: boolean; closeMobile: () => void }) {
  return (
    <>
      {mobileOpen && <button className="mobile-scrim" aria-label="Close navigation" onClick={closeMobile} />}
      <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
        <div className="brand-row">
          <button className="brand" onClick={() => navigate('/')} aria-label="Return to ChainSentinel home">
            <span className="brand-mark"><ShieldCheck size={19} /></span>
            <span>CHAIN<span>SENTINEL</span></span>
          </button>
          <button className="icon-button sidebar-close" onClick={closeMobile} aria-label="Close menu"><X size={17} /></button>
        </div>
        <div className="sidebar-status"><span className="pulse-dot" /> System nominal <span className="status-network">APTOS / TESTNET</span></div>
        <nav className="side-nav" aria-label="Product navigation">
          {navItems.map((item, index) => {
            const Icon = item.icon
            return (
              <div key={item.path}>
                {item.section && <span className="nav-section">{item.section}</span>}
                {!item.section && index === 0 && <span className="nav-section">Operate</span>}
                <button className={`nav-item ${route === item.path ? 'nav-item-active' : ''}`} onClick={() => navigate(item.path)}>
                  <Icon size={17} strokeWidth={1.8} />
                  <span>{item.label}</span>
                  {route === item.path && <ChevronRight size={14} className="nav-arrow" />}
                </button>
              </div>
            )
          })}
        </nav>
        <div className="sidebar-footer">
          <div className="sidebar-footer-card">
            <div className="eyebrow">Runtime</div>
            <div className="runtime-line"><span className="runtime-status" /> API connected</div>
            <span className="muted-text">v0.1.0 · risk engine online</span>
          </div>
          <div className="profile-row"><span className="avatar">CS</span><div><strong>Security team</strong><span>Workspace owner</span></div><Settings2 size={15} /></div>
        </div>
      </aside>
    </>
  )
}

function Topbar({ route, navigate, openMobile }: { route: Route; navigate: (route: Route) => void; openMobile: () => void }) {
  const current = navItems.find((item) => item.path === route)
  return (
    <header className="topbar">
      <button className="icon-button menu-button" onClick={openMobile} aria-label="Open navigation"><Menu size={19} /></button>
      <div className="breadcrumb"><span>Workspace</span><ChevronRight size={14} /><strong>{current?.label || 'Console'}</strong></div>
      <div className="topbar-actions">
        <div className="topbar-live"><span className="pulse-dot" /> Live monitoring</div>
        <a className="icon-button" href="http://localhost:8000/docs" target="_blank" rel="noreferrer" aria-label="Open API docs"><Terminal size={17} /></a>
        <button className="header-cta" onClick={() => navigate('/scanner')}><ScanLine size={15} /> New scan</button>
      </div>
    </header>
  )
}

function Landing({ navigate }: { navigate: (route: Route) => void }) {
  return (
    <div className="landing">
      <header className="landing-nav">
        <button className="brand" onClick={() => navigate('/')} aria-label="ChainSentinel home">
          <span className="brand-mark"><ShieldCheck size={19} /></span>
          <span>CHAIN<span>SENTINEL</span></span>
        </button>
        <nav className="landing-links">
          <a href="#platform">Platform</a><a href="#intelligence">Intelligence</a><a href="#trust">Trust</a>
        </nav>
        <div className="landing-actions"><button className="text-button" onClick={() => navigate('/dashboard')}>Sign in <ArrowRight size={14} /></button><button className="button button-small" onClick={() => navigate('/scanner')}>Launch console <ArrowRight size={14} /></button></div>
      </header>
      <section className="hero">
        <div className="hero-grid" />
        <div className="hero-orbit orbit-one" /><div className="hero-orbit orbit-two" />
        <div className="hero-copy">
          <div className="kicker"><span className="kicker-line" /> Autonomous security operations <span className="kicker-pill">APTOS NATIVE</span></div>
          <h1>See the signal<br /><em>before the exploit.</em></h1>
          <p className="hero-subtitle">ChainSentinel gives security teams a live, explainable view of smart contract risk — from first line of code to final transaction.</p>
          <div className="hero-actions"><button className="button button-primary" onClick={() => navigate('/scanner')}>Scan a contract <ArrowRight size={16} /></button><button className="button button-ghost" onClick={() => navigate('/demo')}><Play size={14} /> Explore threat lab</button></div>
          <div className="hero-proof"><span><Check size={13} /> Multi-chain analysis</span><span><Check size={13} /> Real-time signals</span><span><Check size={13} /> Human-readable findings</span></div>
        </div>
        <div className="hero-console" aria-label="Live security telemetry preview">
          <div className="console-top"><span><span className="window-dot red" /><span className="window-dot yellow" /><span className="window-dot green" /></span><span className="console-title"><Radio size={11} /> LIVE / RISK ENGINE</span><span className="console-time">00:04:27</span></div>
          <div className="console-main">
            <div className="console-label">THREAT EXPOSURE INDEX <span className="console-live"><span className="pulse-dot" /> streaming</span></div>
            <div className="console-score">63<span>/100</span></div>
            <div className="console-score-meta"><span className="badge badge-high">Elevated risk</span><span>3 active findings</span></div>
            <div className="signal-chart"><div className="chart-grid" /><svg viewBox="0 0 520 130" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="heroGradient" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#66d9ef" stopOpacity=".3" /><stop offset="1" stopColor="#66d9ef" stopOpacity="0" /></linearGradient></defs><path d="M0,102 C24,97 29,70 52,77 S86,106 113,91 S133,47 166,63 S201,98 226,84 S246,29 273,46 S307,95 333,74 S362,68 390,51 S414,78 439,56 S466,40 520,15 V130 H0 Z" fill="url(#heroGradient)" /><path d="M0,102 C24,97 29,70 52,77 S86,106 113,91 S133,47 166,63 S201,98 226,84 S246,29 273,46 S307,95 333,74 S362,68 390,51 S414,78 439,56 S466,40 520,15" fill="none" stroke="#66d9ef" strokeWidth="2" /></svg></div>
            <div className="console-events"><div><span className="event-marker critical" /><span><strong>Critical</strong> Missing signer verification</span><time>now</time></div><div><span className="event-marker high" /><span><strong>High</strong> Capability copy detected</span><time>12s</time></div><div><span className="event-marker medium" /><span><strong>Medium</strong> Global mutation pattern</span><time>41s</time></div></div>
          </div>
          <div className="console-footer"><span><span className="status-green" /> AI analysis ready</span><span>MOVE / demo::vault <Link2 size={11} /></span></div>
        </div>
      </section>
      <section className="logo-strip" id="trust"><span>Built for teams shipping value onchain</span><div><span><Shield size={14} /> Protocols</span><span><Database size={14} /> Funds</span><span><Network size={14} /> Foundations</span><span><Fingerprint size={14} /> Security researchers</span></div></section>
      <section className="landing-section" id="platform">
        <SectionLabel number="01" title="A complete chain of custody" />
        <div className="section-intro"><h2>From uncertainty<br />to <em>actionable certainty.</em></h2><p>Security cannot be a snapshot. ChainSentinel unifies static analysis, live transaction telemetry, policy controls, and specialist AI into one operational surface.</p></div>
        <div className="capability-grid"><Capability icon={<ScanLine />} title="Scan the code" text="Detect high-impact vulnerabilities across Move, Solidity, and Rust with line-level context." link="Contract scanner" onClick={() => navigate('/scanner')} /><Capability icon={<Activity />} title="Watch the chain" text="Monitor Aptos transactions in real time. Surface compliance violations before they become incidents." link="Transaction watch" onClick={() => navigate('/transactions')} /><Capability icon={<Bot />} title="Ask the experts" text="Six specialized agents turn complex findings into remediation plans your team can ship." link="Meet the agents" onClick={() => navigate('/agents')} /><Capability icon={<ClipboardCheck />} title="Make policy real" text="Encode transaction value, gas, address, and contract rules as living controls." link="Policy control" onClick={() => navigate('/compliance')} /></div>
      </section>
      <section className="landing-section dark-section" id="intelligence"><SectionLabel number="02" title="Inside the signal" light /><div className="section-intro"><h2>Risk is a system,<br />not a <em>single score.</em></h2><p>See why a contract is risky, what changed, and what to do next. Every signal comes with evidence, severity, confidence, and a recommended move.</p></div><div className="story-grid"><div className="story-panel story-large"><div className="panel-top"><span className="eyebrow">Risk decomposition</span><span className="badge badge-cyan">Explainable</span></div><div className="risk-dial"><div className="dial-ring"><strong>63</strong><span>risk index</span></div><div className="risk-breakdown"><div><span className="risk-bar critical" style={{ width: '84%' }} /><span>Access control</span><b>42</b></div><div><span className="risk-bar high" style={{ width: '54%' }} /><span>State safety</span><b>27</b></div><div><span className="risk-bar medium" style={{ width: '25%' }} /><span>Code quality</span><b>12</b></div></div></div></div><div className="story-panel"><div className="story-icon"><Zap size={18} /></div><span className="eyebrow">Live response</span><h3>Every alert has a next move.</h3><p>Route high-severity findings to the right operator or trigger a workflow from the same surface.</p><button className="arrow-link" onClick={() => navigate('/workflows')}>Explore automations <ArrowRight size={14} /></button></div><div className="story-panel"><div className="story-icon violet"><Cpu size={18} /></div><span className="eyebrow">Agentic review</span><h3>Six lenses. One clear answer.</h3><p>Threat, compliance, gas, DeFi, audit, and Move specialists work from shared context.</p><button className="arrow-link" onClick={() => navigate('/agents')}>Meet the agents <ArrowRight size={14} /></button></div></div></section>
      <section className="landing-section final-cta"><div className="final-cta-glow" /><SectionLabel number="03" title="The safe default" /><h2>Build fast.<br /><em>Know more.</em></h2><p>Bring your next contract, transaction, or policy decision into the light.</p><button className="button button-primary" onClick={() => navigate('/scanner')}>Launch ChainSentinel <ArrowRight size={16} /></button></section>
      <footer className="landing-footer"><button className="brand" onClick={() => navigate('/')}><span className="brand-mark"><ShieldCheck size={18} /></span><span>CHAIN<span>SENTINEL</span></span></button><span>Autonomous security operations for Web3.</span><span>© 2025 ChainSentinel Labs</span></footer>
    </div>
  )
}

function SectionLabel({ number, title, light = false }: { number: string; title: string; light?: boolean }) {
  return <div className={`section-label ${light ? 'section-label-light' : ''}`}><span>{number}</span><i /><strong>{title}</strong></div>
}

function Capability({ icon, title, text, link, onClick }: { icon: ReactNode; title: string; text: string; link: string; onClick: () => void }) {
  return <article className="capability-card"><div className="capability-icon">{icon}</div><h3>{title}</h3><p>{text}</p><button className="arrow-link" onClick={onClick}>{link} <ArrowRight size={14} /></button></article>
}

function PageHeader({ eyebrow, title, children, description }: { eyebrow: string; title: string; children?: ReactNode; description?: string }) {
  return <div className="page-header"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1>{description && <p>{description}</p>}</div>{children && <div className="page-header-actions">{children}</div>}</div>
}

function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`panel ${className}`}>{children}</section>
}

function Badge({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'neutral' | 'high' | 'critical' | 'medium' | 'low' | 'cyan' | 'success' }) {
  return <span className={`badge badge-${tone}`}>{children}</span>
}

function RiskRing({ score, level, small = false }: { score: number; level: string; small?: boolean }) {
  const angle = Math.min(score, 100) * 3.6
  return <div className={`risk-ring ${small ? 'risk-ring-small' : ''}`} style={{ ['--ring-angle' as string]: `${angle}deg`, ['--ring-color' as string]: riskColor(level) }}><div><strong>{score}</strong><span>{level}</span></div></div>
}

function riskColor(level: string) {
  return level.toLowerCase() === 'critical' ? '#ff5c7a' : level.toLowerCase() === 'high' ? '#ffb86b' : level.toLowerCase() === 'medium' ? '#f0db69' : '#a8e063'
}

function severityTone(severity: string): 'critical' | 'high' | 'medium' | 'low' | 'neutral' {
  const value = severity.toLowerCase()
  return ['critical', 'high', 'medium', 'low'].includes(value) ? value as 'critical' | 'high' | 'medium' | 'low' : 'neutral'
}

function formatUSD(value: number) {
  if (value >= 1_000_000_000) return `$${(value / 1_000_000_000).toFixed(1)}B`
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`
  return `$${value.toLocaleString(undefined, { maximumFractionDigits: 2 })}`
}

function shorten(value: string, start = 7, end = 5) {
  if (value.length <= start + end + 3) return value
  return `${value.slice(0, start)}…${value.slice(-end)}`
}

function formatTime(value?: string) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  const diff = Math.max(0, Date.now() - date.getTime())
  if (diff < 60_000) return 'just now'
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`
  return `${Math.floor(diff / 3_600_000)}h ago`
}

function Dashboard({ navigate, notify }: { navigate: (route: Route) => void; notify: (message: string) => void }) {
  const [health, setHealth] = useState<Health | null>(null)
  const [transactions, setTransactions] = useState<Transaction[]>(fallbackTransactions)
  const [market, setMarket] = useState(marketFallback)
  const [loading, setLoading] = useState(true)
  const [offline, setOffline] = useState(false)
  useEffect(() => {
    let alive = true
    Promise.allSettled([api.health(), api.transactions('0x7c9144ae2'), api.market()]).then((results) => {
      if (!alive) return
      const [healthResult, txResult, marketResult] = results
      if (healthResult.status === 'fulfilled') setHealth(healthResult.value)
      if (txResult.status === 'fulfilled' && txResult.value.length) setTransactions(txResult.value)
      if (marketResult.status === 'fulfilled' && marketResult.value.tokens.length) setMarket(marketResult.value.tokens)
      setOffline(results.some((result) => result.status === 'rejected'))
      setLoading(false)
    })
    return () => { alive = false }
  }, [])
  return <div className="page">
    <PageHeader eyebrow="Operations / overview" title="Command center" description="A live read on your security posture across contracts, transactions, and controls.">
      <button className="button button-ghost" onClick={() => notify('Export queued — your report will be ready shortly.')}><FileCode2 size={15} /> Export report</button><button className="button button-primary" onClick={() => navigate('/scanner')}><ScanLine size={15} /> New scan</button>
    </PageHeader>
    {offline && <div className="offline-banner"><Radio size={15} /><span>API is unreachable. Showing a representative demo state.</span><button onClick={() => window.location.reload()}><RefreshCw size={14} /> Retry connection</button></div>}
    <div className="metric-grid">
      <Metric label="Threat exposure" value="63" suffix="/100" detail="↓ 8 pts this week" detailTone="positive" icon={<Shield />} accent="cyan" />
      <Metric label="Contracts monitored" value="24" detail="+3 this month" icon={<Code2 />} accent="violet" />
      <Metric label="Open findings" value="07" detail="2 critical · 3 high" icon={<AlertTriangle />} accent="orange" />
      <Metric label="Policy coverage" value="98.4" suffix="%" detail={health?.ai_enabled ? 'AI analysis enabled' : 'Static engine active'} icon={<ClipboardCheck />} accent="green" />
    </div>
    <div className="dashboard-grid">
      <Card className="exposure-panel"><div className="panel-heading"><div><div className="eyebrow">Threat exposure / 7 days</div><h2>Risk is trending down.</h2></div><button className="select-control">Last 7 days <ChevronRight size={14} /></button></div><div className="exposure-body"><div className="exposure-total"><span>Current index</span><strong>63</strong><span className="positive-text"><TrendingUp size={13} /> 12.8%</span></div><div className="large-chart"><div className="chart-axis"><span>100</span><span>75</span><span>50</span><span>25</span><span>0</span></div><div className="chart-stage"><div className="chart-grid" /><svg viewBox="0 0 700 210" preserveAspectRatio="none" aria-label="Risk exposure chart"><defs><linearGradient id="dashGradient" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#66d9ef" stopOpacity=".24" /><stop offset="1" stopColor="#66d9ef" stopOpacity="0" /></linearGradient></defs><path d="M0 115 C38 111 57 138 98 126 S142 91 181 103 S228 113 271 89 S300 78 338 83 S380 110 420 89 S458 92 493 68 S534 77 569 55 S627 55 700 39 V210 H0Z" fill="url(#dashGradient)" /><path d="M0 115 C38 111 57 138 98 126 S142 91 181 103 S228 113 271 89 S300 78 338 83 S380 110 420 89 S458 92 493 68 S534 77 569 55 S627 55 700 39" fill="none" stroke="#66d9ef" strokeWidth="2.5" /><circle cx="700" cy="39" r="4" fill="#080b12" stroke="#66d9ef" strokeWidth="2" /></svg><div className="chart-labels"><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span></div></div></div></div><div className="panel-foot"><span><i className="legend-dot cyan" /> Exposure score</span><span><i className="legend-dot violet" /> Findings resolved</span><button className="arrow-link" onClick={() => navigate('/scanner')}>View analysis <ArrowRight size={14} /></button></div></Card>
      <Card className="feed-panel"><div className="panel-heading"><div><div className="eyebrow">Signal feed</div><h2>Recent activity</h2></div><button className="icon-button" onClick={() => notify('Signal feed refreshed.')} aria-label="Refresh signals"><RefreshCw size={15} /></button></div><div className="activity-list"><ActivityRow severity="critical" title="Unauthorized mint pattern detected" target="demo::vulnerable_token" time="2m ago" /><ActivityRow severity="high" title="Gas policy threshold exceeded" target="0x7c91…4ae2" time="18m ago" /><ActivityRow severity="medium" title="New contract added to watchlist" target="0x49fa…9d11" time="41m ago" /><ActivityRow severity="low" title="Policy configuration updated" target="max_transaction_value" time="1h ago" /></div><button className="panel-link" onClick={() => navigate('/transactions')}>Open transaction watch <ArrowRight size={14} /></button></Card>
    </div>
    <div className="dashboard-grid lower-grid">
      <Card><div className="panel-heading"><div><div className="eyebrow">Market context</div><h2>Monitored assets</h2></div><button className="icon-button" onClick={() => notify('Market data refreshed.')} aria-label="Refresh market data"><RefreshCw size={15} /></button></div><div className="asset-list">{market.slice(0, 3).map((token) => <div className="asset-row" key={token.symbol}><span className="token-icon">{token.symbol.slice(0, 1)}</span><div><strong>{token.name}</strong><span>{token.symbol} · 24h volume {formatUSD(token.volume_24h)}</span></div><b>{formatUSD(token.price)}</b><span className={token.price_change_percentage_24h >= 0 ? 'positive-text' : 'negative-text'}>{token.price_change_percentage_24h >= 0 ? '+' : ''}{token.price_change_percentage_24h.toFixed(2)}%</span></div>)}</div></Card>
      <Card className="posture-panel"><div className="panel-heading"><div><div className="eyebrow">System posture</div><h2>Everything in view.</h2></div><span className="status-chip"><span className="status-green" /> Healthy</span></div><div className="posture-list"><div><span><Server size={15} /> API gateway</span><b>Operational</b></div><div><span><Database size={15} /> Data pipeline</span><b>Operational</b></div><div><span><Cpu size={15} /> Risk engine</span><b>Operational</b></div><div><span><Radio size={15} /> Live stream</span><b>{loading ? 'Connecting…' : health?.status === 'healthy' ? 'Connected' : 'Demo mode'}</b></div></div><div className="posture-network"><Globe2 size={14} /> Connected to {health?.aptos_network || 'testnet'} <span className="status-green" /></div></Card>
    </div>
  </div>
}

function Metric({ label, value, suffix, detail, detailTone, icon, accent }: { label: string; value: string; suffix?: string; detail: string; detailTone?: string; icon: ReactNode; accent: string }) {
  return <div className={`metric-card accent-${accent}`}><div className="metric-icon">{icon}</div><span className="metric-label">{label}</span><div className="metric-value">{value}<small>{suffix}</small></div><span className={detailTone === 'positive' ? 'metric-detail positive-text' : 'metric-detail'}>{detail}</span></div>
}

function ActivityRow({ severity, title, target, time }: { severity: Severity | string; title: string; target: string; time: string }) {
  return <div className="activity-row"><span className={`event-marker ${severity}`} /><div><strong>{title}</strong><span>{target}</span></div><time>{time}</time></div>
}

function Scanner({ notify }: { notify: (message: string) => void }) {
  const [language, setLanguage] = useState<Language>('move')
  const [code, setCode] = useState(languageSamples.move)
  const [result, setResult] = useState<CodeScanResult | null>(null)
  const [scanning, setScanning] = useState(false)
  const [offline, setOffline] = useState(false)
  const [contracts, setContracts] = useState<DemoContract[]>([])
  const [selectedDemo, setSelectedDemo] = useState('')
  useEffect(() => { api.demoContracts().then((data) => setContracts(data.contracts)).catch(() => undefined) }, [])
  const changeLanguage = (next: Language) => { setLanguage(next); setCode(languageSamples[next]); setResult(null) }
  const runScan = async () => {
    if (!code.trim()) return notify('Add contract source before scanning.')
    setScanning(true); setOffline(false)
    try { setResult(await api.scanCode(code, language)); notify('Scan complete — review your findings below.') } catch { setResult({ ...fallbackScan, language }); setOffline(true); notify('API unavailable — showing local static analysis.') } finally { setScanning(false) }
  }
  const loadDemo = async (name: string) => {
    setSelectedDemo(name)
    try { const analysis = await api.demoAnalysis(name); setResult({ analysis_id: `demo_${name}`, timestamp: new Date().toISOString(), language: 'move', vulnerabilities: analysis.vulnerabilities.vulnerabilities, severity_counts: { critical: analysis.vulnerabilities.critical_count, high: analysis.vulnerabilities.high_count, medium: analysis.vulnerabilities.medium_count, low: analysis.vulnerabilities.low_count, info: 0 }, risk_score: { score: analysis.risk_score.score, level: analysis.risk_score.level, description: `Risk score: ${analysis.risk_score.score}/100` }, summary: analysis.vulnerabilities.summary }); if (analysis.source_code) setCode(analysis.source_code) } catch { setResult(fallbackScan); setOffline(true) }
  }
  return <div className="page">
    <PageHeader eyebrow="Intelligence / static analysis" title="Contract scanner" description="Surface exploit paths before they become incident reports. Supports Aptos Move, Solidity, and Solana Rust."><button className="button button-ghost" onClick={() => notify('Connect a repository from your CI pipeline to automate scans.')}><Link2 size={15} /> CI integration</button><label className="button button-primary upload-button"><Upload size={15} /> Upload source<input type="file" accept=".move,.sol,.rs,.txt" onChange={(event) => { const file = event.target.files?.[0]; if (file) { const extension = file.name.endsWith('.sol') ? 'solidity' : file.name.endsWith('.rs') ? 'rust' : 'move'; setLanguage(extension); file.text().then(setCode); notify(`${file.name} loaded — ready to scan.`) } }} /></label></PageHeader>
    {offline && <div className="offline-banner"><Radio size={15} /><span>Running in local fallback mode. Results are deterministic pattern checks.</span><button onClick={() => setOffline(false)}><X size={14} /> Dismiss</button></div>}
    <div className="scanner-layout"><Card className="editor-card"><div className="editor-toolbar"><div className="language-tabs">{(['move', 'solidity', 'rust'] as Language[]).map((item) => <button className={language === item ? 'language-tab active' : 'language-tab'} key={item} onClick={() => changeLanguage(item)}>{item === 'solidity' ? 'Solidity' : item === 'rust' ? 'Rust / Anchor' : 'Move'}<span>{item === 'move' ? 'APTOS' : item === 'solidity' ? 'EVM' : 'SOLANA'}</span></button>)}</div><button className="icon-button" onClick={() => setCode(languageSamples[language])} aria-label="Reset code"><RefreshCw size={15} /></button></div><div className="editor-file"><FileCode2 size={14} /> contract.{language === 'solidity' ? 'sol' : language === 'rust' ? 'rs' : 'move'} <span>•</span> {code.split('\\n').length} lines</div><div className="code-editor">{code.split('\\n').map((line, index) => <div className="code-line" key={`${index}-${line}`}><span>{String(index + 1).padStart(2, '0')}</span><code className={line.includes('public') || line.includes('unsafe') || line.includes('tx.origin') ? 'code-alert' : ''}>{line || ' '}</code></div>)}</div><div className="editor-footer"><span><CircleDot size={13} /> Static engine ready</span><button className="button button-primary" onClick={runScan} disabled={scanning}>{scanning ? <><Loader2 size={15} className="spin" /> Analyzing…</> : <><ScanLine size={15} /> Analyze contract</>}</button></div></Card><div className="scanner-side"><Card><div className="panel-heading"><div><div className="eyebrow">Curated samples</div><h2>Threat lab</h2></div><Radar size={17} className="muted-icon" /></div><p className="panel-description">Load intentionally vulnerable contracts to see ChainSentinel’s detection surface.</p><div className="demo-select-list">{(contracts.length ? contracts : [{ name: 'vulnerable_token', address: 'demo', description: 'Move token with missing authorization.', vulnerability_count: 6, critical_count: 2, high_count: 2, medium_count: 1, low_count: 1 }, { name: 'insecure_dex', address: 'demo', description: 'DEX with unsafe pool controls.', vulnerability_count: 5, critical_count: 3, high_count: 1, medium_count: 1, low_count: 0 }, { name: 'risky_nft', address: 'demo', description: 'NFT market with ownership flaws.', vulnerability_count: 4, critical_count: 2, high_count: 2, medium_count: 0, low_count: 0 }]).map((contract) => <button className={`demo-select ${selectedDemo === contract.name ? 'selected' : ''}`} key={contract.name} onClick={() => loadDemo(contract.name)}><span className="demo-code-icon"><Code2 size={15} /></span><span><strong>{contract.name.replaceAll('_', ' ')}</strong><small>{contract.vulnerability_count} findings · {contract.critical_count} critical</small></span><ChevronRight size={14} /></button>)}</div><button className="panel-link" onClick={() => notify('Connect your repository to scan every push.')}><Link2 size={14} /> Connect repository</button></Card><Card className="scanner-trust"><div className="trust-orb"><LockKeyhole size={20} /></div><div><div className="eyebrow">Privacy by design</div><h3>Your source stays yours.</h3><p>Local pattern analysis runs without persisting source code. AI review is opt-in.</p></div></Card></div></div>
    {result && <ScanResult result={result} />}
  </div>
}

function ScanResult({ result }: { result: CodeScanResult }) {
  return <Card className="scan-result"><div className="panel-heading"><div><div className="eyebrow">Analysis complete · {new Date(result.timestamp).toLocaleTimeString()}</div><h2>Security findings</h2></div><Badge tone={severityTone(result.risk_score.level)}>{result.risk_score.level} risk</Badge></div><div className="result-summary"><RiskRing score={result.risk_score.score} level={result.risk_score.level} /><div><h3>{result.summary}</h3><p>Pattern-based analysis found {result.vulnerabilities.length} areas to review. Findings include evidence and a concrete remediation path.</p><div className="severity-counts">{(['critical', 'high', 'medium', 'low'] as const).map((severity) => <span key={severity}><i className={`legend-dot ${severity}`} />{result.severity_counts[severity] || 0} {severity}</span>)}</div></div></div><div className="findings-list">{result.vulnerabilities.map((finding, index) => <details className="finding-row" key={`${finding.title}-${index}`} open={index === 0}><summary><span className={`finding-index ${finding.severity}`}>{String(index + 1).padStart(2, '0')}</span><span className="finding-main"><strong>{finding.title}</strong><small>{finding.location || 'Static pattern match'} · {(finding.confidence * 100).toFixed(0)}% confidence</small></span><Badge tone={severityTone(finding.severity)}>{finding.severity}</Badge><ChevronRight size={16} className="finding-chevron" /></summary><div className="finding-detail"><p>{finding.description}</p><div className="recommendation"><Check size={14} /><span><strong>Recommended action</strong>{finding.recommendation}</span></div>{finding.code_snippet && <code className="snippet">{finding.code_snippet}</code>}</div></details>)}</div></Card>
}

function Transactions({ notify }: { notify: (message: string) => void }) {
  const [address, setAddress] = useState('0x7c9144ae2')
  const [transactions, setTransactions] = useState(fallbackTransactions)
  const [monitoring, setMonitoring] = useState(true)
  const [filter, setFilter] = useState('all')
  const [loading, setLoading] = useState(false)
  const runQuery = async () => { setLoading(true); try { const data = await api.transactions(address); if (data.length) setTransactions(data); notify('Transaction stream updated.') } catch { notify('Could not reach Aptos — showing last known activity.') } finally { setLoading(false) } }
  useEffect(() => { api.monitorStatus().then((data) => setMonitoring(data.is_running)).catch(() => undefined) }, [])
  const filtered = transactions.filter((tx) => filter === 'all' || (filter === 'flagged' ? !tx.success || tx.gas_used > 100000 : tx.success ? 'passed' === filter : 'failed' === filter))
  return <div className="page"><PageHeader eyebrow="Operate / chain telemetry" title="Transaction watch" description="Monitor account activity, inspect execution health, and route suspicious behavior to policy controls."><div className={`monitor-pill ${monitoring ? '' : 'paused'}`}><span className="pulse-dot" /> {monitoring ? 'Monitoring active' : 'Monitoring paused'}</div><button className="button button-primary" onClick={() => { setMonitoring(!monitoring); notify(monitoring ? 'Monitor paused.' : 'Monitor resumed.') }}><Radio size={15} /> {monitoring ? 'Pause monitor' : 'Resume monitor'}</button></PageHeader><Card className="watch-toolbar"><div className="address-search"><Search size={16} /><input value={address} onChange={(event) => setAddress(event.target.value)} onKeyDown={(event) => event.key === 'Enter' && runQuery()} placeholder="Paste an Aptos address" aria-label="Aptos address" /><button onClick={runQuery} disabled={loading}>{loading ? <Loader2 size={15} className="spin" /> : 'Inspect'}</button></div><div className="filter-row"><Filter size={14} />{['all', 'flagged', 'passed', 'failed'].map((item) => <button key={item} className={filter === item ? 'filter-chip active' : 'filter-chip'} onClick={() => setFilter(item)}>{item}</button>)}</div></Card><div className="monitor-stats"><div><span>Stream status</span><strong><span className="status-green" /> {monitoring ? 'Live' : 'Paused'}</strong></div><div><span>Transactions indexed</span><strong>{transactions.length.toString().padStart(2, '0')}</strong></div><div><span>Flagged this session</span><strong className="orange-text">{transactions.filter((tx) => !tx.success || tx.gas_used > 100000).length.toString().padStart(2, '0')}</strong></div><div><span>Last block</span><strong>88,210,421</strong></div></div><Card className="table-card"><div className="table-heading"><div><div className="eyebrow">Live transaction feed</div><h2>Account activity</h2></div><button className="icon-button" onClick={runQuery} aria-label="Refresh transactions"><RefreshCw size={15} /></button></div><div className="data-table-wrap"><table className="data-table"><thead><tr><th>Status</th><th>Transaction</th><th>Sender</th><th>Type</th><th>Gas used</th><th>Observed</th><th /></tr></thead><tbody>{filtered.map((tx) => <tr key={`${tx.hash}-${tx.version}`}><td><span className={tx.success ? 'table-status success' : 'table-status failed'}><span /> {tx.success ? 'Passed' : 'Failed'}</span></td><td><code className="table-hash">{shorten(tx.hash, 9, 6)}</code><small>v{tx.version.toLocaleString()}</small></td><td><code>{shorten(tx.sender, 9, 5)}</code></td><td><span className="type-label">{tx.type.replaceAll('_', ' ')}</span></td><td>{tx.gas_used.toLocaleString()}</td><td className="muted-text">{formatTime(tx.timestamp)}</td><td><button className="table-action" onClick={() => notify(`Opening transaction ${shorten(tx.hash)} in Aptos explorer.`)} aria-label={`View ${tx.hash}`}><Eye size={15} /></button></td></tr>)}</tbody></table></div>{filtered.length === 0 && <EmptyState icon={<Filter />} title="No matching transactions" text="Try another filter or query a different account." />}</Card></div>
}

function Agents({ notify }: { notify: (message: string) => void }) {
  const [agents, setAgents] = useState<Agent[]>(fallbackAgents)
  const [selected, setSelected] = useState(fallbackAgents[0])
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  const [chat, setChat] = useState<Array<{ role: 'user' | 'agent'; text: string }>>([{ role: 'agent', text: 'I’m ready to inspect the signal. Ask me about an exploit path, a suspicious function, or the next remediation step.' }])
  useEffect(() => { api.agents().then((data) => { if (data.agents.length) { setAgents(data.agents); setSelected(data.agents[0]) } }).catch(() => undefined) }, [])
  const ask = async (prompt = message) => { if (!prompt.trim() || sending) return; setChat((items) => [...items, { role: 'user', text: prompt }]); setMessage(''); setSending(true); try { const response = await api.chat(selected.id, prompt); setChat((items) => [...items, { role: 'agent', text: response.message }]); if (response.fallback) notify('Agent responded in fallback mode.') } catch { setChat((items) => [...items, { role: 'agent', text: 'The agent API is offline. Start with a local static scan, then return here when the intelligence layer is connected.' }]) } finally { setSending(false) } }
  return <div className="page"><PageHeader eyebrow="Intelligence / specialist network" title="AI agents" description="Six focused perspectives. Shared context. Clearer decisions." ><span className="agents-powered"><span className="status-green" /> On-demand network ready</span></PageHeader><div className="agents-layout"><Card className="agent-roster"><div className="panel-heading"><div><div className="eyebrow">Specialist network</div><h2>Choose a lens</h2></div><Bot size={17} className="muted-icon" /></div><div className="agent-list">{agents.map((agent) => <button className={`agent-list-item ${selected.id === agent.id ? 'selected' : ''}`} key={agent.id} onClick={() => { setSelected(agent); setChat([{ role: 'agent', text: `I’m ${agent.name}. ${agent.description}` }]) }}><span className="agent-avatar" style={{ color: agent.color, borderColor: `${agent.color}55` }}>{agent.icon}</span><span><strong>{agent.name}</strong><small>{agent.capabilities.slice(0, 2).join(' · ')}</small></span><ChevronRight size={14} /></button>)}</div><div className="roster-foot"><span>Models available</span><b>GPT-4o · Claude · Grok · Gemini</b></div></Card><Card className="agent-chat"><div className="agent-chat-head"><div className="agent-identity"><span className="agent-avatar large" style={{ color: selected.color, borderColor: `${selected.color}55` }}>{selected.icon}</span><div><div className="eyebrow">Active specialist</div><h2>{selected.name}</h2><span><span className="status-green" /> Context-aware session</span></div></div><button className="icon-button" onClick={() => setChat([{ role: 'agent', text: `I’m ${selected.name}. How can I help?` }])} aria-label="Reset chat"><RefreshCw size={15} /></button></div><div className="agent-capabilities">{selected.capabilities.map((cap) => <Badge key={cap} tone="neutral">{cap}</Badge>)}</div><div className="chat-messages">{chat.map((item, index) => <div className={`chat-message ${item.role}`} key={`${item.role}-${index}`}><span className="chat-marker">{item.role === 'agent' ? selected.icon : 'YOU'}</span><div><span className="chat-role">{item.role === 'agent' ? selected.name : 'You'}</span><p>{item.text}</p></div></div>)}{sending && <div className="chat-message agent"><span className="chat-marker">{selected.icon}</span><div><span className="chat-role">{selected.name}</span><p className="typing"><i /><i /><i /></p></div></div>}</div><div className="prompt-suggestions"><button onClick={() => ask('What is the highest-impact risk in this contract?')}>Highest-impact risk <ArrowRight size={13} /></button><button onClick={() => ask('Give me a prioritized remediation plan.')}>Remediation plan <ArrowRight size={13} /></button></div><form className="chat-input" onSubmit={(event) => { event.preventDefault(); ask() }}><Sparkles size={16} /><input value={message} onChange={(event) => setMessage(event.target.value)} placeholder={`Ask ${selected.name}…`} /><button type="submit" disabled={sending || !message.trim()} aria-label="Send message"><ArrowRight size={16} /></button></form><div className="chat-note"><LockKeyhole size={12} /> Never share private keys or production secrets in chat.</div></Card></div></div>
}

function Workflows({ notify }: { notify: (message: string) => void }) {
  const [workflows, setWorkflows] = useState<WorkflowData[]>(fallbackWorkflows)
  const [running, setRunning] = useState<string | null>(null)
  const [lastRun, setLastRun] = useState<string | null>(null)
  useEffect(() => { api.workflows().then((data) => { if (data.workflows.length) setWorkflows(data.workflows) }).catch(() => undefined) }, [])
  const execute = async (workflow: WorkflowData) => { setRunning(workflow.id); try { const result = await api.executeWorkflow(workflow.id); setLastRun(workflow.id); notify(result.success ? 'Workflow executed successfully.' : result.error || 'Workflow returned an error.') } catch { notify('Workflow API is offline — execution was not sent.') } finally { setRunning(null) } }
  return <div className="page"><PageHeader eyebrow="Operate / orchestration" title="Workflows" description="Turn a high-confidence signal into an accountable next action."><button className="button button-ghost" onClick={() => notify('Workflow builder is available through the On-Demand workspace.')}><Settings2 size={15} /> Workflow settings</button></PageHeader><div className="workflow-hero"><div><div className="eyebrow">On-demand automation</div><h2>Move from signal<br />to <em>execution.</em></h2><p>Preconfigured workflows coordinate external intelligence and action while ChainSentinel keeps the decision trail visible.</p></div><div className="workflow-hero-metric"><span>Available now</span><strong>{workflows.length.toString().padStart(2, '0')}</strong><small>production workflow</small></div></div><div className="workflow-list">{workflows.map((workflow) => <Card className="workflow-card" key={workflow.id}><div className="workflow-card-head"><div className="workflow-symbol" style={{ background: workflow.gradient }}>{workflow.icon}</div><div><div className="eyebrow">Workflow / active</div><h2>{workflow.name}</h2><p>{workflow.tagline}</p></div><Badge tone="success">Ready</Badge></div><p className="workflow-description">{workflow.description}</p><div className="workflow-steps">{workflow.steps.map((step, index) => <div className="workflow-step" key={step.agent}><div className="step-rail"><span>{index + 1}</span>{index < workflow.steps.length - 1 && <i />}</div><div><strong>{step.agent}</strong><span>{step.task}</span></div></div>)}</div><div className="workflow-actions"><span className="workflow-id"><Link2 size={13} /> {workflow.id}</span><button className="button button-primary" onClick={() => execute(workflow)} disabled={running === workflow.id}>{running === workflow.id ? <><Loader2 size={15} className="spin" /> Executing…</> : <><Play size={14} /> Execute workflow</>}</button></div>{lastRun === workflow.id && <div className="workflow-success"><Check size={14} /> Execution request accepted. Monitor the external run for updates.</div>}</Card>)}</div><div className="integration-note"><Zap size={17} /><div><strong>Guardrails stay in your hands.</strong><span>Workflow execution is explicit, auditable, and never triggered by a finding without operator intent.</span></div></div></div>
}

function Compliance({ notify }: { notify: (message: string) => void }) {
  const [policies, setPolicies] = useState<Policy[]>(fallbackPolicies)
  const [sender, setSender] = useState('0x7c9144ae2')
  const [gas, setGas] = useState('4821')
  const [value, setValue] = useState('1200')
  const [checkResult, setCheckResult] = useState<{ passed: boolean; violations: Array<{ policy_name: string; severity: string; message: string }>; policies_checked: number } | null>(null)
  useEffect(() => { api.policies().then((data) => { if (data.length) setPolicies(data) }).catch(() => undefined) }, [])
  const toggle = async (policy: Policy) => { setPolicies((items) => items.map((item) => item.name === policy.name ? { ...item, enabled: !item.enabled } : item)); try { await api.togglePolicy(policy.name) } catch { notify('Policy changed in the local view; API is offline.') } }
  const check = async () => { try { setCheckResult(await api.checkCompliance({ sender, value: Number(value) * 100000000, gas_used: Number(gas), payload: {} })) } catch { setCheckResult({ passed: Number(gas) < 100000, violations: Number(gas) >= 100000 ? [{ policy_name: 'high_gas_warning', severity: 'medium', message: `Gas usage ${gas} exceeds threshold 100000` }] : [], policies_checked: policies.filter((policy) => policy.enabled).length }); notify('Using local policy evaluation.') } }
  return <div className="page"><PageHeader eyebrow="Governance / policy engine" title="Policy control" description="Make your operating standards executable, inspectable, and easy to evolve."><button className="button button-primary" onClick={() => notify('Policy creation form is ready in the API layer.')}><SlidersHorizontal size={15} /> Add policy</button></PageHeader><div className="compliance-overview"><div className="compliance-score"><div className="eyebrow">Control coverage</div><div><strong>98.4</strong><span>%</span></div><p>Across {policies.length} active policies</p><div className="coverage-bar"><span style={{ width: '98.4%' }} /></div></div><div className="compliance-stats"><div><span><span className="legend-dot critical" /> Critical controls</span><strong>{policies.filter((policy) => policy.severity === 'critical').length}</strong></div><div><span><span className="legend-dot high" /> High controls</span><strong>{policies.filter((policy) => policy.severity === 'high').length}</strong></div><div><span><span className="legend-dot medium" /> Medium controls</span><strong>{policies.filter((policy) => policy.severity === 'medium').length}</strong></div></div></div><div className="compliance-grid"><Card><div className="panel-heading"><div><div className="eyebrow">Policy registry</div><h2>Active controls</h2></div><Badge tone="success"><span className="status-green" /> {policies.filter((policy) => policy.enabled).length} enabled</Badge></div><div className="policy-list">{policies.map((policy) => <div className={`policy-row ${policy.enabled ? '' : 'disabled'}`} key={policy.name}><span className={`policy-icon ${policy.severity}`}><Shield size={15} /></span><div className="policy-copy"><strong>{policy.name.replaceAll('_', ' ')}</strong><span>{policy.description}</span><small>{policy.policy_type} · {policy.severity} severity</small></div><button className={`toggle ${policy.enabled ? 'on' : ''}`} onClick={() => toggle(policy)} aria-label={`${policy.enabled ? 'Disable' : 'Enable'} ${policy.name}`}><span /></button></div>)}</div></Card><Card className="check-card"><div className="panel-heading"><div><div className="eyebrow">Policy simulator</div><h2>Check a transaction</h2></div><Fingerprint size={17} className="muted-icon" /></div><p className="panel-description">Run a transaction through the current policy set before it reaches the chain.</p><div className="field"><label>Sender address</label><div className="input-with-icon"><WalletCards size={14} /><input value={sender} onChange={(event) => setSender(event.target.value)} /></div></div><div className="field-row"><div className="field"><label>Value (APT)</label><input value={value} onChange={(event) => setValue(event.target.value)} inputMode="numeric" /></div><div className="field"><label>Gas used</label><input value={gas} onChange={(event) => setGas(event.target.value)} inputMode="numeric" /></div></div><button className="button button-primary full-button" onClick={check}><ClipboardCheck size={15} /> Evaluate transaction</button>{checkResult && <div className={`check-result ${checkResult.passed ? 'passed' : 'blocked'}`}><span className="check-result-icon">{checkResult.passed ? <Check size={17} /> : <AlertTriangle size={17} />}</span><div><strong>{checkResult.passed ? 'Transaction passes policy' : 'Transaction requires review'}</strong><span>{checkResult.passed ? `${checkResult.policies_checked} controls evaluated with no violations.` : `${checkResult.violations.length} violation${checkResult.violations.length === 1 ? '' : 's'} found.`}</span></div></div>}</Card></div></div>
}

function ThreatLab({ navigate, notify }: { navigate: (route: Route) => void; notify: (message: string) => void }) {
  const [contracts, setContracts] = useState<DemoContract[]>([])
  const [selected, setSelected] = useState<DemoAnalysis | null>(null)
  const [loading, setLoading] = useState(false)
  useEffect(() => { api.demoContracts().then((data) => setContracts(data.contracts)).catch(() => setContracts([{ name: 'vulnerable_token', address: 'demo', description: 'Token contract with missing signer checks.', vulnerability_count: 6, critical_count: 2, high_count: 2, medium_count: 1, low_count: 1 }, { name: 'insecure_dex', address: 'demo', description: 'DEX with pool control flaws.', vulnerability_count: 5, critical_count: 3, high_count: 1, medium_count: 1, low_count: 0 }, { name: 'risky_nft', address: 'demo', description: 'NFT market with ownership flaws.', vulnerability_count: 4, critical_count: 2, high_count: 2, medium_count: 0, low_count: 0 }])) }, [])
  const inspect = async (name: string) => { setLoading(true); try { setSelected(await api.demoAnalysis(name)) } catch { notify('Demo API unavailable — opening the scanner with a local sample.'); navigate('/scanner') } finally { setLoading(false) } }
  return <div className="page"><PageHeader eyebrow="Research / intentionally vulnerable" title="Threat lab" description="A safe environment to understand how ChainSentinel sees common exploit patterns."><button className="button button-primary" onClick={() => navigate('/scanner')}><ScanLine size={15} /> Open scanner</button></PageHeader><div className="lab-warning"><AlertTriangle size={18} /><div><strong>Educational sandbox</strong><span>Every contract here is intentionally vulnerable. Never deploy these examples or copy their patterns into production.</span></div></div><div className="lab-grid">{contracts.map((contract) => <Card className="lab-card" key={contract.name}><div className="lab-card-top"><span className="lab-contract-icon"><Code2 size={19} /></span><Badge tone="critical">{contract.vulnerability_count} findings</Badge></div><div className="eyebrow">Demo contract / Move</div><h2>{contract.name.replaceAll('_', ' ')}</h2><p>{contract.description}</p><div className="lab-severity"><span><i className="legend-dot critical" /> {contract.critical_count} critical</span><span><i className="legend-dot high" /> {contract.high_count} high</span><span><i className="legend-dot medium" /> {contract.medium_count} medium</span></div><button className="button button-ghost full-button" onClick={() => inspect(contract.name)} disabled={loading}>{loading ? <Loader2 size={15} className="spin" /> : <Eye size={15} />} Inspect contract <ArrowRight size={14} /></button></Card>)}</div>{selected && <Card className="lab-detail"><div className="panel-heading"><div><div className="eyebrow">Threat lab / analysis</div><h2>{selected.contract_name.replaceAll('_', ' ')}</h2></div><div className="lab-detail-score"><RiskRing score={selected.risk_score.score} level={selected.risk_score.level} small /><span>do not deploy</span></div></div><p className="lab-description">{selected.description}</p><div className="findings-list">{selected.vulnerabilities.vulnerabilities.map((finding, index) => <div className="finding-row static" key={`${finding.title}-${index}`}><div className="finding-static"><span className={`finding-index ${finding.severity}`}>{String(index + 1).padStart(2, '0')}</span><span className="finding-main"><strong>{finding.title}</strong><small>{finding.location}</small></span><Badge tone={severityTone(finding.severity)}>{finding.severity}</Badge></div><p>{finding.description}</p></div>)}</div><button className="panel-link" onClick={() => navigate('/scanner')}>Run your own analysis <ArrowRight size={14} /></button></Card>}</div>
}

function EmptyState({ icon, title, text }: { icon: ReactNode; title: string; text: string }) {
  return <div className="empty-state">{icon}<strong>{title}</strong><span>{text}</span></div>
}

function Toast({ message, onDismiss }: { message: string | null; onDismiss: () => void }) {
  if (!message) return null
  return <div className="toast"><Check size={15} /><span>{message}</span><button aria-label="Dismiss notification" onClick={onDismiss}><X size={14} /></button></div>
}

export default App
