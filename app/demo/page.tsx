"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bug, ChevronRight, ShieldX } from "lucide-react";
import { api, Vulnerability } from "@/lib/api";
import { AppShell, Card, CardTitle, Loading, PageHead, Pill } from "@/components/app-shell";

type Demo = { name: string; address: string; description: string; vulnerability_count: number; critical_count: number; high_count: number; medium_count: number; low_count: number };
type Analysis = { contract_name: string; description: string; vulnerabilities: { vulnerabilities: Vulnerability[]; critical_count: number; high_count: number; medium_count: number; low_count: number; summary: string }; risk_score: { score: number; level: string; recommendations: string[] }; source_code?: string };
const localDemos: Demo[] = [
  { name: "vulnerable_token", address: "demo", description: "Missing signer verification and dangerous capability abilities.", vulnerability_count: 6, critical_count: 2, high_count: 2, medium_count: 1, low_count: 1 },
  { name: "insecure_dex", address: "demo", description: "Unprotected swaps, liquidity withdrawals, and ignored slippage checks.", vulnerability_count: 5, critical_count: 3, high_count: 1, medium_count: 1, low_count: 0 },
  { name: "risky_nft", address: "demo", description: "Unauthorized transfers, burns, metadata changes, and unlimited minting.", vulnerability_count: 4, critical_count: 2, high_count: 2, medium_count: 0, low_count: 0 },
];
export default function Demo() {
  const [demos, setDemos] = useState(localDemos);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => { api<{ contracts: Demo[] }>("/api/demo/contracts").then((data) => { if (data.contracts.length) setDemos(data.contracts); }).catch(() => undefined); }, []);
  const inspect = async (name: string) => { setBusy(true); try { setAnalysis(await api<Analysis>(`/api/demo/contracts/${name}/analyze?include_source=true`)); } catch { setAnalysis(null); } finally { setBusy(false); } };
  return <AppShell><PageHead eyebrow="Threat lab / 06" title={<>Learn from the<br /><span className="gradient-text">failure modes.</span></>} description="Intentionally vulnerable contracts make the detection pipeline tangible. Inspect the exploit surface, then open the scanner to test your own source." /><div className="three-col">{demos.map((demo) => <Card key={demo.name}><div className="card-title"><Bug size={20} color="var(--danger)" /><Pill tone="critical">{demo.vulnerability_count} findings</Pill></div><h3>{demo.name.replaceAll("_", " ")}</h3><p className="subtle">{demo.description}</p><div className="list" style={{ margin: "20px 0" }}><div className="list-row"><span className="subtle">Critical / High</span><strong style={{ color: "var(--danger)" }}>{demo.critical_count} / {demo.high_count}</strong></div><div className="list-row"><span className="subtle">Medium / Low</span><strong style={{ color: "var(--amber)" }}>{demo.medium_count} / {demo.low_count}</strong></div></div><button className="button small" onClick={() => void inspect(demo.name)}>Inspect threat model <ChevronRight size={13} style={{ verticalAlign: "-2px" }} /></button></Card>)}</div>{busy && <div style={{ marginTop: 24 }}><Loading /></div>}{analysis && <Card style={{ marginTop: 14 }}><CardTitle title={`${analysis.contract_name} / threat model`} meta={<Pill tone={analysis.risk_score.level}>{analysis.risk_score.score}/100 · {analysis.risk_score.level}</Pill>} /><div className="two-col"><div><div className="code-window"><div className="code-top"><i /><i /><i /></div><div className="code-body">{analysis.source_code || "Source code not available for this demo."}</div></div></div><div><div className="finding"><Pill tone="critical"><ShieldX size={11} style={{ marginRight: 4 }} />do not deploy</Pill><h4>{analysis.vulnerabilities.summary}</h4><p>These are pattern-level findings from the repository’s intentionally vulnerable examples. Use them to validate your review process.</p></div><div className="list">{analysis.risk_score.recommendations.slice(0, 4).map((recommendation) => <div className="list-row" key={recommendation}><span className="subtle">→ {recommendation}</span></div>)}</div><Link href="/scanner" className="button primary" style={{ display: "inline-block", marginTop: 16 }}>Try your own contract →</Link></div></div></Card>}</AppShell>;
}
