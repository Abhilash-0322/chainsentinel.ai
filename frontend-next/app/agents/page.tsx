"use client";

import { useEffect, useRef, useState } from "react";
import { Bot, MessageSquare, Send, Sparkles, Users } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { EmptyState, LoadingPulse, Panel } from "@/components/Panel";
import {
  chatWithAgent,
  getAgents,
  multiAgentAnalyze,
  type AgentInfo,
} from "@/lib/api";
import { cn } from "@/lib/utils";

interface Message {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: string;
}

const FALLBACK_AGENTS: AgentInfo[] = [
  {
    id: "threat_hunter",
    name: "Threat Hunter",
    description: "Real-time attack pattern detection and exploit forensics.",
    color: "#fb7185",
    capabilities: ["Rug pull analysis", "Flash loan detection"],
  },
  {
    id: "compliance_auditor",
    name: "Compliance Auditor",
    description: "Regulatory alignment for SEC, AML, and travel rule contexts.",
    color: "#60a5fa",
    capabilities: ["Policy mapping", "Sanctions screening"],
  },
  {
    id: "gas_wizard",
    name: "Gas Wizard",
    description: "Optimization paths for compute-heavy contract operations.",
    color: "#34d399",
    capabilities: ["Cost reduction", "Storage layout"],
  },
  {
    id: "defi_guardian",
    name: "DeFi Guardian",
    description: "Protocol-level risk for lending, AMM, and oracle dependencies.",
    color: "#c084fc",
    capabilities: ["Oracle security", "Liquidity risk"],
  },
  {
    id: "audit_master",
    name: "Audit Master",
    description: "Structured audit narratives with severity calibration.",
    color: "#fbbf24",
    capabilities: ["Executive summaries", "Finding taxonomy"],
  },
  {
    id: "move_sensei",
    name: "Move Sensei",
    description: "Aptos Move resource safety and prover-aligned guidance.",
    color: "#f472b6",
    capabilities: ["Resource analysis", "Ability constraints"],
  },
];

const MODELS = [
  { id: "gpt4o", label: "GPT-4o" },
  { id: "claude", label: "Claude" },
  { id: "grok", label: "Grok" },
  { id: "gemini", label: "Gemini" },
];

