"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { GitBranch, Loader2, Play, Zap } from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";
import { EditorialHeading } from "@/components/editorial/EditorialHeading";
import {
  activateWorkflow,
  executeWorkflow,
  listWorkflows,
} from "@/lib/api";
import type { Workflow } from "@/lib/types";
import { cn } from "@/lib/utils";

export default function WorkflowsPage() {
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [selected, setSelected] = useState<Workflow | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [result, setResult] = useState<Record<string, unknown> | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    listWorkflows()
      .then((data) => {
        setWorkflows(data.workflows || []);
        if (data.workflows?.length) setSelected(data.workflows[0]);
      })
      .catch(() => {});
  }, []);

  const runAction = async (action: "activate" | "execute") => {
    if (!selected) return;
    setActionLoading(action);
    setError(null);
    setResult(null);
    try {
      const fn = action === "activate" ? activateWorkflow : executeWorkflow;
      const data = await fn(selected.id);
      setResult(data as Record<string, unknown>);
    } catch (e) {
      setError(e instanceof Error ? e.message : `${action} failed`);
    } finally {
      setActionLoading(null);
    }
  };

  const steps = [
    {
      num: "01",
      title: "Select Workflow",
      desc: "Choose from pre-configured On-Demand.io automation pipelines.",
    },
    {
      num: "02",
      title: "Activate",
      desc: "Prepare the workflow endpoint and validate configuration.",
    },
    {
      num: "03",
      title: "Execute",
      desc: "Trigger the workflow — trading bots, alerts, or custom logic.",
    },
    {
      num: "04",
      title: "Monitor",
      desc: "Review execution results and integrate with your dashboard feed.",
    },
  ];

  return (
    <PageShell>
      <section className="border-b border-border bg-cream-dark py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <EditorialHeading
            chapter="Chapter IV — Workflows"
            title="Automation, orchestrated."
            subtitle="On-Demand.io workflows bridge ChainSentinel intelligence with real-world actions — token analysis, trading bots, and cross-chain monitoring."
          />
        </div>
      </section>

      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="editorial-grid gap-12">
            <div className="col-span-12 lg:col-span-5">
              <div className="flex items-center gap-2 mb-6">
                <GitBranch size={18} className="text-stone" />
                <h2 className="font-serif text-2xl text-ink">Available Workflows</h2>
              </div>
              <div className="space-y-3">
                {workflows.map((wf) => (
                  <motion.button
                    key={wf.key || wf.id}
                    type="button"
                    whileHover={{ x: 4 }}
                    onClick={() => {
                      setSelected(wf);
                      setResult(null);
                      setError(null);
                    }}
                    className={cn(
                      "w-full border p-5 text-left transition",
                      selected?.id === wf.id
                        ? "border-ink bg-cream"
                        : "border-border hover:border-ink"
                    )}
                  >
                    <p className="font-serif text-lg text-ink">{wf.name}</p>
                    <p className="mt-1 text-xs text-stone line-clamp-2">
                      {wf.description}
                    </p>
                    <div className="mt-3 flex gap-2">
                      <span className="text-[10px] uppercase tracking-wider text-stone">
                        {wf.trigger_type || "HTTP"}
                      </span>
                      <span
                        className={cn(
                          "text-[10px] uppercase tracking-wider",
                          wf.status === "active" ? "text-success" : "text-stone"
                        )}
                      >
                        {wf.status || "ready"}
                      </span>
                    </div>
                  </motion.button>
                ))}
                {!workflows.length && (
                  <p className="text-sm text-stone">Loading workflows from API…</p>
                )}
              </div>
            </div>

            <div className="col-span-12 lg:col-span-7">
              {selected ? (
                <div className="border border-border p-8">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-stone">
                    Selected Workflow
                  </p>
                  <h3 className="mt-2 font-serif text-3xl text-ink">
                    {selected.name}
                  </h3>
                  <p className="mt-4 text-sm text-stone leading-relaxed">
                    {selected.description}
                  </p>
                  <p className="mt-4 font-mono text-xs text-stone">
                    ID: {selected.id}
                  </p>
                  <div className="mt-8 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => runAction("activate")}
                      disabled={actionLoading !== null}
                      className="flex items-center gap-2 border border-ink px-5 py-2.5 text-xs uppercase tracking-[0.15em] disabled:opacity-50"
                    >
                      {actionLoading === "activate" ? (
                        <Loader2 size={12} className="animate-spin" />
                      ) : (
                        <Zap size={12} />
                      )}
                      Activate
                    </button>
                    <button
                      type="button"
                      onClick={() => runAction("execute")}
                      disabled={actionLoading !== null}
                      className="flex items-center gap-2 bg-ink px-5 py-2.5 text-xs uppercase tracking-[0.15em] text-cream disabled:opacity-50"
                    >
                      {actionLoading === "execute" ? (
                        <Loader2 size={12} className="animate-spin" />
                      ) : (
                        <Play size={12} />
                      )}
                      Execute
                    </button>
                  </div>
                  {error && (
                    <p className="mt-6 text-sm text-danger">{error}</p>
                  )}
                  {result && (
                    <pre className="mt-6 max-h-80 overflow-auto border border-border bg-ink p-4 font-mono text-xs text-cream/80">
                      {JSON.stringify(result, null, 2)}
                    </pre>
                  )}
                </div>
              ) : (
                <p className="text-stone">Select a workflow to begin.</p>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-border bg-charcoal py-16 text-cream lg:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <h2 className="font-serif text-3xl tracking-tight">How it works</h2>
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, i) => (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <span className="font-mono text-xs text-accent">{step.num}</span>
                <h3 className="mt-3 font-serif text-xl">{step.title}</h3>
                <p className="mt-2 text-sm text-cream/65">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </PageShell>
  );
}
