"use client";

import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Activity,
  Loader2,
  Radio,
  Shield,
  Wifi,
  WifiOff,
} from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";
import { EditorialHeading } from "@/components/editorial/EditorialHeading";
import { StatBlock } from "@/components/editorial/StatBlock";
import {
  analyzeDemoContract,
  analyzeTransaction,
  getHealth,
  getPolicies,
  togglePolicy,
} from "@/lib/api";
import { useWebSocket } from "@/hooks/useWebSocket";
import type { Policy, WebSocketMessage } from "@/lib/types";
import { cn } from "@/lib/utils";

export default function DashboardPage() {
  const [health, setHealth] = useState<{
    status: string;
    aptos_network: string;
    ai_enabled: boolean;
  } | null>(null);
  const [policies, setPolicies] = useState<Policy[]>([]);
  const [txHash, setTxHash] = useState("");
  const [txResult, setTxResult] = useState<unknown>(null);
  const [txLoading, setTxLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const [alerts, setAlerts] = useState<WebSocketMessage[]>([]);

  const { connected, messages } = useWebSocket({
    onMessage: (msg) => {
      if (
        msg.type === "transaction_alert" ||
        msg.type === "new_transaction"
      ) {
        setAlerts((prev) => [msg, ...prev].slice(0, 50));
      }
    },
  });

  useEffect(() => {
    getHealth().then(setHealth).catch(() => {});
    getPolicies().then(setPolicies).catch(() => {});
  }, []);

  useEffect(() => {
    const wsAlerts = messages.filter(
      (m) => m.type === "transaction_alert" || m.type === "new_transaction"
    );
    if (wsAlerts.length) setAlerts(wsAlerts);
  }, [messages]);

  const handleToggle = async (name: string) => {
    try {
      await togglePolicy(name);
      const updated = await getPolicies();
      setPolicies(updated);
    } catch {
      /* ignore */
    }
  };

  const handleTxAnalyze = async () => {
    if (!txHash.trim()) return;
    setTxLoading(true);
    try {
      const result = await analyzeTransaction(txHash.trim());
      setTxResult(result);
    } catch {
      setTxResult({ error: "Analysis failed" });
    } finally {
      setTxLoading(false);
    }
  };

  const handleDemoAnalyze = async () => {
    setDemoLoading(true);
    try {
      const result = await analyzeDemoContract("vulnerable_token");
      setTxResult(result);
    } catch {
      setTxResult({ error: "Demo analysis failed" });
    } finally {
      setDemoLoading(false);
    }
  };

  const riskColor = useCallback((level?: string) => {
    if (!level) return "text-stone";
    const l = level.toLowerCase();
    if (l === "critical" || l === "high") return "text-danger";
    if (l === "medium") return "text-amber-700";
    return "text-success";
  }, []);

  return (
    <PageShell>
      <section className="border-b border-border bg-charcoal py-20 text-cream lg:py-28">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <EditorialHeading
              chapter="Chapter II — Dashboard"
              title="Command center."
              subtitle="Live WebSocket feed, compliance policy controls, and transaction analysis — the operational heart of ChainSentinel."
              dark
            />
            <div
              className={cn(
                "flex items-center gap-2 border px-4 py-2 text-xs uppercase tracking-[0.15em]",
                connected
                  ? "border-success/50 text-success"
                  : "border-cream/20 text-cream/50"
              )}
            >
              {connected ? <Wifi size={14} /> : <WifiOff size={14} />}
              {connected ? "WebSocket Live" : "Connecting…"}
            </div>
          </div>
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <StatBlock
              label="Status"
              value={health?.status || "—"}
              detail={health?.aptos_network}
              dark
            />
            <StatBlock
              label="AI Engine"
              value={health?.ai_enabled ? "Active" : "Offline"}
              dark
            />
            <StatBlock
              label="Policies"
              value={String(policies.filter((p) => p.enabled).length)}
              detail={`of ${policies.length} enabled`}
              dark
            />
            <StatBlock
              label="Feed"
              value={String(alerts.length)}
              detail="Recent events"
              dark
            />
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="editorial-grid gap-12">
            {/* Policies */}
            <div className="col-span-12 lg:col-span-5">
              <div className="flex items-center gap-2 mb-6">
                <Shield size={18} className="text-stone" />
                <h2 className="font-serif text-2xl text-ink">Compliance Policies</h2>
              </div>
              <div className="space-y-3">
                {policies.map((policy) => (
                  <motion.div
                    key={policy.name}
                    layout
                    className="flex items-center justify-between border border-border p-4"
                  >
                    <div>
                      <p className="text-sm font-medium text-ink">{policy.name}</p>
                      <p className="text-xs text-stone line-clamp-1">
                        {policy.description}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleToggle(policy.name)}
                      className={cn(
                        "px-3 py-1 text-[10px] uppercase tracking-[0.15em] transition",
                        policy.enabled
                          ? "bg-success/10 text-success"
                          : "bg-stone/10 text-stone"
                      )}
                      aria-pressed={policy.enabled}
                    >
                      {policy.enabled ? "On" : "Off"}
                    </button>
                  </motion.div>
                ))}
                {!policies.length && (
                  <p className="text-sm text-stone">Loading policies…</p>
                )}
              </div>
            </div>

            {/* Transaction analysis */}
            <div className="col-span-12 lg:col-span-7">
              <div className="flex items-center gap-2 mb-6">
                <Activity size={18} className="text-stone" />
                <h2 className="font-serif text-2xl text-ink">Transaction Analysis</h2>
              </div>
              <div className="border border-border p-6">
                <label className="text-[10px] uppercase tracking-[0.2em] text-stone">
                  Transaction Hash
                </label>
                <input
                  type="text"
                  value={txHash}
                  onChange={(e) => setTxHash(e.target.value)}
                  placeholder="0x..."
                  className="mt-2 w-full border border-border bg-cream px-4 py-3 font-mono text-sm focus:outline-none focus:ring-1 focus:ring-accent"
                />
                <div className="mt-4 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleTxAnalyze}
                    disabled={txLoading}
                    className="flex items-center gap-2 bg-ink px-5 py-2.5 text-xs uppercase tracking-[0.15em] text-cream disabled:opacity-50"
                  >
                    {txLoading && <Loader2 size={12} className="animate-spin" />}
                    Analyze
                  </button>
                  <button
                    type="button"
                    onClick={handleDemoAnalyze}
                    disabled={demoLoading}
                    className="border border-border px-5 py-2.5 text-xs uppercase tracking-[0.15em] disabled:opacity-50"
                  >
                    {demoLoading ? "Loading…" : "Run Demo Analysis"}
                  </button>
                </div>
                {txResult !== null ? (
                  <pre className="mt-6 max-h-80 overflow-auto border border-border bg-ink p-4 font-mono text-xs text-cream/80">
                    {JSON.stringify(txResult, null, 2)}
                  </pre>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Live feed */}
      <section className="border-t border-border bg-cream-dark py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="flex items-center gap-2 mb-8">
            <Radio size={18} className="text-stone" />
            <h2 className="font-serif text-2xl text-ink">Live WebSocket Feed</h2>
          </div>
          {alerts.length === 0 ? (
            <p className="text-sm text-stone">
              Listening for transactions and compliance alerts…
            </p>
          ) : (
            <div className="space-y-3">
              {alerts.slice(0, 20).map((alert, i) => (
                <motion.div
                  key={`${alert.transaction_hash}-${i}`}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="border border-border bg-cream p-4"
                >
                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <span className="uppercase tracking-[0.15em] text-stone">
                      {alert.type}
                    </span>
                    {alert.risk_level && (
                      <span className={riskColor(alert.risk_level)}>
                        Risk: {alert.risk_level}
                      </span>
                    )}
                    <span className="text-stone">
                      {alert.timestamp
                        ? new Date(alert.timestamp).toLocaleTimeString()
                        : ""}
                    </span>
                  </div>
                  {alert.transaction_hash && (
                    <p className="mt-2 font-mono text-xs text-ink truncate">
                      {alert.transaction_hash}
                    </p>
                  )}
                  {alert.sender && (
                    <p className="mt-1 text-xs text-stone">From: {alert.sender}</p>
                  )}
                  {alert.violations && alert.violations.length > 0 && (
                    <ul className="mt-2 space-y-1">
                      {alert.violations.map((v, j) => (
                        <li key={j} className="text-xs text-danger">
                          {v.policy}: {v.message}
                        </li>
                      ))}
                    </ul>
                  )}
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>
    </PageShell>
  );
}
