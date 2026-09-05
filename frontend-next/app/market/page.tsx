"use client";

import { BarChart3, RefreshCw, TrendingDown, TrendingUp } from "lucide-react";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { endpoints, formatUsd } from "@/lib/api";
import type { Token } from "@/lib/types";
import { EmptyState, Eyebrow, LoadingState, OfflineNotice, StatusBadge, StatCard } from "@/components/UI";

const localTokens: Token[] = [
  { symbol: "APT", name: "Aptos", price: 8.42, price_change_24h: .35, price_change_percentage_24h: 4.21, market_cap: 4_120_000_000, volume_24h: 180_000_000, high_24h: 8.66, low_24h: 7.91, last_updated: new Date().toISOString() },
  { symbol: "ETH", name: "Ethereum", price: 3520, price_change_24h: -24, price_change_percentage_24h: -.68, market_cap: 423_000_000_000, volume_24h: 12_000_000_000, high_24h: 3610, low_24h: 3450, last_updated: new Date().toISOString() },
  { symbol: "SOL", name: "Solana", price: 182, price_change_24h: 3.4, price_change_percentage_24h: 1.89, market_cap: 84_000_000_000, volume_24h: 2_400_000_000, high_24h: 187, low_24h: 176, last_updated: new Date().toISOString() },
  { symbol: "BTC", name: "Bitcoin", price: 103450, price_change_24h: 890, price_change_percentage_24h: .87, market_cap: 2_000_000_000_000, volume_24h: 38_000_000_000, high_24h: 104200, low_24h: 101800, last_updated: new Date().toISOString() },
];

export default function MarketPage() {
  const [tokens, setTokens] = useState<Token[]>(localTokens);
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState(false);
  const [lastUpdated, setLastUpdated] = useState("");
  const load = async () => { setLoading(true); try { const data = await endpoints.prices(); setTokens(data.tokens); setLastUpdated(data.last_updated); setOffline(false); } catch { setOffline(true); setLastUpdated(new Date().toISOString()); } finally { setLoading(false); } };
  useEffect(() => { load(); }, []);
  const total = tokens.reduce((sum, item) => sum + item.market_cap, 0);
  return <AppShell><div className="page-wrap">
    <div className="page-intro"><div><Eyebrow number="06">Observe / market pulse</Eyebrow><h1>The context<br /><span style={{ color: "var(--orange)" }}>around risk.</span></h1><p>Market context is not a security signal by itself. It is the backdrop your operators need when liquidity, value and behavior move together.</p></div><button className="button button-ghost" onClick={load}><RefreshCw size={15} /> Refresh feed</button></div>
    {offline && <OfflineNotice>CoinGecko is unavailable. The market table is using a local snapshot.</OfflineNotice>}
    <div className="stat-grid"><StatCard label="Tracked assets" value={String(tokens.length).padStart(2, "0")} detail="Across supported chains" tone="stat-acid" icon={<BarChart3 size={18} />} /><StatCard label="Tracked market cap" value={formatUsd(total)} detail="Supported asset universe" tone="stat-blue" /><StatCard label="Top mover" value={tokens.length ? `${tokens.reduce((a, b) => a.price_change_percentage_24h > b.price_change_percentage_24h ? a : b).symbol}` : "—"} detail={tokens.length ? `+${tokens.reduce((a, b) => a.price_change_percentage_24h > b.price_change_percentage_24h ? a : b).price_change_percentage_24h.toFixed(2)}% today` : "—"} tone="stat-yellow" icon={<TrendingUp size={18} />} /><StatCard label="Feed status" value={loading ? "SYNC" : "LIVE"} detail={lastUpdated ? new Date(lastUpdated).toLocaleTimeString() : "Waiting"} icon={<span className="status-dot" />} /></div>
    <section className="panel section-gap"><div className="panel-heading"><div><h2>Supported assets</h2><p>Prices and 24h market data via the backend CoinGecko adapter</p></div><StatusBadge tone={offline ? "warning" : "success"}>{offline ? "snapshot" : "live feed"}</StatusBadge></div>{loading ? <LoadingState label="Fetching market data" /> : tokens.length ? <div className="table-wrap"><table className="data-table"><thead><tr><th>Asset</th><th>Price</th><th>24h change</th><th>24h range</th><th>Market cap</th><th>Volume</th></tr></thead><tbody>{tokens.map((token) => <tr key={token.symbol}><td><div className="market-token"><span className="coin-mark">{token.symbol.slice(0, 1)}</span><span><strong>{token.name}</strong><small>{token.symbol}</small></span></div></td><td className="price">{formatUsd(token.price)}</td><td className={`price-change ${token.price_change_percentage_24h >= 0 ? "positive" : "negative"}`}>{token.price_change_percentage_24h >= 0 ? <TrendingUp size={13} /> : <TrendingDown size={13} />} {token.price_change_percentage_24h.toFixed(2)}%</td><td className="dim mono">{formatUsd(token.low_24h)} — {formatUsd(token.high_24h)}</td><td className="dim">{formatUsd(token.market_cap)}</td><td className="dim">{formatUsd(token.volume_24h)}</td></tr>)}</tbody></table></div> : <EmptyState title="No assets in feed" description="The price service returned no supported assets." />}</section>
    <section className="market-note section-gap"><div className="eyebrow">Read this carefully</div><p>Market data gives your security operators context. It does not replace source analysis, policy checks or transaction-level review.</p></section>
  </div></AppShell>;
}
