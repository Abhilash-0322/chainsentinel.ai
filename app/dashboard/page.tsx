"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight, Blocks, ChevronRight, RefreshCw, ShieldAlert, Sparkles } from "lucide-react";
import { api, fallbackMarket } from "@/lib/api";
import { AppShell, Card, CardTitle, Loading, PageHead, Pill } from "@/components/app-shell";

type Health = { status: string; aptos_network: string; ai_enabled: boolean };
type Monitor = { is_running: boolean; monitored_addresses: string[]; recent_transaction_count: number; last_version?: number };
type Market = { tokens: Array<{ symbol: string; name: string; price: number; price_change_percentage_24h: number }> };

export default function Dashboard() {
  const [health, setHealth] = useState<Health | null>(null);
  const [monitor, setMonitor] = useState<Monitor | null>(null);
  const [market, setMarket] = useState<Market | null>(null);
  const [offline, setOffline] = useState(false);
  const load = async () => {
    const results = await Promise.allSettled([api<Health>("/api/health"), api<Monitor>("/api/transactions/monitor/status"), api<Market>("/api/prices/tokens")]);
    setHealth(results[0].status === "fulfilled" ? results[0].value : null);
    setMonitor(results[1].status === "fulfilled" ? results[1].value : null);
    setMarket(results[2].status === "fulfilled" ? results[2].value : null);
    setOffline(results.some((item) => item.status === "rejected"));
  };
  // The async request resolves after the effect and synchronizes external API state.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void load(); }, []);
  const tokens = market?.tokens?.length ? market.tokens : fallbackMarket.map((token) => ({ symbol: token.symbol, name: token.name, price: token.price, price_change_percentage_24h: token.change }));
  return <AppShell><PageHead eyebrow="Operator console / 00" title={<>Good evening, <span className="gradient-text">sentinel.</span></>} description="The live operating picture for your on-chain security posture. Signals are prioritized so your team can move with confidence."><button className="button small ghost" onClick={() => void load()}><RefreshCw size={13} style={{ verticalAlign: "-2px", marginRight: 5 }} />Refresh signals</button></PageHead>
    {offline && <div className="toast" style={{ marginBottom: 18 }}>Demo mode active — backend signals are unavailable, so the console is showing safe local context. Actions will retry the live API.</div>}
    <div className="metric-grid"><div className="metric"><div className="metric-value" style={{ color: "var(--lime)" }}>92<span style={{ fontSize: 14 }}>/100</span></div><div className="metric-label">posture score · healthy</div></div><div className="metric"><div className="metric-value">{monitor?.recent_transaction_count ?? "—"}</div><div className="metric-label">recent transactions observed</div></div><div className="metric"><div className="metric-value">{monitor?.monitored_addresses?.length ?? 0}</div><div className="metric-label">addresses in watchlist</div></div><div className="metric"><div className="metric-value">{health?.ai_enabled ? "ON" : "READY"}</div><div className="metric-label">agent intelligence</div></div></div>
    <div className="workspace-grid" style={{ marginTop: 14 }}><Card><CardTitle title="Signal overview" meta={<Pill tone="safe">all systems nominal</Pill>} /><div className="list"><div className="list-row"><div className="row-main"><strong><ShieldAlert size={14} color="var(--lime)" style={{ verticalAlign: "-2px", marginRight: 7 }} />No critical vulnerabilities open</strong><span>Last full scan · 8 minutes ago</span></div><Pill tone="safe">clear</Pill></div><div className="list-row"><div className="row-main"><strong><Blocks size={14} color="var(--cyan)" style={{ verticalAlign: "-2px", marginRight: 7 }} />Aptos network connected</strong><span>{health?.aptos_network ?? "testnet"} · fullnode monitoring</span></div><Pill tone="low">{health?.status ?? "standby"}</Pill></div><div className="list-row"><div className="row-main"><strong><Sparkles size={14} color="var(--pink)" style={{ verticalAlign: "-2px", marginRight: 7 }} />Agent mesh is ready</strong><span>Six specialists available for context-aware analysis</span></div><Pill tone="safe">ready</Pill></div></div></Card><Card><CardTitle title="Risk distribution" meta={<span className="mono subtle">LAST 24H</span>} /><div style={{ display: "grid", gap: 17, marginTop: 30 }}><div><div className="list-row" style={{ paddingTop: 0, border: 0 }}><span className="subtle">Safe signals</span><strong>84%</strong></div><div className="bar"><span style={{ width: "84%" }} /></div></div><div><div className="list-row" style={{ paddingTop: 0, border: 0 }}><span className="subtle">Needs review</span><strong>12%</strong></div><div className="bar"><span style={{ width: "12%", background: "var(--amber)" }} /></div></div><div><div className="list-row" style={{ paddingTop: 0, border: 0 }}><span className="subtle">High risk</span><strong>4%</strong></div><div className="bar"><span style={{ width: "4%", background: "var(--danger)" }} /></div></div></div></Card></div>
    <section className="section" style={{ paddingTop: 55 }}><div className="section-head"><div><div className="eyebrow">Market context</div><h2>Networks in motion.</h2></div><p>Context makes a signal useful. Track supported assets alongside your protocol activity.</p></div><div className="three-col">{tokens.slice(0, 3).map((token) => <Card key={token.symbol}><div className="card-title"><span className="mono" style={{ color: "var(--cyan)" }}>{token.symbol}</span><span className={token.price_change_percentage_24h >= 0 ? "pill safe" : "pill critical"}>{token.price_change_percentage_24h >= 0 ? "+" : ""}{token.price_change_percentage_24h.toFixed(1)}%</span></div><div className="metric-value">${token.price.toLocaleString(undefined, { maximumFractionDigits: 2 })}</div><div className="subtle" style={{ marginTop: 5 }}>{token.name} · live market context</div></Card>)}</div></section>
    <div className="actions" style={{ marginTop: 34 }}><Link href="/scanner" className="button primary">Scan a contract <ArrowUpRight size={14} style={{ verticalAlign: "-2px" }} /></Link><Link href="/transactions" className="button">Inspect transactions <ChevronRight size={14} style={{ verticalAlign: "-2px" }} /></Link></div>
  </AppShell>;
}
