import { ArrowRight, Check, ChevronRight, Circle, FileCode2, LockKeyhole, ScanLine, ShieldCheck, Sparkles } from 'lucide-react'
import { Button } from '../components/UI'
import type { PageId } from '../types'

export function Home({ onNavigate }: { onNavigate: (page: PageId) => void }) {
  return <div className="landing">
    <section className="hero-section">
      <div className="hero-grid" />
      <div className="hero-copy">
        <div className="hero-kicker"><span className="pulse-marker" /> ONCHAIN SECURITY / 01</div>
        <h1>Know what<br /><em>moves</em> before it moves.</h1>
        <p className="hero-lede">ChainSentinel turns contract source, wallet activity, and policy into one operational security surface for teams shipping onchain.</p>
        <div className="hero-actions"><Button onClick={() => onNavigate('scanner')}><ScanLine size={16} /> Start a scan <ArrowRight size={15} /></Button><button className="text-button" onClick={() => onNavigate('dashboard')}>Open command center <ChevronRight size={15} /></button></div>
        <div className="hero-proof"><span><Check size={13} /> Pattern analysis</span><span><Check size={13} /> Aptos native</span><span><Check size={13} /> API-first</span></div>
      </div>
      <div className="hero-console">
        <div className="console-top"><span><Circle size={8} fill="currentColor" /> sentinel / preflight</span><span>RUN 00482</span></div>
        <div className="console-body">
          <div className="console-line dim"><span>09:41:02</span> booting security context <b>✓</b></div>
          <div className="console-line"><span>09:41:03</span> watching <strong>0x8b4c…91e2</strong></div>
          <div className="console-line"><span>09:41:04</span> inspecting <strong>vault.move</strong></div>
          <div className="console-line warn"><span>09:41:05</span> policy violation <strong>high_gas_usage</strong></div>
          <div className="console-line critical"><span>09:41:05</span> threat found <strong>missing_signer</strong></div>
          <div className="console-line dim"><span>09:41:06</span> risk score calculated <b>82 / 100</b></div>
          <div className="console-divider" />
          <div className="console-summary"><div><small>THREAT LEVEL</small><strong>HIGH</strong></div><div><small>FINDINGS</small><strong>04</strong></div><div><small>CONFIDENCE</small><strong>94%</strong></div></div>
        </div>
        <div className="console-caret">▋</div>
      </div>
    </section>
    <section className="landing-section intro-section">
      <div className="section-index">[ 00 — WHY SENTINEL ]</div>
      <div><h2>Security that reads<br /><span>like a signal.</span></h2><p className="section-lede">The surface area of an onchain product changes every block. Sentinel gives your team a shared, explainable view of the risks hiding in source and activity.</p></div>
    </section>
    <section className="capability-grid landing-section">
      <article className="capability-card capability-main"><div className="capability-icon"><FileCode2 size={20} /></div><span className="card-index">01 / SCAN</span><h3>Source is the first alert.</h3><p>Pattern-based analysis for Move, Solidity, and Rust catches authorization gaps, unsafe mutations, and execution hazards before deployment.</p><button onClick={() => onNavigate('scanner')}>Explore scanner <ArrowRight size={14} /></button><div className="mini-code"><span className="line-no">14</span><span><i className="syntax-key">public entry fun</i> <i className="syntax-fn">mint_to_anyone</i>()</span><span className="line-no">15</span><span className="code-danger">⚠ signer check missing</span></div></article>
      <article className="capability-card"><div className="capability-icon amber"><ShieldCheck size={20} /></div><span className="card-index">02 / ENFORCE</span><h3>Policy is executable.</h3><p>Turn risk thresholds and address rules into living compliance checks attached to every transaction.</p><button onClick={() => onNavigate('compliance')}>Review policies <ArrowRight size={14} /></button><div className="policy-bar"><span>blocked_address</span><b>ACTIVE</b></div><div className="policy-bar"><span>value_limit</span><b>ACTIVE</b></div></article>
      <article className="capability-card"><div className="capability-icon blue"><Sparkles size={20} /></div><span className="card-index">03 / AUGMENT</span><h3>Ask the right expert.</h3><p>Six focused agents turn a finding into an exploit path, a remediation, or an audit-ready explanation.</p><button onClick={() => onNavigate('agents')}>Meet the agents <ArrowRight size={14} /></button><div className="agent-stack"><span>TH</span><span>CA</span><span>DG</span><span>+3</span></div></article>
    </section>
    <section className="landing-section workflow-strip"><div className="section-index">[ 01 — THE LOOP ]</div><div className="loop"><div><span>01</span><strong>Collect</strong><small>source + events</small></div><ArrowRight size={18} /><div><span>02</span><strong>Analyze</strong><small>patterns + agents</small></div><ArrowRight size={18} /><div><span>03</span><strong>Decide</strong><small>risk + policy</small></div><ArrowRight size={18} /><div><span>04</span><strong>Act</strong><small>runbooks + alerts</small></div></div></section>
    <section className="landing-section closing-section"><div className="closing-mark"><LockKeyhole size={22} /></div><h2>Your next deployment<br /><em>deserves a second pair of eyes.</em></h2><Button onClick={() => onNavigate('demo')} variant="secondary">Enter the demo lab <ArrowRight size={15} /></Button></section>
  </div>
}
