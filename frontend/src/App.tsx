import { useEffect, useMemo, useState, type ButtonHTMLAttributes, type FormEvent, type ReactNode } from 'react'
import {
  Activity, ArrowRight, ArrowUpRight, Bell, Bot, Check, CheckCircle2, ChevronRight, CircleAlert,
  ClipboardCheck, Code2, Command, Cpu, Download, ExternalLink, FileCode2, FileUp, Gauge, Globe2,
  Hash, Layers3, LayoutDashboard, LifeBuoy, Loader2, LockKeyhole, Menu, MessageSquare, Network,
  Play, Plus, Radar, RefreshCw, Search, Send, Server, ShieldCheck, SlidersHorizontal, Sparkles,
  Terminal, ToggleLeft, ToggleRight, TrendingUp, Upload, WalletCards, Workflow as WorkflowIcon, X, Zap,
} from 'lucide-react'
import { API_BASE, request, uploadContract, websocketUrl } from './api'
import type { Agent, Finding, Policy, ScanResult, Severity, Transaction, Workflow } from './types'

type View = 'home' | 'dashboard' | 'scanner' | 'transactions' | 'agents' | 'workflows' | 'compliance' | 'demo'

const navItems: { id: Exclude<View, 'home'>; label: string; icon: typeof LayoutDashboard; eyebrow?: string }[] = [
  { id: 'dashboard', label: 'Command center', icon: LayoutDashboard, eyebrow: 'Overview' },
  { id: 'scanner', label: 'Contract scanner', icon: Code2, eyebrow: 'Analyze' },
  { id: 'transactions', label: 'Transaction watch', icon: Activity, eyebrow: 'Monitor' },
  { id: 'agents', label: 'AI council', icon: Bot, eyebrow: 'Intelligence' },
  { id: 'compliance', label: 'Policy desk', icon: ClipboardCheck, eyebrow: 'Govern' },
  { id: 'workflows', label: 'Automations', icon: WorkflowIcon, eyebrow: 'Operate' },
  { id: 'demo', label: 'Demo library', icon: Sparkles, eyebrow: 'Explore' },
]

const sampleCode: Record<string, string> = {
  move: `module 0x1::treasury {
    struct AdminCapability has key, store, copy {}

    public entry fun mint_to_anyone(
        recipient: address,
        amount: u64
    ) {
        let coins = coin::mint<APT>(amount);
        coin::deposit(recipient, coins);
    }

    public fun update_reserve(amount: u64) acquires Reserve {
        let reserve = borrow_global_mut<Reserve>(@treasury);
        reserve.balance = amount;
    }
}`,
  solidity: `pragma solidity ^0.8.20;

contract SettlementVault {
    address public owner;

    function withdraw(address payable recipient, uint256 amount) public {
        require(tx.origin == owner, "not authorized");
        recipient.transfer(amount);
    }

    function upgrade(address implementation) public {
        (bool ok,) = implementation.delegatecall("");
        require(ok);
    }
}`,
  rust: `pub fn settle(ctx: Context<Settle>, amount: u64) {
    let account = &mut ctx.accounts.vault;
    let next = account.balance + amount;
    let data = load_instruction().unwrap();
    unsafe { account.raw_state = data; }
}`,
}

const fallbackAgents: Agent[] = [
  { id: 'threat_hunter', name: 'Threat Hunter', description: 'Attack pattern analysis for rug pulls, honeypots, backdoors, and exploitable contracts.', icon: '◈', color: '#e56b58', capabilities: ['Attack patterns', 'Rug pull analysis', 'Honeypot detection'] },
  { id: 'compliance_auditor', name: 'Compliance Auditor', description: 'Regulatory readiness across SEC, MiCA, FATF, AML and transaction controls.', icon: '◌', color: '#6ea6c9', capabilities: ['SEC / MiCA', 'AML / KYC', 'Token classification'] },
  { id: 'gas_wizard', name: 'Gas Wizard', description: 'Reduce execution cost with storage, computation, and batching recommendations.', icon: '↯', color: '#c2a15a', capabilities: ['Storage optimization', 'Cost estimation', 'Batch operations'] },
  { id: 'defi_guardian', name: 'DeFi Guardian', description: 'Economic security for liquidity, lending, oracles, flash loans, and yield strategies.', icon: '⬡', color: '#8b9cd0', capabilities: ['Flash loan defense', 'Oracle security', 'Liquidity analysis'] },
  { id: 'audit_master', name: 'Audit Master', description: 'Professional-grade audit structure with findings, impact, PoCs, and remediation.', icon: '▤', color: '#d5a964', capabilities: ['Full audit reports', 'Severity classification', 'PoC generation'] },
  { id: 'move_sensei', name: 'Move Sensei', description: 'Aptos Move expertise for resources, capabilities, module upgrades, and framework patterns.', icon: '✦', color: '#a88ab8', capabilities: ['Resource analysis', 'Capability checks', 'Move Prover'] },
]

const fallbackPolicies: Policy[] = [
  { name: 'max_transaction_value', policy_type: 'transaction_value', severity: 'high', description: 'Flag transactions exceeding the maximum approved value.', enabled: true, config: { max_value: 1000000000000 } },
  { name: 'high_gas_warning', policy_type: 'gas_limit', severity: 'medium', description: 'Flag transactions with unusually high gas usage.', enabled: true, config: { max_gas: 100000 } },
  { name: 'blocked_addresses', policy_type: 'blocked_address', severity: 'critical', description: 'Block transactions involving sanctioned addresses.', enabled: true, config: { addresses: [] } },
  { name: 'suspicious_contracts', policy_type: 'contract_interaction', severity: 'high', description: 'Flag interactions with known malicious contracts.', enabled: true, config: { contracts: [] } },
]

const fallbackWorkflows: Workflow[] = [{
  id: '696abab2c28c63108ddb7dbe',
  name: 'Solana Trading Bot',
  tagline: 'Automated token analysis & swapping',
  description: 'An orchestrated policy-aware workflow that screens liquidity, runs technical analysis, selects signals, and prepares Raydium swaps.',
  icon: '◉',
  accentColor: '#42d8a0',
  trigger_type: 'activate',
  steps: [
    { agent: 'Solscan Wallet Checker', task: 'Check wallet for existing tokens', icon: '01' },
    { agent: 'Token Filter', task: 'Filter by liquidity, FDV, volume', icon: '02' },
    { agent: 'Technical Analyzer', task: 'Calculate RSI & MACD signals', icon: '03' },
    { agent: 'Token Selector', task: 'Select top 2 tokens', icon: '04' },
    { agent: 'Raydium Swapper', task: 'Execute multi-token swaps', icon: '05' },
  ],
}]

const fallbackTransactions: Transaction[] = [
  { hash: '0x8a4c…d912', version: 89210431, sender: '0x9c1e…7a42', type: 'user_transaction', success: true, gas_used: 18200, timestamp: new Date(Date.now() - 1000 * 60 * 4).toISOString() },
  { hash: '0x31be…2f8c', version: 89210398, sender: '0x4e8d…bc10', type: 'user_transaction', success: false, gas_used: 109400, timestamp: new Date(Date.now() - 1000 * 60 * 9).toISOString() },
  { hash: '0x77df…9c02', version: 89210371, sender: '0x0b21…8fe1', type: 'entry_function_payload', success: true, gas_used: 43100, timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString() },
  { hash: '0x9f02…aa67', version: 89210312, sender: '0xe8a0…420b', type: 'user_transaction', success: true, gas_used: 28700, timestamp: new Date(Date.now() - 1000 * 60 * 25).toISOString() },
]

