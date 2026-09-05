"use client";

import { useState } from "react";
import { CheckCircle2, Play, Power, Workflow, Zap } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { EmptyState, LoadingPulse, Panel } from "@/components/Panel";
import { activateWorkflow, executeWorkflow, type WorkflowResult } from "@/lib/api";
import { cn } from "@/lib/utils";

const WORKFLOWS = [
  {
    id: "696abab2c28c63108ddb7dbe",
    key: "solana_trading_bot",
    name: "Solana Trading Bot",
    tagline: "Automated token analysis & Raydium execution",
    description:
      "AI-powered pipeline that filters tokens by liquidity, runs RSI/MACD signals, and executes swaps via On-Demand.io orchestration.",
    accent: "#14F195",
    steps: [
      "Wallet token discovery",
      "Liquidity & volume filter",
      "Technical signal analysis",
      "Top token selection",
      "Raydium swap execution",
    ],
  },
];

export default function WorkflowsPage() {
  const [selected] = useState(WORKFLOWS[0]);
  const [loading, setLoading] = useState(false);
  const [action, setAction] = useState<"activate" | "execute" | null>(null);
  const [step, setStep] = useState(-1);
  const [result, setResult] = useState<WorkflowResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const run = async (type: "activate" | "execute") => {
    setLoading(true);
    setAction(type);
    setError(null);
    setResult(null);
    setStep(0);

    const interval = setInterval(() => {
      setStep((prev) => (prev < selected.steps.length - 1 ? prev + 1 : prev));
    }, 1800);

    try {
      const data =
        type === "activate"
          ? await activateWorkflow(selected.id)
          : await executeWorkflow(selected.id);
      setResult(data);
      setStep(selected.steps.length);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Workflow failed");
    } finally {
      clearInterval(interval);
      setLoading(false);
    }
  };

  return (
    <PageShell
      eyebrow="Orchestration Deck"
      title="Workflow Constellation"
      subtitle="Chain autonomous security and trading pipelines. Activate workflows on the On-Demand.io platform, then execute with cinematic step-by-step telemetry."
    >
      <div className="grid gap-6 lg:grid-cols-[1fr_420px]">
        <Panel title={selected.name}>
          <p className="text-sm uppercase tracking-[0.18em]" style={{ color: selected.accent }}>
            {selected.tagline}
          </p>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[var(--obs-muted)]">
            {selected.description}
          </p>

          <div className="mt-8 space-y-4">
            {selected.steps.map((stepLabel, i) => (
              <div
                key={stepLabel}
                className={cn(
                  "flex items-center gap-4 rounded-xl border px-4 py-4 transition",
                  step >= i && loading
                    ? "border-[var(--obs-cyan)]/30 bg-[var(--obs-cyan)]/5"
                    : step > i || result
                      ? "border-[var(--obs-success)]/30 bg-[var(--obs-success)]/5"
                      : "border-[var(--obs-border)]"
                )}
              >
                <div
                  className={cn(
                    "flex h-10 w-10 items-center justify-center rounded-full border text-sm font-semibold",
                    step > i || result
                      ? "border-[var(--obs-success)] text-[var(--obs-success)]"
                      : step === i && loading
                        ? "border-[var(--obs-cyan)] text-[var(--obs-cyan)]"
                        : "border-[var(--obs-border)] text-[var(--obs-muted)]"
                  )}
                >
                  {step > i || (result && !loading) ? (
                    <CheckCircle2 className="h-5 w-5" />
                  ) : (
                    i + 1
                  )}
                </div>
                <div>
                  <p className="text-xs uppercase tracking-wider text-[var(--obs-muted)]">
                    Step {i + 1}
                  </p>
                  <p className="text-white">{stepLabel}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => run("activate")}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-full border border-[var(--obs-border)] px-6 py-3 text-sm text-white disabled:opacity-50"
            >
              <Power className="h-4 w-4 text-[var(--obs-gold)]" />
              Activate
            </button>
            <button
              type="button"
              onClick={() => run("execute")}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[var(--obs-cyan)] to-[#0891b2] px-6 py-3 text-sm font-semibold text-[#041018] disabled:opacity-50"
            >
              <Play className="h-4 w-4" />
              Execute Workflow
            </button>
          </div>
        </Panel>

        <div className="space-y-6">
          <Panel title="Mission Control">
            {loading ? (
              <LoadingPulse
                label={
                  action === "activate"
                    ? "Priming workflow thrusters…"
                    : "Executing orbital sequence…"
                }
              />
            ) : error ? (
              <div className="rounded-xl border border-[var(--obs-danger)]/30 bg-[var(--obs-danger)]/10 p-4 text-sm text-[var(--obs-danger)]">
                {error}
              </div>
            ) : result ? (
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 rounded-full border border-[var(--obs-success)]/30 bg-[var(--obs-success)]/10 px-3 py-1.5 text-xs uppercase tracking-wider text-[var(--obs-success)]">
                  <Zap className="h-3.5 w-3.5" />
                  {result.success ? "Success" : "Completed with warnings"}
                </div>
                <pre className="max-h-[420px] overflow-auto rounded-xl border border-[var(--obs-border)] bg-black/30 p-4 text-xs text-[var(--obs-muted)]">
                  {JSON.stringify(result, null, 2)}
                </pre>
              </div>
            ) : (
              <EmptyState
                icon={<Workflow className="h-6 w-6" />}
                title="Ready for launch"
                description="Activate to prepare the workflow, or execute to run the full Solana trading pipeline."
              />
            )}
          </Panel>

          <Panel title="Workflow Registry">
            <div className="rounded-xl border border-[var(--obs-border)] p-4">
              <p className="font-medium text-white">{selected.name}</p>
              <p className="mt-1 font-mono text-xs text-[var(--obs-muted)]">{selected.id}</p>
              <p className="mt-3 text-sm text-[var(--obs-cyan)]">{selected.steps.length} stages</p>
            </div>
          </Panel>
        </div>
      </div>
    </PageShell>
  );
}
