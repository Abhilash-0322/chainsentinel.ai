"use client";

import { useState, useEffect, useCallback } from "react";
import { Navbar } from "@/components/ui/Navbar";
import { GlassCard } from "@/components/ui/GlassCard";
import { Badge } from "@/components/ui/Badge";
import { API_BASE } from "@/lib/api";
import { formatNumber } from "@/lib/utils";
import { cn } from "@/lib/utils";
import {
  TrendingUp,
  TrendingDown,
  BarChart3,
  Star,
  RefreshCw,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface TokenPrice {
  symbol: string;
  name: string;
  price: number;
  price_change_24h: number;
  price_change_percentage_24h: number;
  market_cap: number;
  volume_24h: number;
  high_24h: number;
  low_24h: number;
  last_updated: string;
}

interface MarketData {
  tokens: TokenPrice[];
  global_market_cap: number;
  total_volume_24h: number;
  btc_dominance: number;
  last_updated: string;
}

interface OHLCData {
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
}

const TIMEFRAMES = ["1h", "4h", "1d", "1w", "1m"];

export default function TradingPage() {
  const [market, setMarket] = useState<MarketData | null>(null);
  const [selected, setSelected] = useState("APT");
  const [token, setToken] = useState<TokenPrice | null>(null);
  const [chart, setChart] = useState<OHLCData[]>([]);
  const [timeframe, setTimeframe] = useState("1d");
  const [loading, setLoading] = useState(true);
  const [watchlist] = useState(["APT", "BTC", "ETH", "SOL", "SUI"]);

  const fetchMarket = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/api/prices/tokens`);
      if (res.ok) {
        const data: MarketData = await res.json();
        setMarket(data);
        const t = data.tokens.find((tk) => tk.symbol === selected);
        if (t) setToken(t);
      }
    } catch {
      /* ignore */
    }
  }, [selected]);

  const fetchChart = useCallback(async () => {
    try {
      const res = await fetch(
        `${API_BASE}/api/prices/chart/${selected}?timeframe=${timeframe}`
      );
      if (res.ok) {
        const data = await res.json();
        setChart(data.data || []);
      }
    } catch {
      /* ignore */
    }
  }, [selected, timeframe]);

  useEffect(() => {
    setLoading(true);
    Promise.all([fetchMarket(), fetchChart()]).finally(() => setLoading(false));
    const interval = setInterval(fetchMarket, 30000);
    return () => clearInterval(interval);
  }, [fetchMarket, fetchChart]);

  const chartData = chart.map((d) => ({
    time: new Date(d.timestamp).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: timeframe === "1h" || timeframe === "4h" ? "numeric" : undefined,
    }),
    price: d.close,
  }));

  const isUp = (token?.price_change_percentage_24h ?? 0) >= 0;

  return (
    <div className="page-wrapper">
      <Navbar />
      <div className="page-content">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <Badge variant="info" className="mb-3">
              <TrendingUp size={12} className="mr-1 inline" /> Market Intelligence
            </Badge>
            <h1 className="font-display text-3xl md:text-4xl font-bold mb-1">
              Trading Dashboard
            </h1>
            <p className="text-slate-400 text-sm">
              Live token prices and charts powered by CoinGecko
            </p>
          </div>
          <button
            onClick={() => {
              fetchMarket();
              fetchChart();
            }}
            className="flex items-center gap-2 px-4 py-2 rounded-xl glass text-sm text-slate-400 hover:text-white transition-colors"
          >
            <RefreshCw size={14} /> Refresh
          </button>
        </div>

        {/* Market overview */}
        {market && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            {[
              { label: "Global Market Cap", value: formatNumber(market.global_market_cap) },
              { label: "24h Volume", value: formatNumber(market.total_volume_24h) },
              { label: "BTC Dominance", value: `${market.btc_dominance?.toFixed(1)}%` },
              { label: "Tokens Tracked", value: String(market.tokens.length) },
            ].map((m) => (
              <GlassCard key={m.label} className="p-4 text-center">
                <p className="text-lg font-bold font-display gradient-text">{m.value}</p>
                <p className="text-xs text-slate-500">{m.label}</p>
              </GlassCard>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Watchlist */}
          <GlassCard className="p-4 lg:col-span-1">
            <h3 className="font-display font-semibold mb-4 flex items-center gap-2 text-sm">
              <Star size={16} className="text-amber-400" />
              Watchlist
            </h3>
            <div className="space-y-1">
              {(market?.tokens || [])
                .filter((t) => watchlist.includes(t.symbol))
                .map((t) => (
                  <button
                    key={t.symbol}
                    onClick={() => setSelected(t.symbol)}
                    className={cn(
                      "w-full flex items-center justify-between p-3 rounded-xl text-sm transition-all",
                      selected === t.symbol
                        ? "glass-strong border-violet-500/30"
                        : "hover:bg-white/5"
                    )}
                  >
                    <div className="text-left">
                      <p className="font-medium">{t.symbol}</p>
                      <p className="text-xs text-slate-500">{t.name}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-mono text-xs">${t.price.toFixed(2)}</p>
                      <p
                        className={cn(
                          "text-xs flex items-center gap-0.5 justify-end",
                          t.price_change_percentage_24h >= 0
                            ? "text-emerald-400"
                            : "text-red-400"
                        )}
                      >
                        {t.price_change_percentage_24h >= 0 ? (
                          <TrendingUp size={10} />
                        ) : (
                          <TrendingDown size={10} />
                        )}
                        {Math.abs(t.price_change_percentage_24h).toFixed(2)}%
                      </p>
                    </div>
                  </button>
                ))}
            </div>
          </GlassCard>

          {/* Chart */}
          <GlassCard className="p-6 lg:col-span-3">
            {token && (
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                <div>
                  <h2 className="font-display text-2xl font-bold">
                    {token.name}{" "}
                    <span className="text-slate-500 text-lg">({token.symbol})</span>
                  </h2>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-3xl font-bold font-mono">
                      ${token.price.toFixed(token.price < 1 ? 4 : 2)}
                    </span>
                    <Badge variant={isUp ? "success" : "danger"}>
                      {isUp ? "+" : ""}
                      {token.price_change_percentage_24h.toFixed(2)}%
                    </Badge>
                  </div>
                </div>
                <div className="flex gap-2">
                  {TIMEFRAMES.map((tf) => (
                    <button
                      key={tf}
                      onClick={() => setTimeframe(tf)}
                      className={cn(
                        "px-3 py-1.5 rounded-lg text-xs font-medium transition-all",
                        timeframe === tf
                          ? "bg-violet-600/30 text-violet-300 border border-violet-500/40"
                          : "text-slate-500 hover:text-white glass"
                      )}
                    >
                      {tf}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="h-72">
              {loading ? (
                <div className="flex items-center justify-center h-full text-slate-500 text-sm">
                  Loading chart...
                </div>
              ) : chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="priceGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.3} />
                        <stop offset="100%" stopColor="#22d3ee" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="time" tick={{ fill: "#64748b", fontSize: 10 }} />
                    <YAxis
                      tick={{ fill: "#64748b", fontSize: 10 }}
                      domain={["auto", "auto"]}
                      tickFormatter={(v) => `$${v}`}
                    />
                    <Tooltip
                      contentStyle={{
                        background: "rgba(10,10,24,0.9)",
                        border: "1px solid rgba(255,255,255,0.1)",
                        borderRadius: "12px",
                      }}
                      formatter={(v) => [`$${Number(v).toFixed(4)}`, "Price"]}
                    />
                    <Area
                      type="monotone"
                      dataKey="price"
                      stroke="#8b5cf6"
                      strokeWidth={2}
                      fill="url(#priceGradient)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-full text-slate-500 text-sm">
                  <BarChart3 size={32} className="mr-2 opacity-30" />
                  No chart data available
                </div>
              )}
            </div>

            {token && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
                {[
                  { label: "24h High", value: `$${token.high_24h.toFixed(2)}` },
                  { label: "24h Low", value: `$${token.low_24h.toFixed(2)}` },
                  { label: "Market Cap", value: formatNumber(token.market_cap) },
                  { label: "Volume 24h", value: formatNumber(token.volume_24h) },
                ].map((s) => (
                  <div key={s.label} className="p-3 rounded-xl glass text-center">
                    <p className="text-sm font-medium">{s.value}</p>
                    <p className="text-xs text-slate-500">{s.label}</p>
                  </div>
                ))}
              </div>
            )}
          </GlassCard>
        </div>

        {/* All tokens table */}
        <GlassCard className="p-6 mt-6">
          <h3 className="font-display font-semibold mb-4">All Tokens</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-slate-500 text-xs border-b border-white/5">
                  <th className="text-left py-3 px-2">Token</th>
                  <th className="text-right py-3 px-2">Price</th>
                  <th className="text-right py-3 px-2">24h Change</th>
                  <th className="text-right py-3 px-2 hidden md:table-cell">Market Cap</th>
                  <th className="text-right py-3 px-2 hidden md:table-cell">Volume</th>
                </tr>
              </thead>
              <tbody>
                {(market?.tokens || []).map((t) => (
                  <tr
                    key={t.symbol}
                    onClick={() => setSelected(t.symbol)}
                    className="border-b border-white/5 hover:bg-white/5 cursor-pointer transition-colors"
                  >
                    <td className="py-3 px-2">
                      <span className="font-medium">{t.symbol}</span>
                      <span className="text-slate-500 ml-2 text-xs">{t.name}</span>
                    </td>
                    <td className="text-right py-3 px-2 font-mono">
                      ${t.price.toFixed(t.price < 1 ? 4 : 2)}
                    </td>
                    <td
                      className={cn(
                        "text-right py-3 px-2",
                        t.price_change_percentage_24h >= 0
                          ? "text-emerald-400"
                          : "text-red-400"
                      )}
                    >
                      {t.price_change_percentage_24h >= 0 ? "+" : ""}
                      {t.price_change_percentage_24h.toFixed(2)}%
                    </td>
                    <td className="text-right py-3 px-2 hidden md:table-cell text-slate-400">
                      {formatNumber(t.market_cap)}
                    </td>
                    <td className="text-right py-3 px-2 hidden md:table-cell text-slate-400">
                      {formatNumber(t.volume_24h)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
