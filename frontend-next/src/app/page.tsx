import Link from 'next/link';
import {
  ArrowRight,
  Bot,
  Check,
  ChevronRight,
  CircleDot,
  Code2,
  Radar,
  ScanLine,
  ShieldCheck,
  Sparkles,
  Terminal,
  Workflow,
} from 'lucide-react';
import { Navbar } from '@/components/ui/Navbar';
import './sentinel-landing.css';

const telemetry = [
  { label: 'Move modules scanned', value: '12,481', change: '+18.4%', tone: 'mint' },
  { label: 'Threats intercepted', value: '247', change: 'last 30 days', tone: 'coral' },
  { label: 'Average time to signal', value: '1.8s', change: 'real-time', tone: 'blue' },
];

const features = [
  { icon: ScanLine, number: '01', title: 'Scan before you ship', text: 'Catch exploit paths, unsafe resources, and policy violations before they make it on-chain.' },
  { icon: Radar, number: '02', title: 'Monitor every transaction', text: 'Watch live activity across Aptos, Ethereum, and Solana with risk signals your team can act on.' },
  { icon: Bot, number: '03', title: 'Ask the right agent', text: 'Six specialists turn findings into clear next steps, from Move semantics to DeFi attack surface.' },
];

export default function LandingPage() {
  return (
    <main className="sentinel-landing">
      <Navbar />

      <section className="sentinel-hero">
        <div className="sentinel-hero-grid">
          <div className="sentinel-hero-copy">
            <div className="sentinel-eyebrow"><span className="sentinel-live-dot" /> Live security intelligence for on-chain teams</div>
            <h1>Know what your contracts are doing <span>before the chain tells you.</span></h1>
            <p className="sentinel-hero-lede">ChainSentinel is the security command center for smart contracts. Scan code, monitor transactions, and move from signal to resolution without losing context.</p>
            <div className="sentinel-hero-actions">
              <Link href="/scanner" className="sentinel-primary-action">Open contract scanner <ArrowRight size={16} /></Link>
              <Link href="/dashboard" className="sentinel-secondary-action"><Terminal size={15} /> Explore the command center</Link>
            </div>
            <div className="sentinel-trust-row"><span><Check size={13} /> AI-assisted findings</span><span><Check size={13} /> Aptos-native analysis</span><span><Check size={13} /> No wallet required</span></div>
          </div>

          <div className="sentinel-hero-visual" aria-label="Live ChainSentinel security telemetry preview">
            <div className="sentinel-visual-glow" />
            <div className="sentinel-console">
              <div className="sentinel-console-top">
                <div className="sentinel-console-title"><span className="console-shield"><ShieldCheck size={15} /></span><span>Sentinel / command center</span></div>
                <span className="console-status"><CircleDot size={11} /> live</span>
              </div>
              <div className="sentinel-console-body">
                <div className="sentinel-console-heading"><div><span className="console-kicker">Network posture</span><strong>Clear with attention</strong></div><span className="console-score">92<span>/100</span></span></div>
                <div className="sentinel-signal-chart"><div className="signal-grid" /><svg viewBox="0 0 520 160" preserveAspectRatio="none"><defs><linearGradient id="signalFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#66e3be" stopOpacity=".28" /><stop offset="1" stopColor="#66e3be" stopOpacity="0" /></linearGradient></defs><path d="M0 128 C35 127 34 104 69 108 S104 73 138 91 S174 122 208 87 S247 58 276 74 S304 118 335 86 S368 96 390 64 S429 48 460 59 S491 24 520 31 L520 160 L0 160 Z" fill="url(#signalFill)" /><path d="M0 128 C35 127 34 104 69 108 S104 73 138 91 S174 122 208 87 S247 58 276 74 S304 118 335 86 S368 96 390 64 S429 48 460 59 S491 24 520 31" fill="none" stroke="#66e3be" strokeWidth="2.5" /></svg><div className="signal-labels"><span>10:00</span><span>10:15</span><span>10:30</span><span>10:45</span></div></div>
                <div className="sentinel-event-list">
                  <div className="sentinel-event critical"><span className="event-dot" /><div><strong>Policy violation detected</strong><small>module 0x7f...c2 / unauthorized signer</small></div><time>now</time></div>
                  <div className="sentinel-event"><span className="event-dot" /><div><strong>Scan completed</strong><small>vault.move / 0 findings / 1.4s</small></div><time>2m</time></div>
                  <div className="sentinel-event"><span className="event-dot" /><div><strong>Agent recommendation ready</strong><small>Move Sensei has an optimization</small></div><time>5m</time></div>
                </div>
              </div>
            </div>
            <div className="sentinel-float-card"><span className="float-icon"><Sparkles size={14} /></span><div><strong>AI signal enriched</strong><small>+ 4 correlated events</small></div><ChevronRight size={15} /></div>
          </div>
        </div>
        <div className="sentinel-scroll-note"><span>Scroll to explore</span><span className="scroll-line" /></div>
      </section>

      <section className="sentinel-telemetry">
        <div className="sentinel-section-intro"><span className="section-kicker">At a glance</span><p>One operational view for the work that usually takes five tabs.</p></div>
        <div className="sentinel-telemetry-grid">{telemetry.map((item) => <div className="sentinel-metric" key={item.label}><span className={`metric-mark ${item.tone}`} /><div><strong>{item.value}</strong><span>{item.label}</span></div><small>{item.change}</small></div>)}</div>
      </section>

      <section className="sentinel-features">
        <div className="sentinel-section-heading"><div><span className="section-kicker">Security, with context</span><h2>From raw activity to a decision you can defend.</h2></div><p>Make every signal useful. ChainSentinel brings detection, explanation, and execution into one calm workspace.</p></div>
        <div className="sentinel-feature-grid">{features.map((feature) => { const Icon = feature.icon; return <article className="sentinel-feature-card" key={feature.number}><span className="feature-number">{feature.number}</span><span className="feature-icon"><Icon size={19} /></span><h3>{feature.title}</h3><p>{feature.text}</p><Link href={feature.number === '01' ? '/scanner' : feature.number === '02' ? '/dashboard' : '/agents'}>Explore capability <ArrowRight size={14} /></Link></article>; })}</div>
      </section>

      <section className="sentinel-workflow-section">
        <div className="sentinel-workflow-copy"><span className="section-kicker">A tighter feedback loop</span><h2>Every finding has a next move.</h2><p>Go from a contract address to a prioritized remediation path in minutes. Keep code, evidence, agents, and execution history in the same thread.</p><Link href="/workflows" className="sentinel-secondary-action">See workflow orchestration <ArrowRight size={15} /></Link></div>
        <div className="sentinel-flow">
          <div className="flow-line" />
          <div className="flow-step active"><span><Code2 size={16} /></span><div><small>01 / ingest</small><strong>Bring your contract</strong></div></div>
          <div className="flow-step active"><span><Radar size={16} /></span><div><small>02 / detect</small><strong>Find the signal</strong></div></div>
          <div className="flow-step"><span><Sparkles size={16} /></span><div><small>03 / explain</small><strong>Ask an AI specialist</strong></div></div>
          <div className="flow-step"><span><Workflow size={16} /></span><div><small>04 / resolve</small><strong>Ship with confidence</strong></div></div>
        </div>
      </section>

      <section className="sentinel-bottom-cta"><div className="cta-grid" /><span className="section-kicker">Build with a clearer signal</span><h2>The next incident is already leaving a trace.</h2><p>Put your team ahead of it with a security workspace built for real-time chains.</p><div><Link href="/scanner" className="sentinel-primary-action">Start with a contract scan <ArrowRight size={16} /></Link><Link href="/agents" className="sentinel-text-link">Meet the AI agents <ArrowRight size={14} /></Link></div></section>

      <footer className="sentinel-footer"><div className="footer-brand"><span className="logo-icon"><ShieldCheck size={17} /></span><span><strong>ChainSentinel</strong><small>security operations</small></span></div><div className="footer-meta"><span>Built for on-chain teams</span><span>© 2026 ChainSentinel.ai</span></div></footer>
    </main>
  );
}
