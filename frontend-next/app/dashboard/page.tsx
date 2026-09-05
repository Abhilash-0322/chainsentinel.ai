"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Activity,
  AlertOctagon,
  Radio,
  Search,
  ShieldCheck,
  Wifi,
  WifiOff,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { PageShell } from "@/components/PageShell";
import { EmptyState, LoadingPulse, Panel, StatCard } from "@/components/Panel";
import {
  analyzeTransaction,
  getCompliancePolicies,
  getHealth,
  togglePolicy,
  type Policy,
} from "@/lib/api";
import { WS_URL } from "@/lib/constants";
import { cn, truncateHash } from "@/lib/utils";

interface AlertItem {
  risk_level: string;
  risk_score: number;
  violations: Array<{ policy: string; severity: string; message: string }>;
  transaction_hash: string;
  timestamp: string;
  sender: string;
}

interface TxItem {
  transaction_hash: string;
  timestamp: string;
  success: boolean;
  sender?: string;
}

export default function DashboardPage() {
  const [connected, setConnected] = useState(false);
  const [health, setHealth] = useState<{ version: string; aptos_network: string; ai_enabled: boolean } | null>(null);
  const [stats, setStats] = useState({ safe: 0, warnings: 0, alerts: 0, total: 0 });
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [transactions, setTransactions] = useState<TxItem[]>([]);
  const [policies, setPolicies] = useState<Policy[]>([]);
  const [activity, setActivity] = useState<Array<{ time: string; count: number }>>([]);
  const [txHash, setTxHash] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<Record<string, unknown> | null>(null);
  const [loadingPolicies, setLoadingPolicies] = useState(true);
  const wsRef = useRef<WebSocket | null>(null);
  const tickRef = useRef(0);

  const loadPolicies = useCallback(async () => {
    setLoadingPolicies(true);
    try {
      const data = await getCompliancePolicies();
      setPolicies(data);
    } catch {
      setPolicies([]);
    } finally {
      setLoadingPolicies(false);
    }
  }, []);

  useEffect(() => {
    getHealth().then(setHealth).catch(() => setHealth(null));
    loadPolicies();
  }, [loadPolicies]);

  useEffect(() => {
    const interval = setInterval(() => {
      const time = new Date().toLocaleTimeString("en-US", { hour12: false });
      setActivity((prev) => [...prev.slice(-23), { time, count: tickRef.current }]);
      tickRef.current = 0;
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const ws = new WebSocket(WS_URL);
    wsRef.current = ws;

    ws.onopen = () => setConnected(true);
    ws.onclose = () => setConnected(false);
    ws.onerror = () => setConnected(false);

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === "ping") {
          ws.send(JSON.stringify({ type: "pong" }));
          return;
        }
        if (data.type === "new_transaction") {
          tickRef.current += 1;
          setTransactions((prev) =>
            [
              {
                transaction_hash: data.transaction_hash,
                timestamp: data.timestamp,
                success: data.success,
                sender: data.sender,
              },
              ...prev,
            ].slice(0, 30)
          );
          setStats((s) => ({
            ...s,
            total: s.total + 1,
            safe: data.success ? s.safe + 1 : s.safe,
          }));
        }
        if (data.type === "transaction_alert") {
          tickRef.current += 1;
          setAlerts((prev) => [data as AlertItem, ...prev].slice(0, 20));
          setStats((s) => ({
            ...s,
            total: s.total + 1,
            alerts: s.alerts + 1,
            warnings: data.risk_level === "medium" ? s.warnings + 1 : s.warnings,
          }));
        }
      } catch {
        /* ignore malformed */
      }
    };

    return () => ws.close();
  }, []);

  const handleAnalyze = async () => {
    if (!txHash.trim()) return;
    setAnalyzing(true);
    try {
      const result = await analyzeTransaction(txHash.trim(), true);
      setAnalysis(result);
    } catch {
      setAnalysis({ error: "Analysis failed — verify hash and backend connectivity." });
    } finally {
      setAnalyzing(false);
    }
  };

  const handleTogglePolicy = async (name: string) => {
    try {
      await togglePolicy(name);
      loadPolicies();
    } catch {
      /* silent */
    }
  };

  return (
    <PageShell
      eyebrow="Live Command Center"
      title="Threat Observatory"
      subtitle="Stream on-chain activity, enforce compliance policies, and investigate suspicious transactions — all from a single panoramic view."
      actions={
        <div
          className={cn(
            "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs uppercase tracking-[0.16em]",
            connected
              ? "border-[var(--obs-success)]/30 text-[var(--obs-success)]"
              : "border-[var(--obs-danger)]/30 text-[var(--obs-danger)]"
          )}
        >
          {connected ? <Wifi className="h-4 w-4" /> : <WifiOff className="h-4 w-4" />}
          {connected ? "WebSocket Live" : "Reconnecting…"}
        </div>
      }
    >
      <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Events" value={stats.total} hint="Since session start" tone="cyan" />
        <StatCard label="Safe Passes" value={stats.safe} tone="success" />
        <StatCard label="Warnings" value={stats.warnings} tone="gold" />
        <StatCard label="Critical Alerts" value={stats.alerts} tone="danger" />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-6">
          <Panel title="Activity Pulse">
            <div className="h-64">
              {activity.length === 0 ? (
                <EmptyState
                  icon={<Activity className="h-6 w-6" />}
                  title="Calibrating sensors"
                  description="Transaction events will populate this chart as they arrive over the WebSocket feed."
                />
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={activity}>
                    <CartesianGrid stroke="rgba(148,163,184,0.08)" vertical={false} />
                    <XAxis dataKey="time" tick={{ fill: "#94a3b8", fontSize: 11 }} />
                    <YAxis tick={{ fill: "#94a3b8", fontSize: 11 }} allowDecimals={false} />
                    <Tooltip
                      contentStyle={{
                        background: "#0f172a",
                        border: "1px solid rgba(148,163,184,0.2)",
                        borderRadius: 12,
                      }}
                    />
                    <Bar dataKey="count" fill="#22d3ee" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </Panel>

          <Panel title="Recent Transmissions">
            {transactions.length === 0 ? (
              <EmptyState
                icon={<Radio className="h-6 w-6" />}
                title="No transactions yet"
                description="Live Aptos testnet activity will appear here when the monitor detects new entries."
              />
            ) : (
              <div className="space-y-2">
                {transactions.map((tx) => (
                  <div
                    key={`${tx.transaction_hash}-${tx.timestamp}`}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--obs-border)] bg-white/[0.02] px-4 py-3"
                  >
                    <div>
                      <p className="font-mono text-sm text-[var(--obs-cyan)]">
                        {truncateHash(tx.transaction_hash, 10, 6)}
                      </p>
                      <p className="text-xs text-[var(--obs-muted)]">{tx.timestamp}</p>
                    </div>
                    <span
                      className={cn(
                        "rounded-full px-3 py-1 text-xs uppercase tracking-wider",
                        tx.success
                          ? "bg-[var(--obs-success)]/10 text-[var(--obs-success)]"
                          : "bg-[var(--obs-danger)]/10 text-[var(--obs-danger)]"
                      )}
                    >
                      {tx.success ? "Success" : "Failed"}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </Panel>
        </div>

        <div className="space-y-6">
          <Panel title="Investigate Transaction">
            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                value={txHash}
                onChange={(e) => setTxHash(e.target.value)}
                placeholder="Paste transaction hash…"
                className="flex-1 rounded-xl border border-[var(--obs-border)] bg-[#020617]/70 px-4 py-3 text-sm outline-none focus:border-[var(--obs-cyan)]/40"
              />
              <button
                type="button"
                onClick={handleAnalyze}
                disabled={analyzing}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--obs-cyan)] px-5 py-3 text-sm font-semibold text-[#041018] disabled:opacity-50"
              >
                <Search className="h-4 w-4" />
                Analyze
              </button>
            </div>
            {analyzing && <LoadingPulse label="Cross-referencing policy engine…" />}
            {analysis && !analyzing && (
              <pre className="mt-4 max-h-64 overflow-auto rounded-xl border border-[var(--obs-border)] bg-black/30 p-4 text-xs text-[var(--obs-muted)]">
                {JSON.stringify(analysis, null, 2)}
              </pre>
            )}
          </Panel>

          <Panel title="Compliance Policies">
            {loadingPolicies ? (
              <LoadingPulse label="Loading policy constellation…" />
            ) : policies.length === 0 ? (
              <EmptyState
                icon={<ShieldCheck className="h-6 w-6" />}
                title="No policies configured"
                description="Create compliance policies via the API to enforce automated transaction guardrails."
              />
            ) : (
              <div className="space-y-3">
                {policies.map((policy) => (
                  <div
                    key={policy.name}
                    className="flex items-start justify-between gap-4 rounded-xl border border-[var(--obs-border)] p-4"
                  >
                    <div>
                      <p className="font-medium text-white">{policy.name}</p>
                      <p className="mt-1 text-sm text-[var(--obs-muted)]">{policy.description}</p>
                      <p className="mt-2 text-xs uppercase tracking-wider text-[var(--obs-gold)]">
                        {policy.severity} · {policy.policy_type}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleTogglePolicy(policy.name)}
                      className={cn(
                        "rounded-full px-3 py-1.5 text-xs font-semibold uppercase tracking-wider",
                        policy.enabled
                          ? "bg-[var(--obs-success)]/15 text-[var(--obs-success)]"
                          : "bg-white/5 text-[var(--obs-muted)]"
                      )}
                    >
                      {policy.enabled ? "On" : "Off"}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </Panel>

          <Panel title="Risk Alerts">
            {alerts.length === 0 ? (
              <EmptyState
                icon={<AlertOctagon className="h-6 w-6" />}
                title="All quiet on the perimeter"
                description="Policy violations and high-risk transactions will surface here in real time."
              />
            ) : (
              <div className="max-h-96 space-y-3 overflow-y-auto">
                {alerts.map((alert) => (
                  <article
                    key={`${alert.transaction_hash}-${alert.timestamp}`}
                    className="rounded-xl border border-[var(--obs-danger)]/20 bg-[var(--obs-danger)]/5 p-4"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-mono text-xs text-[var(--obs-cyan)]">
                        {truncateHash(alert.transaction_hash)}
                      </p>
                      <span className="text-xs uppercase text-[var(--obs-danger)]">
                        {alert.risk_level} · {alert.risk_score}
                      </span>
                    </div>
                    {alert.violations?.map((v, i) => (
                      <p key={i} className="mt-2 text-sm text-[var(--obs-muted)]">
                        {v.message}
                      </p>
                    ))}
                  </article>
                ))}
              </div>
            )}
          </Panel>

          {health && (
            <Panel title="Observatory Status">
              <div className="grid gap-3 text-sm text-[var(--obs-muted)]">
                <p>Network: <span className="text-white">{health.aptos_network}</span></p>
                <p>Version: <span className="text-white">{health.version}</span></p>
                <p>AI Engine: <span className="text-[var(--obs-cyan)]">{health.ai_enabled ? "Online" : "Offline"}</span></p>
              </div>
            </Panel>
          )}
        </div>
      </div>
    </PageShell>
  );
}
