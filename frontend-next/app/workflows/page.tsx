"use client";

import { useState, useEffect } from "react";
import { Navbar } from "@/components/ui/Navbar";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { API_BASE } from "@/lib/api";
import { cn } from "@/lib/utils";
import {
  Workflow,
  Play,
  Power,
  CheckCircle2,
  XCircle,
  Loader2,
  ArrowRight,
} from "lucide-react";
import { motion } from "framer-motion";

const WORKFLOWS = [
  {
    id: "696abab2c28c63108ddb7dbe",
    key: "solana_trading_bot",
    name: "Solana Trading Bot",
    tagline: "Automated token analysis & swapping",
    description:
      "AI-powered Solana trading bot that analyzes tokens using DEX data, performs RSI/MACD technical analysis, and executes swaps on Raydium.",
    steps: [
      { agent: "Solscan Wallet Checker", task: "Check wallet for existing tokens" },
      { agent: "Token Filter", task: "Filter by liquidity, FDV, volume" },
      { agent: "Technical Analyzer", task: "Calculate RSI & MACD signals" },
      { agent: "Token Selector", task: "Select top 2 tokens" },
      { agent: "Raydium Swapper", task: "Execute multi-token swaps" },
    ],
  },
];

interface WorkflowResult {
  success: boolean;
  workflow_id: string;
  execution_id?: string;
  status?: string;
  message?: string;
  execution_time: string;
  error?: string;
}

export default function WorkflowsPage() {
  const [selected, setSelected] = useState(WORKFLOWS[0]);
  const [loading, setLoading] = useState(false);
  const [action, setAction] = useState<"activate" | "execute" | null>(null);
  const [currentStep, setCurrentStep] = useState(-1);
  const [result, setResult] = useState<WorkflowResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [health, setHealth] = useState<Record<string, unknown> | null>(null);

  useEffect(() => {
    fetch(`${API_BASE}/api/workflows/health`)
      .then((r) => r.json())
      .then(setHealth)
      .catch(() => {});
  }, []);

  const runWorkflow = async (type: "activate" | "execute") => {
    setLoading(true);
    setAction(type);
    setError(null);
    setResult(null);
    setCurrentStep(0);

    const stepInterval = setInterval(() => {
      setCurrentStep((prev) =>
        prev < selected.steps.length - 1 ? prev + 1 : prev
      );
    }, 2000);

    try {
      const res = await fetch(`${API_BASE}/api/workflows/${type}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workflow_id: selected.id }),
      });
      clearInterval(stepInterval);

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.detail || `Workflow ${type} failed`);
      }

      const data = await res.json();
      setResult(data);
      setCurrentStep(selected.steps.length);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed");
    } finally {
      clearInterval(stepInterval);
      setLoading(false);
    }
  };

  return (
    <div className="page-wrapper">
      <Navbar />
      <div className="page-content">
        <div className="mb-8">
          <Badge variant="info" className="mb-3">
            <Workflow size={12} className="mr-1 inline" /> Workflows
          </Badge>
          <h1 className="font-display text-3xl md:text-4xl font-bold mb-2">
            Automated Security Workflows
          </h1>
          <p className="text-slate-400 max-w-2xl">
            Activate and execute On-Demand.io workflows. Pre-configured pipelines
            for token analysis, trading automation, and security operations.
          </p>
        </div>

        {health && (
          <GlassCard className="p-4 mb-6 flex flex-wrap items-center gap-4">
            <Badge variant={health.api_connected ? "success" : "warning"}>
              API {health.api_connected ? "Connected" : "Offline"}
            </Badge>
            <span className="text-sm text-slate-400">
              {String(health.workflows_available || 0)} workflows available
            </span>
            <span className="text-xs text-slate-500">
              Method: {String(health.execution_method || "on-demand")}
            </span>
          </GlassCard>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Workflow list */}
          <div className="space-y-3">
            {WORKFLOWS.map((wf) => (
              <button
                key={wf.id}
                onClick={() => {
                  setSelected(wf);
                  setResult(null);
                  setError(null);
                  setCurrentStep(-1);
                }}
                className={cn(
                  "w-full text-left p-5 rounded-2xl transition-all",
                  selected.id === wf.id
                    ? "glass-strong border-violet-500/40"
                    : "glass-card hover:border-violet-500/20"
                )}
              >
                <p className="font-display font-semibold mb-1">{wf.name}</p>
                <p className="text-xs text-slate-500">{wf.tagline}</p>
              </button>
            ))}
          </div>

          {/* Workflow detail */}
          <GlassCard className="p-6 lg:col-span-2">
            <div className="mb-6">
              <h2 className="font-display text-2xl font-bold mb-2">{selected.name}</h2>
              <p className="text-sm text-slate-400">{selected.description}</p>
            </div>

            {/* Pipeline steps */}
            <div className="space-y-3 mb-8">
              {selected.steps.map((step, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className={cn(
                    "flex items-center gap-4 p-4 rounded-xl transition-all",
                    currentStep === i
                      ? "glass-strong border-cyan-500/40"
                      : currentStep > i
                      ? "glass border-emerald-500/20"
                      : "glass"
                  )}
                >
                  <div
                    className={cn(
                      "w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold",
                      currentStep > i
                        ? "bg-emerald-500/20 text-emerald-400"
                        : currentStep === i
                        ? "bg-cyan-500/20 text-cyan-400"
                        : "bg-white/5 text-slate-500"
                    )}
                  >
                    {currentStep > i ? <CheckCircle2 size={16} /> : i + 1}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">{step.agent}</p>
                    <p className="text-xs text-slate-500">{step.task}</p>
                  </div>
                  {currentStep === i && loading && (
                    <Loader2 size={16} className="animate-spin text-cyan-400" />
                  )}
                  {i < selected.steps.length - 1 && (
                    <ArrowRight size={14} className="text-slate-600 hidden md:block" />
                  )}
                </motion.div>
              ))}
            </div>

            {/* Actions */}
            <div className="flex flex-wrap gap-3 mb-6">
              <Button
                onClick={() => runWorkflow("activate")}
                loading={loading && action === "activate"}
                icon={Power}
                variant="secondary"
              >
                Activate Workflow
              </Button>
              <Button
                onClick={() => runWorkflow("execute")}
                loading={loading && action === "execute"}
                icon={Play}
              >
                Execute Now
              </Button>
            </div>

            {/* Result */}
            {error && (
              <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 flex items-center gap-3 text-red-400 text-sm">
                <XCircle size={18} />
                {error}
              </div>
            )}

            {result && (
              <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-sm">
                <div className="flex items-center gap-2 mb-2 text-emerald-400">
                  <CheckCircle2 size={18} />
                  <span className="font-medium">
                    {result.status || "completed"} — {result.message}
                  </span>
                </div>
                {result.execution_id && (
                  <p className="text-xs text-slate-400">
                    Execution ID: {result.execution_id}
                  </p>
                )}
              </div>
            )}
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
