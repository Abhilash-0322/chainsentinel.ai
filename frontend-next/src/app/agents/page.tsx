"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Bot, Loader2, MessageSquare, Users } from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";
import { EditorialHeading } from "@/components/editorial/EditorialHeading";
import { chatWithAgent, listAgents, multiAgentAnalyze } from "@/lib/api";
import type { Agent } from "@/lib/types";
import { cn } from "@/lib/utils";

const DEMO_CODE = `module 0x1::lending_pool {
    public fun borrow(amount: u64): u64 {
        // Reentrancy vulnerability pattern
        let balance = get_balance();
        transfer_funds(amount);
        update_balance(balance - amount);
        amount
    }
}`;

export default function AgentsPage() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [poweredBy, setPoweredBy] = useState("");
  const [selected, setSelected] = useState<Agent | null>(null);
  const [message, setMessage] = useState(
    "Analyze this contract for reentrancy and access control issues."
  );
  const [chatResult, setChatResult] = useState<Record<string, unknown> | null>(
    null
  );
  const [multiResult, setMultiResult] = useState<Record<string, unknown> | null>(
    null
  );
  const [loading, setLoading] = useState(false);
  const [multiLoading, setMultiLoading] = useState(false);

  useEffect(() => {
    listAgents()
      .then((data) => {
        setAgents(data.agents);
        setPoweredBy(data.powered_by);
        if (data.agents.length) setSelected(data.agents[0]);
      })
      .catch(() => {});
  }, []);

  const handleChat = async () => {
    if (!selected || !message.trim()) return;
    setLoading(true);
    setChatResult(null);
    try {
      const result = await chatWithAgent(selected.id, message, {
        code: DEMO_CODE,
        language: "move",
      });
      setChatResult(result as Record<string, unknown>);
    } catch (e) {
      setChatResult({
        success: false,
        message: e instanceof Error ? e.message : "Chat failed",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleMultiAnalyze = async () => {
    setMultiLoading(true);
    setMultiResult(null);
    try {
      const result = await multiAgentAnalyze(DEMO_CODE, "move");
      setMultiResult(result as Record<string, unknown>);
    } catch (e) {
      setMultiResult({
        error: e instanceof Error ? e.message : "Multi-agent analysis failed",
      });
    } finally {
      setMultiLoading(false);
    }
  };

  return (
    <PageShell>
      <section className="border-b border-border py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <EditorialHeading
            chapter="Chapter III — Agents"
            title="A council of specialists."
            subtitle={`${agents.length || 6} AI agents powered by ${poweredBy || "On-Demand.io"}. Each brings domain expertise — security, gas, compliance, DeFi — to collaborative contract analysis.`}
          />
        </div>
      </section>

      <section className="bg-charcoal py-16 text-cream lg:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="flex items-center gap-2 mb-8">
            <Users size={18} className="text-accent" />
            <h2 className="font-serif text-2xl">Agent Roster</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {agents.map((agent, i) => (
              <motion.button
                key={agent.id}
                type="button"
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06 }}
                onClick={() => setSelected(agent)}
                className={cn(
                  "border p-6 text-left transition",
                  selected?.id === agent.id
                    ? "border-accent bg-charcoal-soft"
                    : "border-cream/15 hover:border-cream/30"
                )}
              >
                <Bot size={20} className="text-accent" />
                <p className="mt-4 font-serif text-xl">{agent.name}</p>
                <p className="mt-2 text-sm text-cream/65 line-clamp-2">
                  {agent.description}
                </p>
                {agent.capabilities && (
                  <div className="mt-4 flex flex-wrap gap-1">
                    {agent.capabilities.slice(0, 3).map((cap) => (
                      <span
                        key={cap}
                        className="border border-cream/20 px-2 py-0.5 text-[10px] uppercase tracking-wider text-cream/50"
                      >
                        {cap}
                      </span>
                    ))}
                  </div>
                )}
              </motion.button>
            ))}
            {!agents.length && (
              <p className="text-cream/50">Loading agents from API…</p>
            )}
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="editorial-grid gap-12">
            <div className="col-span-12 lg:col-span-6">
              <div className="flex items-center gap-2 mb-6">
                <MessageSquare size={18} className="text-stone" />
                <h2 className="font-serif text-2xl text-ink">
                  Chat with {selected?.name || "Agent"}
                </h2>
              </div>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={5}
                className="w-full border border-border bg-cream p-4 text-sm focus:outline-none focus:ring-1 focus:ring-accent"
                aria-label="Message to agent"
              />
              <button
                type="button"
                onClick={handleChat}
                disabled={loading || !selected}
                className="mt-4 flex items-center gap-2 bg-ink px-6 py-3 text-xs uppercase tracking-[0.15em] text-cream disabled:opacity-50"
              >
                {loading && <Loader2 size={14} className="animate-spin" />}
                Send to Agent
              </button>
              {chatResult && (
                <div className="mt-6 border border-border p-6">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-stone">
                    Response
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-ink whitespace-pre-wrap">
                    {String(chatResult.message || JSON.stringify(chatResult, null, 2))}
                  </p>
                  {chatResult.agent_name ? (
                    <p className="mt-4 text-xs text-stone">
                      — {String(chatResult.agent_name)}
                      {chatResult.model_used
                        ? ` · ${String(chatResult.model_used)}`
                        : ""}
                    </p>
                  ) : null}
                </div>
              )}
            </div>

            <div className="col-span-12 lg:col-span-6">
              <h2 className="font-serif text-2xl text-ink mb-6">
                Multi-Agent Analysis
              </h2>
              <p className="text-sm text-stone mb-4">
                Orchestrate all agents simultaneously on a shared code sample.
                Each agent contributes its specialized perspective.
              </p>
              <pre className="border border-border bg-ink p-4 font-mono text-xs text-cream/80 overflow-auto max-h-48">
                {DEMO_CODE}
              </pre>
              <button
                type="button"
                onClick={handleMultiAnalyze}
                disabled={multiLoading}
                className="mt-4 flex items-center gap-2 border border-ink px-6 py-3 text-xs uppercase tracking-[0.15em] disabled:opacity-50"
              >
                {multiLoading && <Loader2 size={14} className="animate-spin" />}
                Run Council Analysis
              </button>
              {multiResult && (
                <pre className="mt-6 max-h-96 overflow-auto border border-border bg-cream-dark p-4 font-mono text-xs">
                  {JSON.stringify(multiResult, null, 2)}
                </pre>
              )}
            </div>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
