import Link from "next/link";
import { ArrowRight, ScanLine } from "lucide-react";

export default function LandingPage() {
  return <>
    <section className="hero-landing">
      <nav className="landing-nav" aria-label="Landing navigation">
        <Link href="/" className="brand"><span className="brand-mark"><span /></span><span>CHAIN<span>SENTINEL</span></span></Link>
        <div className="landing-links"><a href="#capabilities">Capabilities</a><a href="#method">Method</a><Link href="/demo">Demo lab</Link><Link href="/dashboard" className="button button-dark">Open console <ArrowRight size={15} /></Link></div>
      </nav>
      <div className="hero-copy">
        <div className="hero-mark" aria-hidden="true" />
        <div className="eyebrow"><span className="eyebrow-number">00</span><span>On-chain security intelligence</span></div>
        <h1>SHIP BOLD.<br /><em>STAY SAFE.</em></h1>
        <div className="hero-deck">
          <p>ChainSentinel turns smart contract risk into decisions your team can act on — before the exploit, not after the incident report.</p>
          <Link className="button" href="/scanner"><ScanLine size={16} /> Run a contract scan</Link>
        </div>
      </div>
      <div className="hero-bottom">
        <div className="hero-bottom-note">Built for builders who<br />refuse to guess.</div>
        <div className="hero-tape">Scan. Understand. Control.<br /><span className="mono" style={{ fontSize: 11 }}>APTOS / ETHEREUM / SOLANA</span></div>
      </div>
    </section>
    <section className="landing-section" id="capabilities">
      <div className="landing-section-inner">
        <div className="eyebrow"><span className="eyebrow-number">01</span><span>One surface. Every signal.</span></div>
        <h2>Your protocol’s nervous system, without the noise.</h2>
        <div className="feature-grid">
          <div className="feature-block"><span className="feature-num">01 / FIND</span><h3>Scan source code</h3><p>Pattern-based findings for Move, Solidity and Rust. Locations, confidence and fixes included.</p></div>
          <div className="feature-block"><span className="feature-num">02 / WATCH</span><h3>Monitor movement</h3><p>Follow Aptos addresses and see anomalous transactions before they become a postmortem.</p></div>
          <div className="feature-block"><span className="feature-num">03 / ASK</span><h3>Deploy AI operators</h3><p>Six specialists for threats, compliance, gas, DeFi, audits and Move-native questions.</p></div>
          <div className="feature-block"><span className="feature-num">04 / CONTROL</span><h3>Enforce policy</h3><p>Make compliance checks concrete with severity, evidence and next actions at the point of risk.</p></div>
          <div className="feature-block"><span className="feature-num">05 / AUTOMATE</span><h3>Trigger workflows</h3><p>Move from signal to response with pre-configured automation and execution visibility.</p></div>
          <div className="feature-block"><span className="feature-num">06 / EXPLAIN</span><h3>Make risk legible</h3><p>One score is not enough. We expose the factors, the blast radius and what to do next.</p></div>
        </div>
      </div>
    </section>
    <section className="landing-cta" id="method">
      <div className="landing-cta-inner">
        <div><div className="eyebrow"><span className="eyebrow-number">02</span><span>The first move is free</span></div><h2>Know what you’re shipping.</h2></div>
        <Link className="button button-dark" href="/demo">Explore the demo lab <ArrowRight size={16} /></Link>
      </div>
    </section>
    <footer className="footer"><span>CHAIN<span style={{ color: "var(--acid)" }}>SENTINEL</span> / SECURITY INTELLIGENCE</span><span>BUILT FOR THE NEXT BLOCK</span></footer>
  </>;
}
