"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Navbar } from "@/components/ui/Navbar";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { API_BASE } from "@/lib/api";
import { truncateHash } from "@/lib/utils";
import { cn } from "@/lib/utils";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Radio,
  Search,
  Shield,
  Wifi,
  WifiOff,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { motion } from "framer-motion";

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || "wss://chainsentinel-ai.onrender.com/ws";

interface Stats {
  safe: number;
  warnings: number;
  alerts: number;
  total: number;
}

interface Alert {
  risk_level: string;
  risk_score: number;
  violations: Array<{ message: string; policy?: string; severity?: string }>;
  transaction_hash: string;
  timestamp: string;
  sender: string;
}

interface Transaction {
  transaction_hash: string;
  timestamp: string;
  success: boolean;
  sender?: string;
  gas_used?: number;
}

interface Policy {
  name: string;
  policy_type: string;
  severity: string;
  enabled: boolean;
}

export default function DashboardPage() {
  const [connected, setConnected] = useState(false);
  const [stats, setStats] = useState<Stats>({ safe: 0, warnings: 0, alerts: 0, total: 0 });
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [policies, setPolicies] = useState<Policy[]>([]);
  const [network, setNetwork] = useState("testnet");
  const [txHash, setTxHash] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<Record<string, unknown> | null>(null);
  const [activityData, setActivityData] = useState<Array<{ time: string; transactions: number }>>([]);
  const [txCount, setTxCount] = useState(0);
  const wsRef = useRef<WebSocket | null>(null);

  const connectWs = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return;

    const ws = new WebSocket(WS_URL);
    wsRef.current = ws;

    ws.onopen = () => setConnected(true);
    ws.onclose = () => {
      setConnected(false);
      setTimeout(connectWs, 3000);
    };
    ws.onerror = () => ws.close();

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === "ping") {
        ws.send(JSON.stringify({ type: "pong" }));
        return;
      }
      if (data.type === "new_transaction") {
        setTransactions((prev) => [data, ...prev].slice(0, 50));
        setStats((s) => ({ ...s, safe: s.safe + 1, total: s.total + 1 }));
        setTxCount((c) => c + 1);
      }
      if (data.type === "transaction_alert") {
        setAlerts((prev) => [data, ...prev].slice(0, 20));
        setStats((s) => ({ ...s, alerts: s.alerts + 1, total: s.total + 1 }));
        setTxCount((c) => c + 1);
      }
    };
  }, []);

  useEffect(() => {
    connectWs();
    return () => wsRef.current?.close();
  }, [connectWs]);

  useEffect(() => {
    fetch(`${API_BASE}/api/health`)
      .then((r) => r.json())
      .then((d) => setNetwork(d.aptos_network || "testnet"))
      .catch(() => {});

    fetch(`${API_BASE}/api/compliance/policies`)
      .then((r) => r.json())
      .then((d) => setPolicies(Array.isArray(d) ? d : []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      const time = new Date().toLocaleTimeString("en-US", {
        hour12: false,
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      });
      setActivityData((prev) => {
        const next = [...prev, { time, transactions: txCount }];
        return next.slice(-30);
      });
      setTxCount(0);
    }, 3000);
    return () => clearInterval(interval);
  }, [txCount]);

  const analyzeTx = async () => {
    if (!txHash.trim()) return;
    setAnalyzing(true);
    setAnalysisResult(null);
    try {
      const res = await fetch(`${API_BASE}/api/transactions/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hash: txHash, include_ai_analysis: true }),
      });
      if (!res.ok) throw new Error("Analysis failed");
      setAnalysisResult(await res.json());
    } catch {
      setAnalysisResult({ error: "Failed to analyze transaction" });
    } finally {
      setAnalyzing(false);
    }
  };

  const securityScore = Math.max(0, 100 - stats.alerts * 8 - stats.warnings * 3);

  return (
    <div className="page-wrapper">
      <Navbar />
      <div className="page-content">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <Badge variant="info" className="mb-3">
              <LayoutDashboardIcon /> Command Center
            </Badge>
            <h1 className="font-display text-3xl md:text-4xl font-bold mb-1">
              Live Security Dashboard
            </h1>
            <p className="text-slate-400 text-sm">
              Real-time transaction monitoring on Aptos {network}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Badge variant={connected ? "success" : "danger"}>
              {connected ? <Wifi size={12} className="mr-1 inline" /> : <WifiOff size={12} className="mr-1 inline" />}
              {connected ? "WebSocket Live" : "Reconnecting..."}
            </Badge>
            <Badge>
              <Radio size={12} className="mr-1 inline animate-pulse" />
              {network}
            </Badge>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {[
            { label: "Security Score", value: securityScore, icon: Shield, color: "text-emerald-400" },
            { label: "Safe Transactions", value: stats.safe, icon: CheckCircle2, color: "text-cyan-400" },
            { label: "Warnings", value: stats.warnings, icon: AlertTriangle, color: "text-amber-400" },
            { label: "Alerts", value: stats.alerts, icon: Activity, color: "text-red-400" },
          ].map((s) => {
            const Icon = s.icon;
            return (
              <GlassCard key={s.label} className="p-5">
                <div className="flex items-center gap-3">
                  <Icon size={20} className={s.color} />
                  <div>
                    <p className={`text-2xl font-bold font-display ${s.color}`}>{s.value}</p>
                    <p className="text-xs text-slate-500">{s.label}</p>
                  </div>
                </div>
              </GlassCard>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* Activity chart */}
          <GlassCard className="p-6 lg:col-span-2">
            <h3 className="font-display font-semibold mb-4 flex items-center gap-2">
              <Activity size={18} className="text-violet-400" />
              Transaction Activity
            </h3>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={activityData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="time" tick={{ fill: "#64748b", fontSize: 10 }} />
                  <YAxis tick={{ fill: "#64748b", fontSize: 10 }} />
                  <Tooltip
                    contentStyle={{
                      background: "rgba(10,10,24,0.9)",
                      border: "1px solid rgba(255,255,255,0.1)",
                      borderRadius: "12px",
                    }}
                  />
                  <Bar dataKey="transactions" fill="url(#barGradient)" radius={[4, 4, 0, 0]} />
                  <defs>
                    <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#8b5cf6" />
                      <stop offset="100%" stopColor="#22d3ee" />
                    </linearGradient>
                  </defs>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>

          {/* TX Analyzer */}
          <GlassCard className="p-6">
            <h3 className="font-display font-semibold mb-4 flex items-center gap-2">
              <Search size={18} className="text-cyan-400" />
              Analyze Transaction
            </h3>
            <input
              value={txHash}
              onChange={(e) => setTxHash(e.target.value)}
              placeholder="0x..."
              className="w-full px-4 py-2.5 rounded-xl bg-black/30 border border-white/10 text-sm focus:border-violet-500/40 focus:outline-none mb-3"
            />
            <Button onClick={analyzeTx} loading={analyzing} className="w-full" icon={Search}>
              Analyze
            </Button>
            {analysisResult && (
              <pre className="mt-3 p-3 rounded-xl glass text-xs text-slate-400 overflow-auto max-h-40">
                {JSON.stringify(analysisResult, null, 2)}
              </pre>
            )}
          </GlassCard>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Alerts */}
          <GlassCard className="p-6">
            <h3 className="font-display font-semibold mb-4 flex items-center gap-2">
              <AlertTriangle size={18} className="text-amber-400" />
              Risk Alerts
              {alerts.length > 0 && <Badge variant="danger">{alerts.length}</Badge>}
            </h3>
            <div className="space-y-2 max-h-72 overflow-y-auto">
              {alerts.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-8">No alerts yet — monitoring live feed</p>
              ) : (
                alerts.map((a, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="p-3 rounded-xl glass text-sm"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <Badge variant={a.risk_level === "CRITICAL" ? "danger" : "warning"}>
                        {a.risk_level}
                      </Badge>
                      <span className="text-xs text-slate-500">Score: {a.risk_score}</span>
                    </div>
                    <p className="font-mono text-xs text-cyan-400 mb-1">
                      {truncateHash(a.transaction_hash)}
                    </p>
                    {a.violations?.map((v, j) => (
                      <p key={j} className="text-xs text-slate-400">{v.message}</p>
                    ))}
                  </motion.div>
                ))
              )}
            </div>
          </GlassCard>

          {/* Transactions */}
          <GlassCard className="p-6">
            <h3 className="font-display font-semibold mb-4 flex items-center gap-2">
              <Activity size={18} className="text-cyan-400" />
              Live Transactions
            </h3>
            <div className="space-y-2 max-h-72 overflow-y-auto">
              {transactions.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-8">Waiting for transactions...</p>
              ) : (
                transactions.map((tx, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 rounded-xl glass text-sm">
                    <div
                      className={cn(
                        "w-2 h-2 rounded-full",
                        tx.success ? "bg-emerald-400" : "bg-red-400"
                      )}
                    />
                    <span className="font-mono text-xs text-slate-300 flex-1">
                      {truncateHash(tx.transaction_hash)}
                    </span>
                    <a
                      href={`https://explorer.aptoslabs.com/txn/${tx.transaction_hash}?network=${network}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-violet-400 hover:text-cyan-400"
                    >
                      <ExternalLink size={14} />
                    </a>
                  </div>
                ))
              )}
            </div>
          </GlassCard>
        </div>

        {/* Policies */}
        <GlassCard className="p-6">
          <h3 className="font-display font-semibold mb-4 flex items-center gap-2">
            <Shield size={18} className="text-violet-400" />
            Compliance Policies
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {policies.length === 0 ? (
              <p className="text-sm text-slate-500 col-span-full text-center py-4">Loading policies...</p>
            ) : (
              policies.map((p) => (
                <div key={p.name} className="p-4 rounded-xl glass flex items-center justify-between">
                  <div>
                    <p className="font-medium text-sm">{p.name}</p>
                    <p className="text-xs text-slate-500">{p.policy_type}</p>
                  </div>
                  <Badge variant={p.enabled ? "success" : "default"}>
                    {p.enabled ? "Active" : "Disabled"}
                  </Badge>
                </div>
              ))
            )}
          </div>
        </GlassCard>
      </div>
    </div>
  );
}

function LayoutDashboardIcon() {
  return <Activity size={12} className="mr-1 inline" />;
}
