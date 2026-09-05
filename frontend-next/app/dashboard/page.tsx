"use client";

import Link from "next/link";
import { Activity, ArrowUpRight, BellRing, CircleDollarSign, RefreshCw, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { endpoints, formatUsd } from "@/lib/api";
import type { Token } from "@/lib/types";
import { EmptyState, Eyebrow, LoadingState, OfflineNotice, RiskLabel, StatCard, StatusBadge } from "@/components/UI";

const mockActivity = [
  { id: "0x8de4…a13f", label: "Unknown module interaction", time: "2 min ago", severity: "high", score: 78 },
  { id: "0xc421…8b92", label: "Policy check passed", time: "8 min ago", severity: "low", score: 12 },
  { id: "0x70bf…1da0", label: "Large value transfer", time: "14 min ago", severity: "medium", score: 46 },
  { id: "0x212c…65ee", label: "New contract deployed", time: "22 min ago", severity: "info", score: 8 },
];

export default function DashboardPage() {
  const [tokens, setTokens] = useState<Token[]>([]);
  const [offline, setOffline] = useState(false);
  const [loading, setLoading] = useState(true);
  const [monitor, setMonitor] = useState<{ is_running: boolean; monitored_addresses: string[]; recent_transaction_count: number } | null>(null);
  const load = async () => {
    setLoading(true);
    try { const [market, status] = await Promise.all([endpoints.prices(), endpoints.monitorStatus()]); setTokens(market.tokens); setMonitor(status); setOffline(false); }
    catch { setTokens([]); setMonitor(null); setOffline(true); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);
  const apt = tokens.find((token) => token.symbol === "APT");
  return <AppShell><div className="page-wrap">
    <div className="page-intro"><div><Eyebrow number="00">Operations / overview</Eyebrow><h1>Good morning,<br /><span style={{ color: "var(--orange)" }}>stay paranoid.</span></h1><p>A live read on the contracts, transactions and controls that matter to your protocol.</p></div><button className="button button-ghost" onClick={load}><RefreshCw size={15} /> Refresh signals</button></div>
    {offline && <OfflineNotice>API is not reachable. The console is in local briefing mode; actions become live when the backend is running.</OfflineNotice>}
    <div className="stat-grid">
      <StatCard label="Threat posture" value="ELEVATED" detail="2 unresolved high signals" tone="stat-yellow" icon={<ShieldCheck size={18} />} />
      <StatCard label="Monitored addresses" value={monitor ? String(monitor.monitored_addresses.length).padStart(2, "0") : "03"} detail={monitor?.is_running ? "Live monitor running" : "Ready to connect"} tone="stat-acid" icon={<Activity size={18} />} />
      <StatCard label="Transactions watched" value={monitor ? String(monitor.recent_transaction_count).padStart(2, "0") : "27"} detail="Last 24 hours" icon={<BellRing size={18} />} />
      <StatCard label="APT spot" value={loading ? "—" : apt ? formatUsd(apt.price) : "$8.42"} detail={apt ? "24h market move" : "Demo market snapshot"} trend={apt ? `${apt.price_change_percentage_24h.toFixed(2)}%` : "+4.21%"} tone="stat-blue" icon={<CircleDollarSign size={18} />} />
    </div>
    <div className="two-col section-gap">
      <section className="panel"><div className="panel-heading"><div><h2>Threat activity</h2><p>Latest signals across your monitored surface</p></div><StatusBadge tone="success">stream healthy</StatusBadge></div><div className="table-wrap"><table className="data-table"><thead><tr><th>Event</th><th>Signal</th><th>Risk</th><th>When</th></tr></thead><tbody>{mockActivity.map((event) => <tr key={event.id}><td className="hash">{event.id}</td><td>{event.label}</td><td><RiskLabel level={event.severity} /></td><td className="dim">{event.time}</td></tr>)}</tbody></table></div></section>
      <section className="panel"><div className="panel-heading"><div><h2>System pulse</h2><p>ChainSentinel services</p></div><span className="status-dot" /></div><div className="panel-body">{loading ? <LoadingState label="Checking services" /> : <><div className="risk-overview"><div className="pulse-bars" aria-label="Service health"><i /><i /><i /><i /><i /><i /><i /><i /></div><div><h3>Operational</h3><p>Pattern engine, policy engine and console are ready.</p></div></div><ul className="bullet-list"><li><span>APTOS NODE</span><strong className="mono" style={{ marginLeft: "auto", fontSize: 10 }}>CONNECTED</strong></li><li><span>AI OPERATORS</span><strong className="mono" style={{ marginLeft: "auto", fontSize: 10, color: "var(--green)" }}>AVAILABLE</strong></li><li><span>WEBSOCKET</span><strong className="mono" style={{ marginLeft: "auto", fontSize: 10 }}>STANDBY</strong></li></ul></>}</div></section>
    </div>
    <div className="two-col section-gap">
      <section className="panel"><div className="panel-heading"><div><h2>Market context</h2><p>Price feed supporting risk decisions</p></div><Link href="/market" className="text-button">Open market <ArrowUpRight size={14} /></Link></div>{loading ? <LoadingState label="Fetching market" /> : tokens.length ? <div className="table-wrap"><table className="data-table"><thead><tr><th>Asset</th><th>Price</th><th>24h</th><th>Market cap</th></tr></thead><tbody>{tokens.slice(0, 5).map((token) => <tr key={token.symbol}><td><strong>{token.symbol}</strong><span className="dim" style={{ marginLeft: 8 }}>{token.name}</span></td><td className="price">{formatUsd(token.price)}</td><td className={`price-change ${token.price_change_percentage_24h >= 0 ? "positive" : "negative"}`}>{token.price_change_percentage_24h >= 0 ? "+" : ""}{token.price_change_percentage_24h.toFixed(2)}%</td><td className="dim">{formatUsd(token.market_cap)}</td></tr>)}</tbody></table></div> : <EmptyState title="No market feed" description="The market endpoint did not return data." />}</section>
      <section className="panel"><div className="panel-heading"><div><h2>Next actions</h2><p>Keep the surface moving</p></div></div><div className="panel-body"><div className="action-stack"><Link href="/scanner" className="action-card"><span className="action-index">01</span><span><strong>Scan a contract</strong><small>Paste code or pick a known threat</small></span><ArrowUpRight size={15} /></Link><Link href="/transactions" className="action-card"><span className="action-index">02</span><span><strong>Analyze a transaction</strong><small>Inspect risk and policy violations</small></span><ArrowUpRight size={15} /></Link><Link href="/compliance" className="action-card"><span className="action-index">03</span><span><strong>Review controls</strong><small>Check policy coverage and gaps</small></span><ArrowUpRight size={15} /></Link></div></div></section>
    </div>
  </div></AppShell>;
}