export default function AgentsPage() {
  const [agents, setAgents] = useState<AgentInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeAgent, setActiveAgent] = useState<AgentInfo | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [sessionId, setSessionId] = useState<string>();
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [model, setModel] = useState("gpt4o");
  const [codeContext, setCodeContext] = useState("");
  const [multiMode, setMultiMode] = useState(false);
  const [multiResult, setMultiResult] = useState<Record<string, unknown> | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    getAgents()
      .then((data) => setAgents(data.agents?.length ? data.agents : FALLBACK_AGENTS))
      .catch(() => setAgents(FALLBACK_AGENTS))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, multiResult]);

  const selectAgent = (agent: AgentInfo) => {
    setActiveAgent(agent);
    setMultiMode(false);
    setMultiResult(null);
    setMessages([
      {
        id: "welcome",
        role: "system",
        content: `Channel open with ${agent.name}. ${agent.description}`,
        timestamp: new Date().toISOString(),
      },
    ]);
    setSessionId(undefined);
  };

  const sendMessage = async () => {
    if (!activeAgent || !input.trim() || sending) return;
    const userMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input.trim(),
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setSending(true);
    try {
      const res = await chatWithAgent({
        agent_id: activeAgent.id,
        message: userMsg.content,
        context: codeContext || undefined,
        session_id: sessionId,
        model,
      });
      if (res.session_id) setSessionId(res.session_id);
      setMessages((prev) => [
        ...prev,
        {
          id: `${Date.now()}-assistant`,
          role: "assistant",
          content: res.message || "No response received.",
          timestamp: res.timestamp || new Date().toISOString(),
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `${Date.now()}-err`,
          role: "assistant",
          content: "Transmission failed. Verify backend connectivity and try again.",
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const runMultiAnalysis = async () => {
    if (!codeContext.trim()) return;
    setMultiMode(true);
    setActiveAgent(null);
    setSending(true);
    setMultiResult(null);
    try {
      const res = await multiAgentAnalyze({ code: codeContext, language: "move" });
      setMultiResult(res);
    } catch {
      setMultiResult({ error: "Multi-agent analysis failed." });
    } finally {
      setSending(false);
    }
  };

  return (
    <PageShell
      eyebrow="AI Constellation"
      title="Specialist Agents"
      subtitle="Six security minds — each tuned for a distinct threat surface. Open a channel, attach contract context, and receive actionable intelligence."
    >
      <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
        <div className="space-y-4">
          <Panel title="Agent Directory">
            {loading ? (
              <LoadingPulse label="Aligning agent orbits…" />
            ) : (
              <div className="space-y-2">
                {agents.map((agent) => (
                  <button
                    key={agent.id}
                    type="button"
                    onClick={() => selectAgent(agent)}
                    className={cn(
                      "w-full rounded-xl border p-4 text-left transition",
                      activeAgent?.id === agent.id && !multiMode
                        ? "border-[var(--obs-cyan)]/40 bg-[var(--obs-cyan)]/10"
                        : "border-[var(--obs-border)] hover:border-[var(--obs-gold)]/30"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/5"
                        style={{ color: agent.color || "var(--obs-gold)" }}
                      >
                        <Bot className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="font-medium text-white">{agent.name}</p>
                        <p className="line-clamp-2 text-xs text-[var(--obs-muted)]">
                          {agent.description}
                        </p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </Panel>

          <Panel title="Contract Context">
            <textarea
              value={codeContext}
              onChange={(e) => setCodeContext(e.target.value)}
              placeholder="Optional: paste contract code for grounded analysis…"
              className="min-h-[140px] w-full rounded-xl border border-[var(--obs-border)] bg-[#020617]/70 p-3 font-mono text-xs text-[var(--obs-cyan)] outline-none"
            />
            <button
              type="button"
              onClick={runMultiAnalysis}
              disabled={sending || !codeContext.trim()}
              className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--obs-gold)]/30 bg-[var(--obs-gold)]/10 px-4 py-3 text-sm text-[var(--obs-gold-soft)] disabled:opacity-50"
            >
              <Users className="h-4 w-4" />
              Multi-Agent Council
            </button>
          </Panel>
        </div>

        <Panel
          title={multiMode ? "Council Deliberation" : activeAgent ? activeAgent.name : "Communications Bay"}
          action={
            !multiMode && activeAgent && (
              <select
                value={model}
                onChange={(e) => setModel(e.target.value)}
                className="rounded-lg border border-[var(--obs-border)] bg-[#020617]/70 px-3 py-2 text-xs text-white outline-none"
              >
                {MODELS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </select>
            )
          }
        >
          {multiMode ? (
            <div className="min-h-[480px]">
              {sending && <LoadingPulse label="Agents conferring across threat models…" />}
              {!sending && multiResult && (
                <pre className="max-h-[560px] overflow-auto rounded-xl border border-[var(--obs-border)] bg-black/30 p-4 text-xs text-[var(--obs-muted)]">
                  {JSON.stringify(multiResult, null, 2)}
                </pre>
              )}
            </div>
          ) : !activeAgent ? (
            <EmptyState
              icon={<MessageSquare className="h-6 w-6" />}
              title="Select an agent"
              description="Choose a specialist from the directory to open a secure comms channel."
            />
          ) : (
            <>
              <div className="mb-4 max-h-[480px] space-y-3 overflow-y-auto pr-1">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={cn(
                      "rounded-2xl px-4 py-3 text-sm leading-relaxed",
                      msg.role === "user"
                        ? "ml-8 bg-[var(--obs-cyan)]/10 text-white"
                        : msg.role === "assistant"
                          ? "mr-8 border border-[var(--obs-border)] bg-white/[0.03] text-[var(--obs-muted)]"
                          : "border border-[var(--obs-gold)]/20 bg-[var(--obs-gold)]/5 text-[var(--obs-gold-soft)]"
                    )}
                  >
                    {msg.content}
                  </div>
                ))}
                {sending && (
                  <div className="mr-8 flex items-center gap-2 text-sm text-[var(--obs-muted)]">
                    <Sparkles className="h-4 w-4 animate-pulse text-[var(--obs-cyan)]" />
                    Agent composing response…
                  </div>
                )}
                <div ref={endRef} />
              </div>

              <div className="flex gap-3 border-t border-[var(--obs-border)] pt-4">
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && sendMessage()}
                  placeholder={`Message ${activeAgent.name}…`}
                  className="flex-1 rounded-xl border border-[var(--obs-border)] bg-[#020617]/70 px-4 py-3 text-sm outline-none focus:border-[var(--obs-cyan)]/40"
                />
                <button
                  type="button"
                  onClick={sendMessage}
                  disabled={sending || !input.trim()}
                  className="inline-flex items-center justify-center rounded-xl bg-[var(--obs-gold)] px-4 text-[#0a0f1a] disabled:opacity-50"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>
            </>
          )}
        </Panel>
      </div>
    </PageShell>
  );
}
