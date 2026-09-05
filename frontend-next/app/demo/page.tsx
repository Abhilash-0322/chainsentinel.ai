"use client";

import Link from "next/link";
import { ArrowRight, Bug, FileWarning, ShieldX } from "lucide-react";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { endpoints, fallbackContracts } from "@/lib/api";
import type { DemoContract } from "@/lib/types";
import { Eyebrow, OfflineNotice, RiskRing, SeverityBadge, StatusBadge } from "@/components/UI";

export default function DemoPage() {
  const [contracts, setContracts] = useState<DemoContract[]>(fallbackContracts);
  const [offline, setOffline] = useState(false);
  useEffect(() => { endpoints.demoContracts().then((data) => setContracts(data.contracts)).catch(() => setOffline(true)); }, []);
  return <AppShell><div className="page-wrap">
    <div className="page-intro"><div><Eyebrow number="LAB">Known threats / sandbox</Eyebrow><h1>Break it<br /><span style={{ color: "var(--orange)" }}>on purpose.</span></h1><p>A safe room for exploring ChainSentinel’s detection model against intentionally vulnerable Aptos modules.</p></div><StatusBadge tone="warning"><Bug size={12} /> intentionally vulnerable</StatusBadge></div>
    {offline && <OfflineNotice>The backend demo catalog is unavailable. Local examples are still ready for exploration.</OfflineNotice>}
    <section className="demo-hero panel"><div><Eyebrow>Demo lab protocol</Eyebrow><h2>See the blast radius<br />before it is yours.</h2><p>Each module is designed around a real failure mode: missing authorization, capability leaks, unsafe liquidity movement and metadata abuse.</p></div><div className="demo-hero-icon"><ShieldX size={74} strokeWidth={1} /></div></section>
    <div className="demo-grid section-gap">{contracts.map((contract) => <article className="demo-card" key={contract.name}><div className="demo-card-top"><span className="mono dim">APTOS / MOVE</span><FileWarning size={19} /></div><h2>{contract.name.replaceAll("_", " ")}</h2><p>{contract.description}</p><div className="demo-risk-line"><RiskRing size="small" score={Math.min(100, contract.critical_count * 25 + contract.high_count * 15 + contract.medium_count * 8)} level={contract.critical_count > 1 ? "critical" : "high"} /><div><strong>{contract.vulnerability_count} findings</strong><span><SeverityBadge severity="critical" /> {contract.critical_count}</span><span><SeverityBadge severity="high" /> {contract.high_count}</span><span><SeverityBadge severity="medium" /> {contract.medium_count}</span></div></div><Link href={`/demo/${contract.name}`} className="button button-dark">Open case file <ArrowRight size={15} /></Link></article>)}</div>
    <div className="section-gap" style={{ textAlign: "center" }}><p className="dim" style={{ fontSize: 12 }}>Want to test your own source? <Link href="/scanner" className="text-button">Open the scanner <ArrowRight size={13} /></Link></p></div>
  </div></AppShell>;
}