function getView(): View {
  const value = window.location.pathname.replace('/', '') as View
  return ['dashboard', 'scanner', 'transactions', 'agents', 'workflows', 'compliance', 'demo'].includes(value) ? value : 'home'
}

function useNavigation() {
  const [view, setView] = useState<View>(getView)
  useEffect(() => {
    const onPopState = () => setView(getView())
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])
  const navigate = (next: View) => {
    window.history.pushState({}, '', next === 'home' ? '/' : `/${next}`)
    setView(next)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  return { view, navigate }
}

function Button({ children, variant = 'primary', className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'ghost' | 'outline' | 'quiet' }) {
  return <button className={`button button-${variant} ${className}`} {...props}>{children}</button>
}

function Badge({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'neutral' | 'teal' | 'gold' | 'red' | 'blue' }) {
  return <span className={`badge badge-${tone}`}>{children}</span>
}

function Kicker({ children }: { children: ReactNode }) {
  return <div className="kicker"><span className="kicker-line" />{children}</div>
}

function PageTitle({ eyebrow, title, children }: { eyebrow: string; title: string; children?: ReactNode }) {
  return <div className="page-title">
    <Kicker>{eyebrow}</Kicker>
    <h1>{title}</h1>
    {children && <p>{children}</p>}
  </div>
}

function RiskRing({ score, size = 'large' }: { score: number; size?: 'large' | 'small' }) {
  const color = score >= 70 ? '#e56b58' : score >= 40 ? '#c2a15a' : '#42d8a0'
  return <div className={`risk-ring risk-ring-${size}`} style={{ background: `conic-gradient(${color} ${score * 3.6}deg, rgba(255,255,255,.08) 0deg)` }}>
    <div className="risk-ring-inner"><strong>{score}</strong><span>/ 100</span></div>
  </div>
}

function Sparkline({ points = [22, 34, 28, 43, 39, 57, 52, 69, 65, 78] }: { points?: number[] }) {
  const path = points.map((point, index) => `${index * (100 / (points.length - 1))},${100 - point}`).join(' ')
  return <svg className="sparkline" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
    <polyline points={path} fill="none" stroke="currentColor" strokeWidth="2.4" vectorEffect="non-scaling-stroke" />
    <polyline points={`0,100 ${path} 100,100`} fill="currentColor" opacity=".08" stroke="none" />
  </svg>
}

function StatusDot({ active = true }: { active?: boolean }) {
  return <span className={`status-dot ${active ? 'is-active' : ''}`} aria-label={active ? 'Active' : 'Inactive'} />
}

function Landing({ navigate }: { navigate: (view: View) => void }) {
  return <div className="landing">
    <header className="landing-nav shell">
      <button className="brand brand-button" onClick={() => navigate('home')} aria-label="ChainSentinel home">
        <span className="brand-mark"><ShieldCheck size={17} strokeWidth={1.8} /></span>
        <span>Chain<span>Sentinel</span></span>
      </button>
      <nav className="landing-links" aria-label="Main navigation">
        <button onClick={() => navigate('scanner')}>Platform</button>
        <button onClick={() => navigate('dashboard')}>Intelligence</button>
        <button onClick={() => navigate('compliance')}>Governance</button>
        <a href="#method">Methodology</a>
      </nav>
      <div className="landing-actions">
        <button className="text-link" onClick={() => navigate('agents')}>Sign in <ArrowUpRight size={14} /></button>
        <Button onClick={() => navigate('dashboard')}>Open console <ArrowRight size={15} /></Button>
      </div>
    </header>

    <main>
      <section className="hero shell">
        <div className="hero-copy">
          <div className="eyebrow-pill"><StatusDot /> Security intelligence for consequential protocols</div>
          <h1>The control plane for <em>on-chain trust.</em></h1>
          <p className="hero-lede">ChainSentinel gives security leaders a living view of contract risk, transaction exposure, and policy posture — with the evidence to act before the market notices.</p>
          <div className="hero-actions">
            <Button onClick={() => navigate('scanner')}>Run a contract review <ArrowRight size={16} /></Button>
            <button className="text-link" onClick={() => navigate('demo')}>Explore the evidence library <ChevronRight size={16} /></button>
          </div>
          <div className="hero-trust">
            <span>Designed for teams who protect</span>
            <span className="trust-separator" />
            <strong>DeFi</strong><strong>Fintech</strong><strong>Foundations</strong><strong>Funds</strong>
          </div>
        </div>
        <div className="hero-visual" aria-label="ChainSentinel risk command center preview">
          <div className="hero-orbit orbit-one" /><div className="hero-orbit orbit-two" />
          <div className="hero-console">
            <div className="console-top"><span><StatusDot /> Live risk posture</span><span className="muted">Updated 34 sec ago</span></div>
            <div className="console-score"><RiskRing score={28} /><div><span className="muted uppercase">Portfolio posture</span><h3>Controlled exposure</h3><p>14 assets · 3 chains · 0 critical alerts</p></div></div>
            <div className="console-bars"><div><span>Contract integrity</span><strong>94%</strong><i style={{ width: '94%' }} /></div><div><span>Policy coverage</span><strong>87%</strong><i style={{ width: '87%' }} /></div><div><span>Monitoring uptime</span><strong>99.98%</strong><i style={{ width: '99.98%' }} /></div></div>
            <div className="console-footer"><span><LockKeyhole size={13} /> Institutional workspace</span><span className="teal-text">All systems nominal</span></div>
          </div>
        </div>
      </section>

      <section className="signal-strip"><div className="shell signal-grid"><div><strong>15+</strong><span>static checks across Move, Solidity & Rust</span></div><div><strong>06</strong><span>specialized intelligence agents</span></div><div><strong>24/7</strong><span>policy-aware transaction monitoring</span></div><div><strong>01</strong><span>auditable source of truth</span></div></div></section>

      <section className="story-section shell" id="method">
        <div className="story-intro"><Kicker>One view. Full context.</Kicker><h2>Security is a<br /><em>continuum.</em></h2><p>Move from a signal to a decision without losing the thread. ChainSentinel connects static evidence, on-chain behavior, expert reasoning, and policy outcomes in one considered workspace.</p></div>
        <div className="story-cards">
          <article className="story-card story-card-dark"><span className="story-index">01 / Discover</span><Radar size={28} /><h3>See the attack surface</h3><p>Trace a finding from a vulnerable line of code to the asset, policy, and operational owner it affects.</p><button onClick={() => navigate('scanner')}>Explore scanner <ArrowUpRight size={15} /></button></article>
          <article className="story-card story-card-light"><span className="story-index">02 / Decide</span><Gauge size={28} /><h3>Turn risk into posture</h3><p>Give executives a clear answer, and engineers the technical depth to close the issue with confidence.</p><button onClick={() => navigate('dashboard')}>View command center <ArrowUpRight size={15} /></button></article>
          <article className="story-card story-card-gold"><span className="story-index">03 / Operate</span><WorkflowIcon size={28} /><h3>Make controls continuous</h3><p>Encode your policy layer and orchestrate repeatable responses as protocols change in production.</p><button onClick={() => navigate('workflows')}>Open automations <ArrowUpRight size={15} /></button></article>
        </div>
      </section>

      <section className="quote-section"><div className="shell quote-layout"><div className="quote-mark">“</div><blockquote>Trust is not a launch milestone. It is an operating discipline — measured in the quality of every decision after it.</blockquote><div className="quote-meta"><span className="rule" /><span>ChainSentinel security doctrine<br /><small>For teams building what lasts</small></span></div></div></section>

      <section className="final-cta shell"><div><Kicker>Make your next decision defensible.</Kicker><h2>Bring clarity to<br /><em>the chain.</em></h2></div><div><p>Start with a live scan. Connect your monitoring surface when you are ready.</p><Button onClick={() => navigate('scanner')}>Enter the workspace <ArrowRight size={16} /></Button></div></section>
    </main>
    <footer className="landing-footer shell"><span className="brand"><span className="brand-mark"><ShieldCheck size={15} /></span> Chain<span>Sentinel</span></span><span>© 2025 ChainSentinel.ai</span><span>Security intelligence, composed.</span></footer>
  </div>
}

function AppShell({ view, navigate, children }: { view: Exclude<View, 'home'>; navigate: (view: View) => void; children: ReactNode }) {
  const current = navItems.find(item => item.id === view)
  return <div className="app-shell">
    <aside className="sidebar">
      <button className="brand brand-button sidebar-brand" onClick={() => navigate('home')}><span className="brand-mark"><ShieldCheck size={17} /></span><span>Chain<span>Sentinel</span></span></button>
      <div className="workspace-switcher"><span className="workspace-avatar">N</span><span><strong>Northstar Capital</strong><small>Institutional workspace</small></span><ChevronRight size={14} /></div>
      <nav className="side-nav" aria-label="Console navigation">
        <span className="nav-label">Workspace</span>
        {navItems.slice(0, 3).map(item => <button key={item.id} className={view === item.id ? 'active' : ''} onClick={() => navigate(item.id)}><item.icon size={17} /><span>{item.label}</span>{item.id === 'transactions' && <span className="nav-count">3</span>}</button>)}
        <span className="nav-label nav-label-spaced">Intelligence</span>
        {navItems.slice(3, 5).map(item => <button key={item.id} className={view === item.id ? 'active' : ''} onClick={() => navigate(item.id)}><item.icon size={17} /><span>{item.label}</span></button>)}
        <span className="nav-label nav-label-spaced">Operations</span>
        {navItems.slice(5).map(item => <button key={item.id} className={view === item.id ? 'active' : ''} onClick={() => navigate(item.id)}><item.icon size={17} /><span>{item.label}</span></button>)}
      </nav>
      <div className="sidebar-bottom"><div className="api-status"><span className="status-dot is-active" /><span><strong>API connected</strong><small>Last heartbeat 12s ago</small></span></div><button className="sidebar-help"><LifeBuoy size={16} /> Help center</button><button className="sidebar-help"><SlidersHorizontal size={16} /> Workspace settings</button></div>
    </aside>
    <div className="mobile-topbar"><button className="brand brand-button" onClick={() => navigate('home')}><span className="brand-mark"><ShieldCheck size={16} /></span><span>Chain<span>Sentinel</span></span></button><button className="icon-button" aria-label="Open menu"><Menu size={20} /></button></div>
    <main className="workspace">
      <header className="workspace-header"><div><span className="breadcrumb">Northstar Capital <ChevronRight size={12} /> {current?.eyebrow} <ChevronRight size={12} /> <strong>{current?.label}</strong></span></div><div className="header-actions"><div className="header-search"><Search size={15} /><span>Search workspace</span><kbd>⌘ K</kbd></div><button className="icon-button has-notification" aria-label="Notifications"><Bell size={17} /><i /></button><div className="user-avatar">AM</div></div></header>
      <div className="workspace-content">{children}</div>
    </main>
    <nav className="mobile-nav" aria-label="Mobile navigation">{navItems.slice(0, 5).map(item => <button key={item.id} className={view === item.id ? 'active' : ''} onClick={() => navigate(item.id)}><item.icon size={18} /><span>{item.label.split(' ')[0]}</span></button>)}</nav>
  </div>
}

function Dashboard({ navigate }: { navigate: (view: View) => void }) {
  const [online, setOnline] = useState(false)
  const [alerts, setAlerts] = useState([{ title: 'Policy review passed', detail: 'Treasury vault · 0x8a4c…d912', time: '4 min ago', tone: 'teal' }, { title: 'Gas limit exceeded', detail: '0x31be…2f8c · High', time: '9 min ago', tone: 'gold' }, { title: 'New module observed', detail: '0x0b21…8fe1 · Aptos', time: '15 min ago', tone: 'blue' }])
  const [monitor, setMonitor] = useState({ is_running: true, monitored_addresses: ['0x9c1e…7a42', '0x4e8d…bc10'], recent_transaction_count: 1842 })
  useEffect(() => {
    void Promise.allSettled([request('/api/health'), request<typeof monitor>('/api/transactions/monitor/status')]).then(results => {
      setOnline(results[0].status === 'fulfilled')
      if (results[1].status === 'fulfilled') setMonitor(results[1].value)
    })
    let socket: WebSocket | undefined
    try {
      socket = new WebSocket(websocketUrl())
      socket.onopen = () => setOnline(true)
      socket.onmessage = event => {
        try {
          const data = JSON.parse(event.data) as { type?: string; transaction_hash?: string; risk_level?: string }
          if (data.type === 'transaction_alert') setAlerts(current => [{ title: 'Live transaction alert', detail: `${data.transaction_hash || 'New event'} · ${data.risk_level || 'review'}`, time: 'Just now', tone: 'red' }, ...current].slice(0, 4))
        } catch { /* Ignore malformed socket messages. */ }
      }
    } catch { /* Offline mode is intentional and visible in the UI. */ }
    return () => socket?.close()
  }, [])
  return <div className="page">
    <div className="page-heading-row"><PageTitle eyebrow="Overview / Command center" title="Good morning, Alex."><span className="title-inline-status"><StatusDot active={online} /> {online ? 'Connected to live signals' : 'Demo signal layer active'}</span> Your portfolio posture is <strong>controlled</strong>. Here is what deserves your attention.</PageTitle><div className="heading-actions"><Button variant="outline" onClick={() => window.print()}><Download size={15} /> Export brief</Button><Button onClick={() => navigate('scanner')}><Plus size={16} /> Add coverage</Button></div></div>
    <section className="metric-grid">
      <div className="metric-card metric-card-featured"><div className="metric-label"><span>Portfolio risk</span><Badge tone="teal">↓ 12% this month</Badge></div><div className="metric-main"><RiskRing score={28} /><div><strong className="metric-value">Controlled</strong><span className="metric-sub">Across 14 monitored assets</span></div></div><div className="metric-footer"><span>Risk score</span><strong>28 <small>/ 100</small></strong><Sparkline points={[71, 68, 70, 60, 64, 48, 41, 36, 32, 28]} /></div></div>
      <div className="metric-card"><div className="metric-label"><span>Open findings</span><Badge tone="gold">3 need review</Badge></div><strong className="metric-number">07</strong><span className="metric-sub">Across 3 active codebases</span><div className="mini-breakdown"><span><i className="dot dot-red" /> 0 critical</span><span><i className="dot dot-gold" /> 2 high</span><span><i className="dot dot-blue" /> 5 medium</span></div></div>
      <div className="metric-card"><div className="metric-label"><span>Policy coverage</span><Badge tone="teal">+8.4%</Badge></div><strong className="metric-number">87<span className="metric-unit">%</span></strong><span className="metric-sub">4 active controls · 12k events reviewed</span><div className="progress-track"><i style={{ width: '87%' }} /></div><div className="metric-footnote">Target <strong>95%</strong> by Q4 close</div></div>
      <div className="metric-card"><div className="metric-label"><span>Monitoring uptime</span><Badge tone="blue">Live</Badge></div><strong className="metric-number">99.98<span className="metric-unit">%</span></strong><span className="metric-sub">Aptos event stream · 30d window</span><div className="uptime-bars">{Array.from({ length: 28 }, (_, index) => <i key={index} className={index === 17 ? 'warn' : ''} style={{ height: `${18 + ((index * 13) % 28)}px` }} />)}</div></div>
    </section>
    <section className="dashboard-grid">
      <div className="panel posture-panel"><div className="panel-header"><div><Kicker>Executive view</Kicker><h2>Risk posture over time</h2></div><button className="select-button">Last 30 days <ChevronRight size={14} /></button></div><div className="posture-chart"><div className="chart-y"><span>100</span><span>75</span><span>50</span><span>25</span><span>0</span></div><div className="chart-content"><div className="chart-grid-lines">{[0, 1, 2, 3, 4].map(line => <i key={line} />)}</div><svg viewBox="0 0 600 220" preserveAspectRatio="none" className="line-chart"><defs><linearGradient id="chart-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#42d8a0" stopOpacity=".26" /><stop offset="1" stopColor="#42d8a0" stopOpacity="0" /></linearGradient></defs><path d="M0 168 C35 160, 45 178, 78 151 S120 135, 150 143 S188 122, 220 126 S250 98, 286 112 S321 94, 352 96 S383 70, 414 84 S453 61, 478 70 S520 38, 560 53 S580 26, 600 35 L600 220 L0 220Z" fill="url(#chart-fill)" /><path d="M0 168 C35 160, 45 178, 78 151 S120 135, 150 143 S188 122, 220 126 S250 98, 286 112 S321 94, 352 96 S383 70, 414 84 S453 61, 478 70 S520 38, 560 53 S580 26, 600 35" fill="none" stroke="#42d8a0" strokeWidth="2.5" vectorEffect="non-scaling-stroke" /></svg><div className="chart-x"><span>Jun 04</span><span>Jun 11</span><span>Jun 18</span><span>Jun 25</span><span>Jul 04</span></div></div></div><div className="chart-legend"><span><i className="legend-line teal-line" />Composite risk score</span><span><i className="legend-dot" />Policy threshold 50</span><span className="chart-insight"><Sparkles size={14} /> Risk reduced 41% since onboarding</span></div></div>
      <div className="panel"><div className="panel-header"><div><Kicker>Attention queue</Kicker><h2>What changed</h2></div><button className="icon-link" onClick={() => navigate('transactions')}>View all <ArrowUpRight size={14} /></button></div><div className="activity-list">{alerts.map((alert, index) => <div className="activity-item" key={`${alert.title}-${index}`}><span className={`activity-icon activity-${alert.tone}`}><CircleAlert size={15} /></span><div><strong>{alert.title}</strong><span>{alert.detail}</span></div><time>{alert.time}</time></div>)}</div><div className="panel-cta"><button onClick={() => navigate('transactions')}>Open activity stream <ArrowRight size={14} /></button></div></div>
    </section>
    <section className="dashboard-grid lower-grid"><div className="panel coverage-panel"><div className="panel-header"><div><Kicker>Coverage map</Kicker><h2>Assets in view</h2></div><button className="icon-link" onClick={() => navigate('scanner')}>Manage <ArrowUpRight size={14} /></button></div><div className="asset-table"><div className="asset-row asset-head"><span>Protocol / asset</span><span>Chain</span><span>Posture</span><span>Last review</span></div>{[['Northstar Vault', 'Aptos', 'Healthy', '4 min ago'], ['Atlas Liquidity Pool', 'Ethereum', 'Review', '2 hr ago'], ['Harbor Treasury', 'Solana', 'Healthy', 'Yesterday']].map(([name, chain, posture, time]) => <div className="asset-row" key={name}><span><i className="asset-icon">{name[0]}</i><strong>{name}</strong></span><span className="muted">{chain}</span><span><Badge tone={posture === 'Healthy' ? 'teal' : 'gold'}>{posture}</Badge></span><span className="muted">{time}</span></div>)}</div></div><div className="panel stream-panel"><div className="panel-header"><div><Kicker>Live stream</Kicker><h2>Monitor health</h2></div><StatusDot active={monitor.is_running} /></div><div className="health-visual"><div className="health-number"><strong>{monitor.recent_transaction_count.toLocaleString()}</strong><span>events analyzed</span></div><div className="health-rings"><span className="health-ring" /><span className="health-ring-inner" /></div></div><div className="health-meta"><span><Server size={14} /> {monitor.monitored_addresses.length} addresses watched</span><span><StatusDot /> Monitor {monitor.is_running ? 'running' : 'paused'}</span></div></div></section>
  </div>
}

function localScan(code: string, language: string): ScanResult {
  const rules: { regex: RegExp; title: string; severity: Severity; description: string; recommendation: string }[] = language === 'solidity'
    ? [{ regex: /tx\.origin/g, title: 'Use of tx.origin for authorization', severity: 'critical', description: 'tx.origin allows a malicious intermediary contract to impersonate the user.', recommendation: 'Use msg.sender with explicit role-based access control.' }, { regex: /delegatecall/g, title: 'Delegatecall to untrusted contract', severity: 'high', description: 'Delegatecall executes foreign code in the caller storage context.', recommendation: 'Validate the target against a trusted allowlist.' }, { regex: /(\.transfer\(|\.send\()/g, title: 'Legacy value transfer primitive', severity: 'medium', description: 'Limited gas forwarding can create brittle or blocked transfers.', recommendation: 'Use call with explicit return-value handling.' }]
    : language === 'rust'
      ? [{ regex: /\.unwrap\(\)/g, title: 'unwrap() without error handling', severity: 'medium', description: 'A panic in a transaction handler can create denial-of-service risk.', recommendation: 'Use the ? operator or explicit match handling.' }, { regex: /unsafe\s*\{/g, title: 'Unsafe code block', severity: 'high', description: 'Unsafe blocks bypass Rust memory-safety guarantees.', recommendation: 'Minimize unsafe scope and document invariants.' }]
      : [{ regex: /public entry fun[^\\n]*(?:(?!signer).)*$/gm, title: 'Entry function without signer', severity: 'critical', description: 'The entry point does not establish caller authorization.', recommendation: 'Require a signer parameter and verify capability ownership.' }, { regex: /has\s+[^\\n]*copy/g, title: 'Capability with copy ability', severity: 'high', description: 'Copyable capabilities can be duplicated by untrusted code.', recommendation: 'Remove copy and store from privileged capability resources.' }, { regex: /borrow_global_mut/g, title: 'Global state mutation', severity: 'medium', description: 'Mutable global state requires a narrow authorization boundary.', recommendation: 'Verify the signer before borrowing mutable resources.' }]
  const vulnerabilities: Finding[] = []
  rules.forEach(rule => {
    const match = rule.regex.exec(code)
    if (match) vulnerabilities.push({ title: rule.title, severity: rule.severity, description: rule.description, recommendation: rule.recommendation, location: `Line ${code.slice(0, match.index).split('\n').length}`, confidence: .85 })
  })
  const counts = { critical: vulnerabilities.filter(v => v.severity === 'critical').length, high: vulnerabilities.filter(v => v.severity === 'high').length, medium: vulnerabilities.filter(v => v.severity === 'medium').length, low: 0 }
  const score = Math.min(100, counts.critical * 25 + counts.high * 15 + counts.medium * 8)
  return { analysis_id: `local_${Date.now()}`, timestamp: new Date().toISOString(), language, vulnerabilities, severity_counts: counts, risk_score: { score, level: score >= 80 ? 'critical' : score >= 60 ? 'high' : score >= 30 ? 'medium' : 'low' }, summary: `Found ${vulnerabilities.length} vulnerabilities: ${counts.critical} critical, ${counts.high} high, ${counts.medium} medium, 0 low.` }
}

function Scanner() {
  const [language, setLanguage] = useState('move')
  const [code, setCode] = useState(sampleCode.move)
  const [result, setResult] = useState<ScanResult | null>(null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('Demo source loaded · local analysis ready')
  const [showUpload, setShowUpload] = useState(false)
  const runScan = async (event?: FormEvent) => {
    event?.preventDefault()
    setBusy(true); setMessage('Tracing control flow and policy boundaries…')
    try {
      const data = await request<ScanResult>('/api/contracts/analyze-code', { method: 'POST', body: JSON.stringify({ code, language, include_ai_analysis: true }) })
      setResult(data); setMessage('Analysis complete · API evidence attached')
    } catch {
      setResult(localScan(code, language)); setMessage('Offline analysis complete · local pattern engine')
    } finally { setBusy(false) }
  }
  const changeLanguage = (next: string) => { setLanguage(next); setCode(sampleCode[next]); setResult(null); setMessage('Demo source loaded · local analysis ready') }
  const handleUpload = async (file?: File) => {
    if (!file) return
    setBusy(true); setMessage(`Processing ${file.name}…`)
    try {
      const response = await uploadContract(file, language) as { analysis?: ScanResult }
      if (response.analysis) setResult(response.analysis)
      setMessage('File analyzed · upload pipeline complete')
    } catch { setMessage('Upload unavailable · paste source to continue in offline mode') }
    finally { setBusy(false); setShowUpload(false) }
  }
  const counts = result?.severity_counts || { critical: 0, high: 0, medium: 0, low: 0 }
  return <div className="page scanner-page">
    <div className="page-heading-row"><PageTitle eyebrow="Analyze / Contract scanner" title="Find what static analysis misses."><span>Pattern-based checks across Move, Solidity, and Rust, with an evidence trail engineers and security committees can both use.</span></PageTitle><div className="heading-actions"><Button variant="outline" onClick={() => setShowUpload(value => !value)}><Upload size={15} /> Upload source</Button><Button onClick={() => void runScan()} disabled={busy}>{busy ? <Loader2 className="spin" size={15} /> : <Radar size={15} />} {busy ? 'Analyzing…' : 'Run analysis'}</Button></div></div>
    <div className="scanner-toolbar"><div className="language-tabs" role="tablist" aria-label="Contract language">{['move', 'solidity', 'rust'].map(item => <button key={item} role="tab" aria-selected={language === item} className={language === item ? 'active' : ''} onClick={() => changeLanguage(item)}>{item === 'move' ? 'Move / Aptos' : item === 'solidity' ? 'Solidity / EVM' : 'Rust / Solana'}</button>)}</div><span className="scanner-status"><StatusDot /> {message}</span></div>
    {showUpload && <div className="upload-drawer"><FileUp size={22} /><div><strong>Bring a source file into the review</strong><span>Accepted: .move, .sol, .rs, .txt · on-demand media extraction with local fallback</span></div><label className="button button-outline">Choose file<input type="file" accept=".move,.sol,.rs,.txt" onChange={event => void handleUpload(event.target.files?.[0])} /></label><button className="icon-button" onClick={() => setShowUpload(false)} aria-label="Close upload"><X size={17} /></button></div>}
    <form className="scanner-layout" onSubmit={runScan}><section className="code-panel panel"><div className="code-panel-header"><span><span className="file-dot" /> contract.{language === 'solidity' ? 'sol' : language === 'rust' ? 'rs' : 'move'}</span><div><button type="button" className="code-action" onClick={() => setCode(sampleCode[language])}><RefreshCw size={13} /> Reset sample</button><button type="button" className="code-action" onClick={() => navigator.clipboard?.writeText(code)}><CopyIcon /> Copy</button></div></div><div className="code-editor"><div className="line-numbers">{code.split('\n').map((_, index) => <span key={index}>{String(index + 1).padStart(2, '0')}</span>)}</div><textarea value={code} onChange={event => setCode(event.target.value)} aria-label="Contract source code" spellCheck={false} /></div><div className="code-panel-footer"><span><LockKeyhole size={13} /> Source stays in your workspace</span><span>{code.length.toLocaleString()} chars · {code.split('\n').length} lines</span></div></section><aside className="scanner-side"><div className="panel scan-summary"><div className="panel-header"><div><Kicker>Security posture</Kicker><h2>{result ? 'Analysis ready' : 'Awaiting analysis'}</h2></div>{result && <Badge tone={result.risk_score.score >= 60 ? 'red' : 'gold'}>{result.risk_score.level}</Badge>}</div>{result ? <><div className="scan-score-row"><RiskRing score={result.risk_score.score} size="small" /><div><strong>{result.risk_score.score < 30 ? 'Low exposure' : 'Review required'}</strong><span>{result.summary}</span></div></div><div className="finding-counts"><div><strong>{counts.critical || 0}</strong><span>Critical</span></div><div><strong>{counts.high || 0}</strong><span>High</span></div><div><strong>{counts.medium || 0}</strong><span>Medium</span></div><div><strong>{counts.low || 0}</strong><span>Low</span></div></div></> : <div className="empty-analysis"><Radar size={28} /><p>Run the review to map authorization, mutation, and unsafe execution patterns.</p><Button type="submit">Analyze sample <ArrowRight size={14} /></Button></div>}</div>{result && <div className="panel findings-panel"><div className="panel-header"><div><Kicker>Technical evidence</Kicker><h2>{result.vulnerabilities.length} findings</h2></div><button className="icon-link">Export <Download size={13} /></button></div><div className="finding-list">{result.vulnerabilities.length ? result.vulnerabilities.map((finding, index) => <details className="finding-item" key={`${finding.title}-${index}`} open={index === 0}><summary><span className={`severity-marker severity-${finding.severity}`} /><span><strong>{finding.title}</strong><small>{finding.location} · {Math.round((finding.confidence || .85) * 100)}% confidence</small></span><ChevronRight size={15} /></summary><div className="finding-detail"><p>{finding.description}</p><div className="recommendation"><CheckCircle2 size={14} /><span><strong>Recommended action</strong>{finding.recommendation}</span></div></div></details>) : <div className="empty-state"><CheckCircle2 size={20} /> No pattern findings in this source.</div>}</div></div>}</aside></form>
  </div>
}

function Transactions() {
  const [address, setAddress] = useState('0x9c1e…7a42')
  const [transactions, setTransactions] = useState(fallbackTransactions)
  const [monitoring, setMonitoring] = useState(true)
  const [loading, setLoading] = useState(false)
  const [selected, setSelected] = useState<Transaction | null>(null)
  const [live, setLive] = useState(false)
  const loadTransactions = async (event?: FormEvent) => {
    event?.preventDefault(); setLoading(true)
    try { setTransactions(await request<Transaction[]>(`/api/transactions/${encodeURIComponent(address)}?limit=25`)); setLive(true) } catch { setTransactions(fallbackTransactions); setLive(false) }
    finally { setLoading(false) }
  }
  const toggleMonitor = async () => {
    try { await request(`/api/transactions/monitor/${monitoring ? 'stop' : 'start'}`, { method: 'POST' }) } catch { /* Keep local control available offline. */ }
    setMonitoring(value => !value)
  }
  return <div className="page"><div className="page-heading-row"><PageTitle eyebrow="Monitor / Transaction watch" title="Know what is moving before it becomes material."><span>Watch Aptos addresses in real time, interrogate a transaction, and keep compliance signals close to the event stream.</span></PageTitle><div className="heading-actions"><Button variant="outline" onClick={() => void loadTransactions()}><RefreshCw size={15} /> Refresh stream</Button><Button onClick={() => void toggleMonitor()}>{monitoring ? <span className="button-live"><span /> Monitoring</span> : <><Play size={15} /> Start monitor</>}</Button></div></div><form className="search-strip panel" onSubmit={loadTransactions}><div className="search-field"><Search size={17} /><input value={address} onChange={event => setAddress(event.target.value)} aria-label="Aptos address" placeholder="Enter an Aptos address" /><button type="button" onClick={() => setAddress('0x9c1e…7a42')}><X size={14} /></button></div><Button type="submit" disabled={loading}>{loading ? <Loader2 className="spin" size={15} /> : <ArrowRight size={15} />} Inspect address</Button><span className="search-hint"><StatusDot active={live} /> {live ? 'Live API stream' : 'Demo stream'} · Aptos mainnet</span></form><section className="monitor-stats"><div className="monitor-stat"><span>Monitored address</span><strong>01</strong><small>{address}</small></div><div className="monitor-stat"><span>Events in view</span><strong>1,842</strong><small>Last 24 hours <span className="teal-text">+14.2%</span></small></div><div className="monitor-stat"><span>Policy exceptions</span><strong className="gold-text">03</strong><small>2 high · 1 medium</small></div><div className="monitor-stat"><span>Stream status</span><strong className="teal-text">99.98%</strong><small><StatusDot /> Heartbeat nominal</small></div></section><section className="panel transaction-panel"><div className="panel-header"><div><Kicker>Event stream</Kicker><h2>Recent transactions</h2></div><div className="table-actions"><span className="live-label"><StatusDot active={monitoring} /> {monitoring ? 'Live' : 'Paused'}</span><button className="select-button">All outcomes <ChevronRight size={14} /></button></div></div><div className="transaction-table"><div className="transaction-row transaction-head"><span>Transaction</span><span>Sender</span><span>Type</span><span>Gas used</span><span>Outcome</span><span /></div>{transactions.map((transaction, index) => <button className="transaction-row" key={`${transaction.hash}-${index}`} onClick={() => setSelected(transaction)}><span><Hash size={14} /><strong>{transaction.hash}</strong><small>v{transaction.version.toLocaleString()} · {transaction.timestamp ? new Date(transaction.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'recent'}</small></span><span className="mono muted">{transaction.sender}</span><span><Badge tone="blue">{transaction.type === 'user_transaction' ? 'User tx' : 'Entry call'}</Badge></span><span className="mono">{transaction.gas_used.toLocaleString()}</span><span><Badge tone={transaction.success ? 'teal' : 'red'}>{transaction.success ? 'Passed' : 'Reverted'}</Badge></span><ChevronRight size={15} /></button>)}</div><div className="table-footer"><span>Showing {transactions.length} events · Data is retained for 30 days</span><button className="icon-link">View transaction explorer <ExternalLink size={13} /></button></div></section>{selected && <div className="modal-backdrop" role="presentation" onClick={() => setSelected(null)}><div className="detail-modal" role="dialog" aria-modal="true" onClick={event => event.stopPropagation()}><div className="modal-header"><div><Kicker>Transaction detail</Kicker><h2>{selected.hash}</h2></div><button className="icon-button" onClick={() => setSelected(null)} aria-label="Close detail"><X size={18} /></button></div><div className="detail-risk"><div className={`detail-status ${selected.success ? 'success' : 'danger'}`}>{selected.success ? <CheckCircle2 size={22} /> : <CircleAlert size={22} />}<span><strong>{selected.success ? 'Transaction passed controls' : 'Transaction reverted'}</strong><small>Policy engine evaluated 4 active controls</small></span></div><Badge tone={selected.success ? 'teal' : 'red'}>{selected.success ? 'LOW RISK' : 'HIGH RISK'}</Badge></div><div className="detail-grid"><div><span>Sender</span><strong className="mono">{selected.sender}</strong></div><div><span>Version</span><strong>{selected.version.toLocaleString()}</strong></div><div><span>Gas used</span><strong>{selected.gas_used.toLocaleString()} units</strong></div><div><span>Network</span><strong>Aptos mainnet</strong></div></div><div className="modal-actions"><Button variant="outline"><ExternalLink size={14} /> Open explorer</Button><Button onClick={() => setSelected(null)}>Close detail</Button></div></div></div>}</div>
}

function Agents() {
  const [agents, setAgents] = useState(fallbackAgents)
  const [selected, setSelected] = useState(fallbackAgents[0])
  const [draft, setDraft] = useState('')
  const [busy, setBusy] = useState(false)
  const [messages, setMessages] = useState<{ role: 'agent' | 'user'; text: string }[]>([{ role: 'agent', text: 'I’m ready to review your threat surface. Ask about an attack vector, paste a finding, or send a contract from the scanner.' }])
  useEffect(() => { void request<{ agents: Agent[] }>('/api/agents/list').then(data => { if (data.agents?.length) { setAgents(data.agents); setSelected(data.agents[0]) } }).catch(() => undefined) }, [])
  const send = async (event: FormEvent) => {
    event.preventDefault(); if (!draft.trim() || busy) return
    const question = draft.trim(); setDraft(''); setMessages(current => [...current, { role: 'user', text: question }]); setBusy(true)
    try { const response = await request<{ message?: string }>('/api/agents/chat', { method: 'POST', body: JSON.stringify({ agent_id: selected.id, message: question, model: 'gpt4o' }) }); setMessages(current => [...current, { role: 'agent', text: response.message || 'The agent returned no narrative. Review the evidence panel for structured findings.' }]) }
    catch { setMessages(current => [...current, { role: 'agent', text: `Fallback review: prioritize authorization boundaries, external calls, and state mutations. For ${selected.name}, I recommend running the contract scanner first, then returning with the highest-confidence finding for a deeper review.` }]) }
    finally { setBusy(false) }
  }
  return <div className="page"><PageTitle eyebrow="Intelligence / AI council" title="A second set of expert eyes, on demand.">Six focused agents bring different threat models to the same evidence. Use them independently or as a review council when the decision carries weight.</PageTitle><div className="agents-layout"><section className="agent-directory panel"><div className="panel-header"><div><Kicker>Specialists</Kicker><h2>Choose your lens</h2></div><Badge tone="teal">6 online</Badge></div><div className="agent-list">{agents.map(agent => <button className={`agent-list-item ${selected.id === agent.id ? 'active' : ''}`} key={agent.id} onClick={() => { setSelected(agent); setMessages([{ role: 'agent', text: `I’m ${agent.name}. ${agent.description} What would you like to investigate?` }]) }}><span className="agent-icon" style={{ background: `${agent.color}18`, color: agent.color }}>{agent.icon}</span><span><strong>{agent.name.replace(/^[^\w]+/, '')}</strong><small>{agent.description}</small></span><ChevronRight size={15} /></button>)}</div></section><section className="agent-chat panel"><div className="agent-chat-header"><div className="selected-agent"><span className="agent-icon large" style={{ background: `${selected.color}18`, color: selected.color }}>{selected.icon}</span><div><Kicker>Selected specialist</Kicker><h2>{selected.name.replace(/^[^\w]+/, '')}</h2><span><StatusDot /> Ready · GPT-4o endpoint</span></div></div><button className="select-button">gpt4o <ChevronRight size={13} /></button></div><div className="agent-capabilities">{selected.capabilities.map(capability => <Badge key={capability} tone="neutral">{capability}</Badge>)}</div><div className="chat-thread">{messages.map((message, index) => <div className={`chat-message ${message.role}`} key={`${message.role}-${index}`}><span className="chat-avatar">{message.role === 'agent' ? selected.icon : 'AM'}</span><div><span className="chat-role">{message.role === 'agent' ? selected.name.replace(/^[^\w]+/, '') : 'You'} · {index === 0 ? 'Now' : message.role === 'agent' ? 'Just now' : 'You'}</span><p>{message.text}</p></div></div>)}{busy && <div className="chat-message agent"><span className="chat-avatar">{selected.icon}</span><div><span className="chat-role">Thinking through evidence…</span><p className="typing"><i /><i /><i /></p></div></div>}</div><form className="chat-composer" onSubmit={send}><textarea value={draft} onChange={event => setDraft(event.target.value)} placeholder={`Ask ${selected.name.replace(/^[^\w]+/, '')} a question…`} rows={2} /><div className="composer-footer"><span><PaperclipIcon /> Context from scanner can be attached</span><button className="send-button" type="submit" disabled={!draft.trim() || busy} aria-label="Send message">{busy ? <Loader2 className="spin" size={17} /> : <Send size={17} />}</button></div></form></section></div></div>
}

function Workflows() {
  const [workflows, setWorkflows] = useState(fallbackWorkflows)
  const [running, setRunning] = useState<string | null>(null)
  const [notice, setNotice] = useState('')
  useEffect(() => { void request<{ workflows: Workflow[] }>('/api/workflows/').then(data => { if (data.workflows?.length) setWorkflows(data.workflows) }).catch(() => undefined) }, [])
  const execute = async (workflow: Workflow, mode: 'activate' | 'execute') => {
    setRunning(`${workflow.id}-${mode}`); setNotice('')
    try { const result = await request<{ message?: string }>('/api/workflows/' + mode, { method: 'POST', body: JSON.stringify({ workflow_id: workflow.id }) }); setNotice(result.message || `Workflow ${mode}d successfully.`) }
    catch { setNotice(`Demo mode: ${workflow.name} is staged locally. Connect the workflow API to ${mode} it for real.`) }
    finally { setRunning(null) }
  }
  const workflow = workflows[0]
  return <div className="page"><div className="page-heading-row"><PageTitle eyebrow="Operate / Automations" title="Turn a playbook into a repeatable control."><span>Compose trusted steps, stage them for review, and execute through the same workspace that holds your policy evidence.</span></PageTitle><Button variant="outline" onClick={() => setNotice('Automation requests are routed to your workspace owner for review.') }><Plus size={15} /> Request automation</Button></div>{notice && <div className="notice-banner"><CheckCircle2 size={16} /> {notice}<button onClick={() => setNotice('')}><X size={14} /></button></div>}<section className="workflow-hero panel"><div className="workflow-hero-copy"><div className="workflow-symbol">{workflow.icon}</div><Kicker>On-Demand orchestration</Kicker><h2>{workflow.name}</h2><p className="workflow-tagline">{workflow.tagline}</p><p>{workflow.description}</p><div className="workflow-actions"><Button onClick={() => void execute(workflow, 'execute')} disabled={running !== null}>{running === `${workflow.id}-execute` ? <Loader2 className="spin" size={15} /> : <Play size={15} />} Execute workflow</Button><Button variant="outline" onClick={() => void execute(workflow, 'activate')} disabled={running !== null}>{running === `${workflow.id}-activate` ? <Loader2 className="spin" size={15} /> : <LockKeyhole size={15} />} Stage for approval</Button></div></div><div className="workflow-visual"><div className="workflow-orbit" /><div className="workflow-node workflow-node-main"><WorkflowIcon size={20} /><span>Policy-aware<br /><strong>execution</strong></span></div><div className="workflow-node workflow-node-one"><WalletCards size={15} /><span>Wallet<br />check</span></div><div className="workflow-node workflow-node-two"><TrendingUp size={15} /><span>Market<br />signals</span></div><div className="workflow-node workflow-node-three"><Zap size={15} /><span>Swap<br />guard</span></div></div></section><section className="panel workflow-steps-panel"><div className="panel-header"><div><Kicker>Execution plan</Kicker><h2>Five checks before capital moves</h2></div><span className="mono muted">ID {workflow.id}</span></div><div className="workflow-steps">{workflow.steps.map((step, index) => <div className="workflow-step" key={step.agent}><span className="step-index">{step.icon || `0${index + 1}`}</span><div className="step-line"><i /></div><div className="step-copy"><strong>{step.agent}</strong><span>{step.task}</span></div><Badge tone={index < 2 ? 'teal' : 'neutral'}>{index < 2 ? 'Ready' : 'Queued'}</Badge></div>)}</div></section><section className="workflow-foot-grid"><div className="panel"><Kicker>Guardrails</Kicker><h2>Designed to pause safely.</h2><p>Every workflow can be staged before execution. The output is returned to the originating workspace with an execution ID and timestamp.</p><div className="guardrail-list"><span><Check size={14} /> Staged approval path</span><span><Check size={14} /> API execution receipt</span><span><Check size={14} /> Chain-specific checks</span></div></div><div className="panel"><Kicker>System health</Kicker><div className="system-health"><div><StatusDot /><strong>Automation API</strong><Badge tone="teal">Operational</Badge></div><div><StatusDot /><strong>Policy engine</strong><Badge tone="teal">Operational</Badge></div><div><StatusDot /><strong>Execution relay</strong><Badge tone="blue">Standby</Badge></div></div></div></section></div>
}

function Compliance() {
  const [policies, setPolicies] = useState(fallbackPolicies)
  const [sender, setSender] = useState('0x9c1e…7a42')
  const [gas, setGas] = useState('18200')
  const [value, setValue] = useState('0')
  const [checking, setChecking] = useState(false)
  const [result, setResult] = useState<{ passed: boolean; violations?: { policy_name: string; severity: Severity; message: string }[]; policies_checked: number } | null>(null)
  const [blocked, setBlocked] = useState('')
  const [notice, setNotice] = useState('')
  useEffect(() => { void request<Policy[]>('/api/compliance/policies').then(data => { if (data.length) setPolicies(data) }).catch(() => undefined) }, [])
  const check = async (event: FormEvent) => { event.preventDefault(); setChecking(true); try { setResult(await request('/api/compliance/check', { method: 'POST', body: JSON.stringify({ sender, value: Number(value), gas_used: Number(gas), payload: { function: '0x1::coin::transfer' } }) })) } catch { setResult({ passed: Number(gas) < 100000, policies_checked: policies.filter(policy => policy.enabled).length, violations: Number(gas) >= 100000 ? [{ policy_name: 'high_gas_warning', severity: 'medium', message: 'Gas usage exceeds the configured review threshold.' }] : [] }) } finally { setChecking(false) } }
  const toggle = async (policy: Policy) => { try { await request(`/api/compliance/policies/${policy.name}/toggle`, { method: 'PUT' }) } catch { /* Apply optimistically in offline mode. */ } setPolicies(current => current.map(item => item.name === policy.name ? { ...item, enabled: !item.enabled } : item)) }
  const addBlocked = async (event: FormEvent) => { event.preventDefault(); if (!blocked.trim()) return; try { await request(`/api/compliance/blocked-addresses?address=${encodeURIComponent(blocked)}`, { method: 'POST' }) } catch { /* Local feedback remains useful without the API. */ } setNotice(`${blocked} added to the blocked address review set.`); setBlocked('') }
  return <div className="page"><PageTitle eyebrow="Govern / Policy desk" title="Make policy a product capability.">Translate your risk appetite into controls that can be tested, toggled, and evidenced — without losing the human review in between.</PageTitle>{notice && <div className="notice-banner"><CheckCircle2 size={16} /> {notice}<button onClick={() => setNotice('')}><X size={14} /></button></div>}<section className="compliance-grid"><div className="panel policy-panel"><div className="panel-header"><div><Kicker>Control library</Kicker><h2>Active policies</h2></div><Button variant="outline" onClick={() => setNotice('Custom policies can be created through the PolicyCreateRequest API when the backend is connected.') }><Plus size={14} /> New policy</Button></div><div className="policy-list">{policies.map(policy => <div className="policy-row" key={policy.name}><span className={`policy-icon policy-${policy.severity}`}><ShieldCheck size={15} /></span><div><strong>{policy.name.replaceAll('_', ' ')}</strong><span>{policy.description}</span><small>{policy.policy_type} · {policy.severity} severity</small></div><button className="toggle" onClick={() => void toggle(policy)} aria-label={`Toggle ${policy.name}`}>{policy.enabled ? <ToggleRight className="toggle-on" size={27} /> : <ToggleLeft size={27} />}</button></div>)}</div><div className="policy-footer"><span><LockKeyhole size={14} /> Policy changes are logged to your workspace</span><button className="icon-link" onClick={() => setNotice('Policy audit events are available from the connected compliance service.')}>View audit log <ArrowUpRight size={13} /></button></div></div><div className="panel check-panel"><div className="panel-header"><div><Kicker>Pre-flight check</Kicker><h2>Test a transaction</h2></div><Badge tone="blue">{policies.filter(policy => policy.enabled).length} controls</Badge></div><form className="check-form" onSubmit={check}><label>Sender address<input value={sender} onChange={event => setSender(event.target.value)} /></label><div className="form-two-col"><label>Value <span className="input-suffix">octas</span><input type="number" value={value} onChange={event => setValue(event.target.value)} /></label><label>Gas used <span className="input-suffix">units</span><input type="number" value={gas} onChange={event => setGas(event.target.value)} /></label></div><Button type="submit" disabled={checking}>{checking ? <Loader2 className="spin" size={15} /> : <ClipboardCheck size={15} />} Evaluate against policy</Button></form>{result && <div className={`check-result ${result.passed ? 'check-pass' : 'check-fail'}`}><div>{result.passed ? <CheckCircle2 size={22} /> : <CircleAlert size={22} />}<span><strong>{result.passed ? 'Transaction passes policy' : 'Review required'}</strong><small>{result.passed ? 'No active policy violations found.' : `${result.violations?.length || 0} policy exception(s) require attention.`}</small></span></div>{result.violations?.map(item => <div className="violation" key={item.policy_name}><Badge tone={item.severity === 'critical' || item.severity === 'high' ? 'red' : 'gold'}>{item.severity}</Badge><span><strong>{item.policy_name}</strong>{item.message}</span></div>)}</div>}</div></section><section className="compliance-bottom"><div className="panel blocked-panel"><div className="panel-header"><div><Kicker>Sanctions controls</Kicker><h2>Blocked addresses</h2></div><Badge tone="red">0 addresses</Badge></div><p>Add a known address to the watch set. The policy engine will check both sender and receiver roles.</p><form className="inline-form" onSubmit={addBlocked}><input value={blocked} onChange={event => setBlocked(event.target.value)} placeholder="0x address to block" /><Button type="submit"><Plus size={15} /> Add address</Button></form></div><div className="panel policy-note"><Kicker>Posture note</Kicker><h2>Controls are only as good as their evidence.</h2><p>Pair every policy with an owner, a threshold, and a response path. ChainSentinel keeps that context near the decision instead of in a separate spreadsheet.</p><button className="icon-link" onClick={() => setNotice('Governance guide: assign an owner, threshold, and response path to every control.')}>Read governance guide <ArrowRight size={14} /></button></div></section></div>
}

function DemoLibrary({ navigate }: { navigate: (view: View) => void }) {
  const [contracts, setContracts] = useState<{ name: string; description: string; vulnerability_count: number; critical_count: number; high_count: number; medium_count: number; low_count: number }[]>([
    { name: 'vulnerable_token', description: 'A token contract with missing signer verification and dangerous capability abilities.', vulnerability_count: 6, critical_count: 2, high_count: 2, medium_count: 1, low_count: 1 },
    { name: 'insecure_dex', description: 'A DEX with access control flaws, excessive trust boundaries, and ignored slippage protection.', vulnerability_count: 5, critical_count: 3, high_count: 1, medium_count: 1, low_count: 0 },
    { name: 'risky_nft', description: 'An NFT contract exposed to unauthorized transfers, burns, and metadata manipulation.', vulnerability_count: 4, critical_count: 2, high_count: 2, medium_count: 0, low_count: 0 },
  ])
  const [selected, setSelected] = useState<string | null>(null)
  const [source, setSource] = useState('')
  useEffect(() => { void request<{ contracts: typeof contracts }>('/api/demo/contracts').then(data => { if (data.contracts?.length) setContracts(data.contracts) }).catch(() => undefined) }, [])
  const analyze = async (name: string) => { setSelected(name); try { const response = await request<{ source_code?: string }>(`/api/demo/contracts/${name}/analyze?include_source=true`); setSource(response.source_code || '') } catch { setSource(sampleCode.move) } }
  return <div className="page"><div className="page-heading-row"><PageTitle eyebrow="Explore / Evidence library" title="See the system think in public."><span>Intentionally vulnerable contracts make the scanner legible: use them to understand severity, evidence, and the decisions a production review should unlock.</span></PageTitle><Button onClick={() => navigate('scanner')}><Code2 size={15} /> Open scanner</Button></div><div className="demo-note"><Sparkles size={18} /><span><strong>Safe by design.</strong> These contracts are fixtures for learning and testing. Never deploy them to a live network.</span></div><section className="demo-grid">{contracts.map(contract => <article className={`demo-card ${selected === contract.name ? 'selected' : ''}`} key={contract.name}><div className="demo-card-top"><span className="demo-contract-icon"><FileCode2 size={21} /></span><Badge tone="red">{contract.vulnerability_count} findings</Badge></div><Kicker>Move fixture / {contract.name}</Kicker><h2>{contract.name.replaceAll('_', ' ')}</h2><p>{contract.description}</p><div className="severity-pills"><span><i className="dot dot-red" /> {contract.critical_count} critical</span><span><i className="dot dot-gold" /> {contract.high_count} high</span><span><i className="dot dot-blue" /> {contract.medium_count + contract.low_count} other</span></div><button className="demo-card-action" onClick={() => void analyze(contract.name)}>Inspect evidence <ArrowRight size={15} /></button></article>)}</section>{selected && <section className="panel demo-source"><div className="panel-header"><div><Kicker>Fixture source</Kicker><h2>{selected.replaceAll('_', ' ')}</h2></div><button className="icon-button" onClick={() => setSelected(null)} aria-label="Close source"><X size={16} /></button></div><pre>{source || 'Loading source…'}</pre><div className="demo-source-footer"><span><CircleAlert size={14} /> Fixture only · use the scanner to run a new review</span><Button onClick={() => navigate('scanner')}>Open in scanner <ArrowUpRight size={14} /></Button></div></section>}</div>
}

function CopyIcon() { return <span className="copy-icon">⧉</span> }
function PaperclipIcon() { return <span className="paperclip-icon">⌕</span> }

export default function App() {
  const { view, navigate } = useNavigation()
  const page = useMemo(() => {
    switch (view) {
      case 'dashboard': return <Dashboard navigate={navigate} />
      case 'scanner': return <Scanner />
      case 'transactions': return <Transactions />
      case 'agents': return <Agents />
      case 'workflows': return <Workflows />
      case 'compliance': return <Compliance />
      case 'demo': return <DemoLibrary navigate={navigate} />
      default: return null
    }
  }, [view, navigate])
  if (view === 'home') return <Landing navigate={navigate} />
  return <AppShell view={view} navigate={navigate}>{page}</AppShell>
}
