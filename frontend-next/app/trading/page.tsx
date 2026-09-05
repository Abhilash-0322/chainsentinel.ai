"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  LineChart,
  RefreshCw,
  Star,
  TrendingUp,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { PageShell } from "@/components/PageShell";
import { EmptyState, LoadingPulse, Panel, StatCard } from "@/components/Panel";
import { getChartData, getMarketData, type TokenPrice } from "@/lib/api";
import { formatCurrency, cn } from "@/lib/utils";

const TIMEFRAMES = ["1h", "4h", "1d", "1w", "1m"] as const;

export default function TradingPage() {
  const [market, setMarket] = useState<Awaited<ReturnType<typeof getMarketData>> | null>(null);
  const [selected, setSelected] = useState("APT");
  const [timeframe, setTimeframe] = useState<(typeof TIMEFRAMES)[number]>("1d");
  const [chart, setChart] = useState<Array<{ timestamp: number; close: number }>>([]);
  const [loading, setLoading] = useState(true);
  const [chartLoading, setChartLoading] = useState(false);
  const [watchlist, setWatchlist] = useState(["APT", "BTC", "ETH", "SOL"]);
  const [orderSide, setOrderSide] = useState<"buy" | "sell">("buy");

  const loadMarket = useCallback(async () => {
    try {
      const data = await getMarketData();
      setMarket(data);
    } catch {
      setMarket(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadChart = useCallback(async () => {
    setChartLoading(true);
    try {
      const data = await getChartData(selected, timeframe);
      setChart(
        (data.data || []).map((d: { timestamp: number; close: number }) => ({
          timestamp: d.timestamp,
          close: d.close,
        }))
      );
    } catch {
      setChart([]);
    } finally {
      setChartLoading(false);
    }
  }, [selected, timeframe]);

  useEffect(() => {
    loadMarket();
    const interval = setInterval(loadMarket, 30000);
    return () => clearInterval(interval);
  }, [loadMarket]);

  useEffect(() => {
    loadChart();
  }, [loadChart]);

  const selectedToken = useMemo(
    () => market?.tokens.find((t) => t.symbol === selected) || null,
    [market, selected]
  );

  const chartData = chart.map((point) => ({
    time: new Date(point.timestamp).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    }),
    price: point.close,
  }));

  return (
    <PageShell
      eyebrow="Markets Terminal"
      title="Orbital Exchange"
      subtitle="Real-time token telemetry from the ChainSentinel price feed. Monitor macro signals while you secure on-chain operations."
      actions={
        <button
          type="button"
          onClick={() => {
            setLoading(true);
            loadMarket();
          }}
          className="inline-flex items-center gap-2 rounded-full border border-[var(--obs-border)] px-4 py-2 text-sm text-[var(--obs-muted)] hover:text-white"
        >
          <RefreshCw className="h-4 w-4" />
          Refresh
        </button>
      }
    >
      {loading && !market ? (
        <LoadingPulse label="Synchronizing market constellations…" />
      ) : (
        <>
          {market && (
            <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                label="Global Market Cap"
                value={formatCurrency(market.global_market_cap, true)}
                tone="gold"
              />
              <StatCard
                label="24h Volume"
                value={formatCurrency(market.total_volume_24h, true)}
                tone="cyan"
              />
              <StatCard
                label="BTC Dominance"
                value={`${market.btc_dominance.toFixed(1)}%`}
                hint="Macro weight"
              />
              <StatCard
                label="Tracked Tokens"
                value={market.tokens.length}
                hint="Live feed"
              />
            </div>
          )}

          <div className="grid gap-6 xl:grid-cols-[280px_1fr_300px]">
            <Panel title="Token Belt">
              {!market?.tokens.length ? (
                <EmptyState
                  icon={<TrendingUp className="h-6 w-6" />}
                  title="No market data"
                  description="Unable to reach the price API. Check backend connectivity."
                />
              ) : (
                <div className="max-h-[620px] space-y-2 overflow-y-auto pr-1">
                  {market.tokens.map((token: TokenPrice) => (
                    <button
                      key={token.symbol}
                      type="button"
                      onClick={() => setSelected(token.symbol)}
                      className={cn(
                        "flex w-full items-center justify-between rounded-xl border px-3 py-3 text-left transition",
                        selected === token.symbol
                          ? "border-[var(--obs-cyan)]/40 bg-[var(--obs-cyan)]/10"
                          : "border-[var(--obs-border)] hover:border-[var(--obs-gold)]/30"
                      )}
                    >
                      <div>
                        <p className="font-medium text-white">{token.symbol}</p>
                        <p className="text-xs text-[var(--obs-muted)]">{token.name}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-white">{formatCurrency(token.price)}</p>
                        <p
                          className={cn(
                            "inline-flex items-center gap-1 text-xs",
                            token.price_change_percentage_24h >= 0
                              ? "text-[var(--obs-success)]"
                              : "text-[var(--obs-danger)]"
                          )}
                        >
                          {token.price_change_percentage_24h >= 0 ? (
                            <ArrowUpRight className="h-3 w-3" />
                          ) : (
                            <ArrowDownRight className="h-3 w-3" />
                          )}
                          {Math.abs(token.price_change_percentage_24h).toFixed(2)}%
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </Panel>

            <div className="space-y-6">
              <Panel
                title={selectedToken ? `${selectedToken.symbol} / USD` : "Price Chart"}
                action={
                  <div className="flex flex-wrap gap-1">
                    {TIMEFRAMES.map((tf) => (
                      <button
                        key={tf}
                        type="button"
                        onClick={() => setTimeframe(tf)}
                        className={cn(
                          "rounded-lg px-2.5 py-1 text-xs uppercase tracking-wider",
                          timeframe === tf
                            ? "bg-[var(--obs-gold)]/20 text-[var(--obs-gold-soft)]"
                            : "text-[var(--obs-muted)]"
                        )}
                      >
                        {tf}
                      </button>
                    ))}
                  </div>
                }
              >
                {selectedToken && (
                  <div className="mb-4 flex flex-wrap items-end gap-4">
                    <p className="font-[family-name:var(--font-cinzel)] text-4xl text-white">
                      {formatCurrency(selectedToken.price)}
                    </p>
                    <p
                      className={cn(
                        "text-sm",
                        selectedToken.price_change_percentage_24h >= 0
                          ? "text-[var(--obs-success)]"
                          : "text-[var(--obs-danger)]"
                      )}
                    >
                      {selectedToken.price_change_percentage_24h >= 0 ? "+" : ""}
                      {selectedToken.price_change_percentage_24h.toFixed(2)}% (24h)
                    </p>
                  </div>
                )}

                <div className="h-72">
                  {chartLoading ? (
                    <LoadingPulse label="Plotting price trajectory…" />
                  ) : chartData.length === 0 ? (
                    <EmptyState
                      icon={<LineChart className="h-6 w-6" />}
                      title="No chart data"
                      description="Select a token with available OHLC history."
                    />
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={chartData}>
                        <defs>
                          <linearGradient id="priceGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#22d3ee" stopOpacity={0.35} />
                            <stop offset="100%" stopColor="#22d3ee" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid stroke="rgba(148,163,184,0.08)" vertical={false} />
                        <XAxis dataKey="time" tick={{ fill: "#94a3b8", fontSize: 10 }} />
                        <YAxis
                          tick={{ fill: "#94a3b8", fontSize: 10 }}
                          domain={["auto", "auto"]}
                          tickFormatter={(v) => `$${Number(v).toFixed(2)}`}
                        />
                        <Tooltip
                          contentStyle={{
                            background: "#0f172a",
                            border: "1px solid rgba(148,163,184,0.2)",
                            borderRadius: 12,
                          }}
                        />
                        <Area
                          type="monotone"
                          dataKey="price"
                          stroke="#22d3ee"
                          fill="url(#priceGradient)"
                          strokeWidth={2}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </Panel>

              <Panel title="Watchlist">
                <div className="flex flex-wrap gap-2">
                  {watchlist.map((symbol) => (
                    <button
                      key={symbol}
                      type="button"
                      onClick={() => setSelected(symbol)}
                      className="inline-flex items-center gap-2 rounded-full border border-[var(--obs-border)] px-3 py-1.5 text-sm text-white"
                    >
                      <Star className="h-3.5 w-3.5 text-[var(--obs-gold)]" />
                      {symbol}
                    </button>
                  ))}
                </div>
              </Panel>
            </div>

            <Panel title="Order Terminal">
              <p className="mb-4 text-xs text-[var(--obs-muted)]">
                Simulated interface — connect execution workflows for live trading.
              </p>
              <div className="mb-4 grid grid-cols-2 gap-2">
                {(["buy", "sell"] as const).map((side) => (
                  <button
                    key={side}
                    type="button"
                    onClick={() => setOrderSide(side)}
                    className={cn(
                      "rounded-xl py-2.5 text-sm font-semibold capitalize",
                      orderSide === side
                        ? side === "buy"
                          ? "bg-[var(--obs-success)]/20 text-[var(--obs-success)]"
                          : "bg-[var(--obs-danger)]/20 text-[var(--obs-danger)]"
                        : "border border-[var(--obs-border)] text-[var(--obs-muted)]"
                    )}
                  >
                    {side}
                  </button>
                ))}
              </div>
              <div className="space-y-3">
                <input
                  readOnly
                  value={selectedToken ? selectedToken.price.toFixed(4) : ""}
                  placeholder="Price"
                  className="w-full rounded-xl border border-[var(--obs-border)] bg-[#020617]/70 px-4 py-3 text-sm outline-none"
                />
                <input
                  placeholder="Amount"
                  className="w-full rounded-xl border border-[var(--obs-border)] bg-[#020617]/70 px-4 py-3 text-sm outline-none"
                />
                <button
                  type="button"
                  className={cn(
                    "w-full rounded-xl py-3 text-sm font-semibold",
                    orderSide === "buy"
                      ? "bg-[var(--obs-success)] text-[#041018]"
                      : "bg-[var(--obs-danger)] text-white"
                  )}
                >
                  Preview {orderSide} order
                </button>
              </div>

              {selectedToken && (
                <div className="mt-6 space-y-2 border-t border-[var(--obs-border)] pt-4 text-sm text-[var(--obs-muted)]">
                  <div className="flex justify-between">
                    <span>24h High</span>
                    <span className="text-white">{formatCurrency(selectedToken.high_24h)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>24h Low</span>
                    <span className="text-white">{formatCurrency(selectedToken.low_24h)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Volume</span>
                    <span className="text-white">
                      {formatCurrency(selectedToken.volume_24h, true)}
                    </span>
                  </div>
                </div>
              )}
            </Panel>
          </div>
        </>
      )}
    </PageShell>
  );
}
