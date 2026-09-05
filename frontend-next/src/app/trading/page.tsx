"use client";

import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowDownRight, ArrowUpRight, Loader2, TrendingUp } from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";
import { EditorialHeading } from "@/components/editorial/EditorialHeading";
import { StatBlock } from "@/components/editorial/StatBlock";
import { getChartData, getTokenPrices } from "@/lib/api";
import type { ChartPoint, TokenPrice } from "@/lib/types";
import { cn, formatCurrency, formatPercent } from "@/lib/utils";

const TIMEFRAMES = ["1d", "7d", "30d", "90d"] as const;

export default function TradingPage() {
  const [tokens, setTokens] = useState<TokenPrice[]>([]);
  const [marketCap, setMarketCap] = useState(0);
  const [volume, setVolume] = useState(0);
  const [btcDom, setBtcDom] = useState(0);
  const [selected, setSelected] = useState("APT");
  const [timeframe, setTimeframe] = useState<string>("7d");
  const [chart, setChart] = useState<ChartPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [chartLoading, setChartLoading] = useState(false);

  const loadPrices = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getTokenPrices();
      setTokens(data.tokens);
      setMarketCap(data.global_market_cap);
      setVolume(data.total_volume_24h);
      setBtcDom(data.btc_dominance);
    } catch {
      /* keep stale */
    } finally {
      setLoading(false);
    }
  }, []);

  const loadChart = useCallback(async () => {
    setChartLoading(true);
    try {
      const data = await getChartData(selected, timeframe);
      setChart(data.data || []);
    } catch {
      setChart([]);
    } finally {
      setChartLoading(false);
    }
  }, [selected, timeframe]);

  useEffect(() => {
    loadPrices();
    const interval = setInterval(loadPrices, 60000);
    return () => clearInterval(interval);
  }, [loadPrices]);

  useEffect(() => {
    loadChart();
  }, [loadChart]);

  const selectedToken = tokens.find((t) => t.symbol === selected);
  const chartMax = chart.length
    ? Math.max(...chart.map((p) => p.high))
    : 0;
  const chartMin = chart.length
    ? Math.min(...chart.map((p) => p.low))
    : 0;
  const range = chartMax - chartMin || 1;

  return (
    <PageShell>
      <section className="border-b border-border py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <EditorialHeading
            chapter="Chapter V — Trading"
            title="Market context, refined."
            subtitle="Live cryptocurrency prices and OHLC chart data — contextualized for teams who need market awareness alongside on-chain risk."
          />
          <div className="mt-12 grid gap-8 sm:grid-cols-3">
            <StatBlock
              label="Global Market Cap"
              value={loading ? "…" : formatCurrency(marketCap)}
            />
            <StatBlock
              label="24h Volume"
              value={loading ? "…" : formatCurrency(volume)}
            />
            <StatBlock
              label="BTC Dominance"
              value={loading ? "…" : `${btcDom.toFixed(1)}%`}
            />
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="editorial-grid gap-12">
            {/* Token list */}
            <div className="col-span-12 lg:col-span-4">
              <div className="flex items-center gap-2 mb-6">
                <TrendingUp size={18} className="text-stone" />
                <h2 className="font-serif text-2xl text-ink">Markets</h2>
              </div>
              {loading ? (
                <div className="flex items-center gap-2 text-stone">
                  <Loader2 size={16} className="animate-spin" />
                  Loading prices…
                </div>
              ) : (
                <div className="space-y-1 max-h-[32rem] overflow-y-auto">
                  {tokens.map((token) => {
                    const positive = token.price_change_percentage_24h >= 0;
                    return (
                      <motion.button
                        key={token.symbol}
                        type="button"
                        whileHover={{ x: 2 }}
                        onClick={() => setSelected(token.symbol)}
                        className={cn(
                          "flex w-full items-center justify-between border p-4 text-left transition",
                          selected === token.symbol
                            ? "border-ink bg-cream-dark"
                            : "border-transparent hover:border-border"
                        )}
                      >
                        <div>
                          <p className="text-sm font-medium text-ink">
                            {token.symbol}
                          </p>
                          <p className="text-xs text-stone">{token.name}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-mono text-sm">
                            {formatCurrency(token.price)}
                          </p>
                          <p
                            className={cn(
                              "flex items-center justify-end gap-0.5 text-xs",
                              positive ? "text-success" : "text-danger"
                            )}
                          >
                            {positive ? (
                              <ArrowUpRight size={12} />
                            ) : (
                              <ArrowDownRight size={12} />
                            )}
                            {formatPercent(token.price_change_percentage_24h)}
                          </p>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Chart */}
            <div className="col-span-12 lg:col-span-8">
              <div className="border border-border p-6 lg:p-8">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.2em] text-stone">
                      {selected}
                    </p>
                    <p className="mt-1 font-serif text-4xl text-ink">
                      {selectedToken
                        ? formatCurrency(selectedToken.price)
                        : "—"}
                    </p>
                    {selectedToken && (
                      <p
                        className={cn(
                          "mt-1 text-sm",
                          selectedToken.price_change_percentage_24h >= 0
                            ? "text-success"
                            : "text-danger"
                        )}
                      >
                        {formatPercent(
                          selectedToken.price_change_percentage_24h
                        )}{" "}
                        24h
                      </p>
                    )}
                  </div>
                  <div className="flex gap-1">
                    {TIMEFRAMES.map((tf) => (
                      <button
                        key={tf}
                        type="button"
                        onClick={() => setTimeframe(tf)}
                        className={cn(
                          "px-3 py-1.5 text-[10px] uppercase tracking-wider transition",
                          timeframe === tf
                            ? "bg-ink text-cream"
                            : "border border-border text-stone hover:text-ink"
                        )}
                      >
                        {tf}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="relative mt-8 h-64 border-t border-border pt-4">
                  {chartLoading ? (
                    <div className="flex h-full items-center justify-center text-stone">
                      <Loader2 size={20} className="animate-spin" />
                    </div>
                  ) : chart.length === 0 ? (
                    <p className="flex h-full items-center justify-center text-sm text-stone">
                      No chart data available
                    </p>
                  ) : (
                    <svg
                      viewBox={`0 0 ${chart.length} 100`}
                      preserveAspectRatio="none"
                      className="h-full w-full"
                      role="img"
                      aria-label={`${selected} price chart`}
                    >
                      <polyline
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="0.5"
                        className="text-ink"
                        points={chart
                          .map((p, i) => {
                            const y = 100 - ((p.close - chartMin) / range) * 90 - 5;
                            return `${i},${y}`;
                          })
                          .join(" ")}
                      />
                      <polyline
                        fill="url(#chartFill)"
                        stroke="none"
                        points={`0,100 ${chart
                          .map((p, i) => {
                            const y = 100 - ((p.close - chartMin) / range) * 90 - 5;
                            return `${i},${y}`;
                          })
                          .join(" ")} ${chart.length - 1},100`}
                      />
                      <defs>
                        <linearGradient id="chartFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#c4a574" stopOpacity="0.3" />
                          <stop offset="100%" stopColor="#c4a574" stopOpacity="0" />
                        </linearGradient>
                      </defs>
                    </svg>
                  )}
                </div>

                {selectedToken && (
                  <div className="mt-6 grid grid-cols-2 gap-4 border-t border-border pt-6 sm:grid-cols-4">
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-stone">
                        Market Cap
                      </p>
                      <p className="mt-1 font-mono text-sm">
                        {formatCurrency(selectedToken.market_cap)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-stone">
                        Volume 24h
                      </p>
                      <p className="mt-1 font-mono text-sm">
                        {formatCurrency(selectedToken.volume_24h)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-stone">
                        High 24h
                      </p>
                      <p className="mt-1 font-mono text-sm">
                        {formatCurrency(selectedToken.high_24h)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-stone">
                        Low 24h
                      </p>
                      <p className="mt-1 font-mono text-sm">
                        {formatCurrency(selectedToken.low_24h)}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
