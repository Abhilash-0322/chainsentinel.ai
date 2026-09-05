"use client";

import { Activity, ArrowUpRight, Search, Wifi, WifiOff } from "lucide-react";
import { useState } from "react";
import { AppShell } from "@/components/AppShell";
import { endpoints, shorten } from "@/lib/api";
import type { Transaction } from "@/lib/types";
import { ErrorState, Eyebrow, LoadingState, OfflineNotice, RiskLabel, SeverityBadge, StatusBadge } from "@/components/UI";

const sampleAddress = "0x1";
const sampleTx: Transaction[] = [
  { hash: "0x9b13f4e01a7c2e55", version: 182900441, sender: "0x1b4e…91ad", type: "user_transaction", success: true, gas_used: 1240, timestamp: new Date(Date.now() - 1000 * 60 * 4).toISOString() },
  { hash: "0x34ae2d83c016f771", version: 182900120, sender: "0x1b4e…91ad", type: "entry_function_payload", success: false, gas_used: 880, timestamp: new Date(Date.now() - 1000 * 60 * 19).toISOString() },
  { hash: "0x7d9f4a2180dce6c2", version: 182899802, sender: "0x1b4e…91ad", type: "user_transaction", success: true, gas_used: 2010, timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString() },
];

export default function TransactionsPage() {
  const [address, setAddress] = useState("");
  const [hash, setHash] = useState("");
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [selected, setSelected] = useState<Awaited<ReturnType<typeof endpoints.analyzeTransaction>> | null>(null);
  const [loading, setLoading] = useState(false);
  const [offline, setOffline] = useState(false);
  const [error, setError] = useState("");
  const loadAddress = async (event?: React.FormEvent) => { event?.preventDefault(); const target = address.trim() || sampleAddress; setLoading(true); setError(""); try { setTransactions(await endpoints.transactions(target)); setOffline(false); } catch { setTransactions(sampleTx); setOffline(true); } finally { setLoading(false); } };
  const analyze = async (value: string) => { setHash(value); setLoading(true); setError(""); try { setSelected(await endpoints.analyzeTransaction(value)); setOffline(false); } catch (err) { setError(err instanceof Error ? err.message : "Transaction analysis failed."); } finally { setLoading(false); } };
  return <AppShell><div className="page-wrap">
    <div className="page-intro"><div><Eyebrow number="02">Watch / transaction intelligence</Eyebrow><h1>Make movement<br /><span style={{ color: "var(--orange)" }}>legible.</span></h1><p>Inspect Aptos activity, layer in policy checks and understand the risk behind a transaction hash.</p></div><StatusBadge tone="success"><Wifi size={12} /> monitor ready</StatusBadge></div>
    {offline && <OfflineNotice><WifiOff size={14} /> Live transaction data is unavailable. Showing a representative activity stream.</OfflineNotice>}
    <div className="two-col">
      <section className="panel"><div className="panel-heading"><div><h2>Address activity</h2><p>Load recent transactions from an Aptos address</p></div><Activity size={18} /></div><div className="panel-body"><form onSubmit={loadAddress} className="form-row"><input className="input" value={address} onChange={(event) => setAddress(event.target.value)} placeholder="0x… address" aria-label="Aptos address" /><button className="button" type="submit"><Search size={15} /> Load</button></form><p className="form-help">Leave blank to preview the monitoring interface with a sample address.</p></div>{loading ? <LoadingState label="Fetching transactions" /> : <div className="table-wrap"><table className="data-table"><thead><tr><th>Hash</th><th>Type</th><th>Result</th><th>Gas</th></tr></thead><tbody>{transactions.length ? transactions.map((tx) => <tr key={tx.hash}><td><button className="text-button hash" onClick={() => analyze(tx.hash)}>{shorten(tx.hash, 8)} <ArrowUpRight size={12} /></button></td><td className="dim">{tx.type.replaceAll("_", " ")}</td><td>{tx.success ? <StatusBadge tone="success">success</StatusBadge> : <StatusBadge tone="danger">reverted</StatusBadge>}</td><td className="mono dim">{tx.gas_used.toLocaleString()}</td></tr>) : <tr><td colSpan={4}><div className="empty-state"><p>Enter an address to load activity.</p></div></td></tr>}</tbody></table></div>}</section>
      <section className="panel"><div className="panel-heading"><div><h2>Analyze a hash</h2><p>Compliance + anomaly + risk score</p></div><span className="mono dim" style={{ fontSize: 10 }}>POST /analyze</span></div><div className="panel-body"><form onSubmit={(event) => { event.preventDefault(); if (hash.trim()) analyze(hash.trim()); }}><label className="form-label" htmlFor="tx-hash">Transaction hash</label><input className="input" id="tx-hash" value={hash} onChange={(event) => setHash(event.target.value)} placeholder="0x…" /><button className="button button-yellow" style={{ marginTop: 12 }} disabled={!hash.trim() || loading}>Run risk analysis <ArrowUpRight size={15} /></button></form>{error && <div style={{ marginTop: 16 }}><ErrorState message={error} /></div>}{selected && <div className="analysis-summary" style={{ marginTop: 22 }}><div className="summary-score"><strong>{selected.risk_score.score}</strong><span>/ 100 risk</span></div><RiskLabel level={selected.risk_score.level} /><p>{selected.compliance.passed ? "No active policy violations." : `${selected.compliance.violations.length} policy violation(s) need review.`}</p><ul className="bullet-list">{selected.risk_score.recommendations.map((item) => <li key={item}>{item}</li>)}</ul>{selected.compliance.violations.map((item) => <div className="violation" key={item.policy_name}><SeverityBadge severity={item.severity} /><span>{item.message}</span></div>)}</div>}</div></section>
    </div>
    <div className="panel section-gap"><div className="panel-heading"><div><h2>Monitoring coverage</h2><p>Real-time alerts arrive over the WebSocket channel when the backend is connected.</p></div><StatusBadge tone="info">WS /ws</StatusBadge></div><div className="coverage-grid"><div><span className="coverage-number">03</span><span>Addresses monitored</span></div><div><span className="coverage-number">27</span><span>Recent transactions</span></div><div><span className="coverage-number">02</span><span>Requires review</span></div><div><span className="coverage-number">99.9%</span><span>Ingestion uptime</span></div></div></div>
  </div></AppShell>;
}
