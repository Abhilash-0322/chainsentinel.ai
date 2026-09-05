"use client";

import { FileCode2, Play, RotateCcw, Upload, WandSparkles } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { endpoints, fallbackContracts } from "@/lib/api";
import type { CodeAnalysis, DemoContract } from "@/lib/types";
import { EmptyState, ErrorState, Eyebrow, LoadingState, OfflineNotice, RiskRing, SeverityBadge } from "@/components/UI";

const starterCode = `module 0x1::vault {
  use std::signer;
  use aptos_framework::coin;

  public entry fun withdraw(
    account: address,
    amount: u64
  ) {
    // Authorization should be verified here
    let vault = borrow_global_mut<Vault>(account);
    coin::withdraw(&vault.balance, amount);
  }
}`;

export default function ScannerPage() {
  const [language, setLanguage] = useState("move");
  const [code, setCode] = useState(starterCode);
  const [analysis, setAnalysis] = useState<CodeAnalysis | null>(null);
  const [demos, setDemos] = useState<DemoContract[]>(fallbackContracts);
  const [selectedDemo, setSelectedDemo] = useState("");
  const [scanning, setScanning] = useState(false);
  const [offline, setOffline] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => { endpoints.demoContracts().then((data) => { setDemos(data.contracts); setOffline(false); }).catch(() => setOffline(true)); }, []);
  const scan = async () => {
    if (!code.trim()) return;
    setScanning(true); setError("");
    try { setAnalysis(await endpoints.codeAnalysis(code, language)); setOffline(false); }
    catch (err) { setError(err instanceof Error ? err.message : "Could not complete scan."); }
    finally { setScanning(false); }
  };
  const chooseDemo = async (name: string) => {
    setSelectedDemo(name); setError("");
    try { const data = await endpoints.demoAnalysis(name); setCode(data.source_code || starterCode); setLanguage("move"); setAnalysis({ analysis_id: `demo_${name}`, timestamp: new Date().toISOString(), language: "move", vulnerabilities: data.vulnerabilities.vulnerabilities, severity_counts: { critical: data.vulnerabilities.critical_count, high: data.vulnerabilities.high_count, medium: data.vulnerabilities.medium_count, low: data.vulnerabilities.low_count }, risk_score: { score: data.risk_score.score, level: data.risk_score.level, description: `Risk score: ${data.risk_score.score}/100` }, summary: `Found ${data.vulnerabilities.vulnerabilities.length} vulnerabilities in ${name}.` }); }
    catch { const demo = demos.find((item) => item.name === name); if (demo) { setCode(starterCode); setAnalysis(null); setOffline(true); } }
  };
  const counts = useMemo(() => analysis ? ["critical", "high", "medium", "low"].map((key) => ({ key, value: analysis.severity_counts[key] || 0 })) : [], [analysis]);
  return <AppShell><div className="page-wrap">
    <div className="page-intro"><div><Eyebrow number="01">Find / static analysis</Eyebrow><h1>Put your code<br /><span style={{ color: "var(--orange)" }}>under pressure.</span></h1><p>Pattern-based security analysis for Move, Solidity and Rust. Every finding comes with a location, confidence and a fix.</p></div><span className="mono dim" style={{ fontSize: 10 }}>ENGINE / PATTERN-15</span></div>
    {offline && <OfflineNotice>Backend scan data is unavailable. You can still edit, inspect the interface and run the demo workspace.</OfflineNotice>}
    <div className="two-col">
      <section className="panel"><div className="panel-heading"><div><h2>Source workspace</h2><p>Paste a module or start from a known vulnerable contract</p></div><FileCode2 size={18} /></div><div className="panel-body"><div className="tabs" role="tablist">{["move", "solidity", "rust"].map((item) => <button key={item} className={`tab ${language === item ? "tab-active" : ""}`} onClick={() => setLanguage(item)} role="tab" aria-selected={language === item}>{item.toUpperCase()}</button>)}</div><div style={{ marginTop: 17 }}><textarea className="textarea" value={code} onChange={(event) => setCode(event.target.value)} aria-label="Contract source code" spellCheck={false} /></div><div className="form-row" style={{ alignItems: "center", marginTop: 13 }}><button className="button" onClick={scan} disabled={scanning || !code.trim()}>{scanning ? <><span className="spin">◌</span> Scanning…</> : <><Play size={15} /> Run analysis</>}</button><button className="button button-ghost" onClick={() => { setCode(starterCode); setAnalysis(null); }}><RotateCcw size={14} /> Reset</button><span className="dim" style={{ marginLeft: "auto", fontSize: 11 }}>{code.split("\n").length} lines / {language}</span></div></div></section>
      <section className="panel"><div className="panel-heading"><div><h2>Demo contracts</h2><p>Intentionally vulnerable. Safe to study.</p></div><WandSparkles size={18} /></div>{demos.length ? <div>{demos.map((demo) => <button key={demo.name} className={`demo-contract ${selectedDemo === demo.name ? "demo-contract-selected" : ""}`} onClick={() => chooseDemo(demo.name)}><span className="demo-contract-name">{demo.name.replaceAll("_", " ")}</span><span className="demo-contract-description">{demo.description}</span><span className="demo-counts"><SeverityBadge severity="critical" /> {demo.critical_count} <SeverityBadge severity="high" /> {demo.high_count}<span className="demo-open">OPEN →</span></span></button>)}</div> : <EmptyState title="No demos found" description="Demo contracts will appear when the API is available." />}<div className="upload-hint"><Upload size={16} /><div><strong>Have a file?</strong><p>Upload analysis is supported by the API. Paste the contents here for the fastest review.</p></div></div></section>
    </div>
    {error && <div style={{ marginTop: 18 }}><ErrorState message={error} /></div>}
    {scanning ? <div className="panel section-gap"><LoadingState label="Running static checks" /></div> : analysis ? <section className="section-gap"><div className="scanner-result-head"><div><Eyebrow>Scan result / {analysis.language}</Eyebrow><h2>{analysis.summary}</h2><p className="dim mono">{analysis.analysis_id} · {new Date(analysis.timestamp).toLocaleString()}</p></div><RiskRing score={analysis.risk_score.score} level={analysis.risk_score.level} /></div><div className="stat-grid scanner-stats">{counts.map((item) => <div className={`finding-stat finding-stat-${item.key}`} key={item.key}><span>{item.key}</span><strong>{item.value}</strong></div>)}</div><div className="panel"><div className="panel-heading"><div><h2>Findings ledger</h2><p>{analysis.vulnerabilities.length} findings sorted by source order</p></div></div>{analysis.vulnerabilities.length ? analysis.vulnerabilities.map((finding, index) => <div className="finding-item" key={`${finding.title}-${index}`}><div className="finding-title"><span className="finding-index">{String(index + 1).padStart(2, "0")}</span><SeverityBadge severity={finding.severity} /><h3>{finding.title}</h3></div><p>{finding.description}</p><div className="finding-meta"><span>{finding.location || "Source location not provided"}</span><span>CONFIDENCE {Math.round(finding.confidence * 100)}%</span></div>{finding.recommendation && <div className="recommendation" style={{ marginTop: 12 }}><strong>FIX</strong><span>{finding.recommendation}</span></div>}</div>) : <EmptyState title="No known patterns found" description="No matches were detected by the current static checks. This is not a formal security guarantee." />}</div></section> : <div className="panel section-gap"><EmptyState title="No scan loaded" description="Run the starter example, paste your contract, or open a demo to see a full risk ledger." /></div>}
  </div></AppShell>;
}
