"use client";

import { useState, useEffect, useRef } from "react";
import { Navbar } from "@/components/ui/Navbar";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { API_BASE } from "@/lib/api";
import { cn } from "@/lib/utils";
import { Bot, Send, Code2, Users, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Agent {
  id: string;
  name: string;
  description: string;
  icon?: string;
  color?: string;
  capabilities: string[];
}

interface Message {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: string;
  isTyping?: boolean;
}

const FALLBACK_AGENTS: Agent[] = [
  { id: "threat_hunter", name: "Threat Hunter", description: "Real-time blockchain threat detection", capabilities: ["Attack Detection", "Rug Pull Analysis"] },
  { id: "compliance_auditor", name: "Compliance Auditor", description: "Regulatory compliance verification", capabilities: ["SEC Compliance", "AML Check"] },
  { id: "gas_wizard", name: "Gas Wizard", description: "Gas optimization analysis", capabilities: ["Cost Reduction", "Optimization"] },
  { id: "defi_guardian", name: "DeFi Guardian", description: "DeFi protocol security", capabilities: ["Flash Loan Protection", "Oracle Security"] },
  { id: "audit_master", name: "Audit Master", description: "Professional audit reports", capabilities: ["Full Audits", "Severity Rating"] },
  { id: "move_sensei", name: "Move Sensei", description: "Aptos Move language expert", capabilities: ["Resource Analysis", "Move Prover"] },
];

const MODELS = [
  { id: "gpt4o", name: "GPT-4o", badge: "Best" },
  { id: "claude", name: "Claude", badge: "Smart" },
  { id: "grok", name: "Grok", badge: "Fast" },
  { id: "gemini", name: "Gemini", badge: "Quick" },
];

const agentColors: Record<string, string> = {
  threat_hunter: "from-red-500/20 to-orange-500/20",
  compliance_auditor: "from-blue-500/20 to-indigo-500/20",
  gas_wizard: "from-green-500/20 to-emerald-500/20",
  defi_guardian: "from-purple-500/20 to-violet-500/20",
  audit_master: "from-amber-500/20 to-yellow-500/20",
  move_sensei: "from-pink-500/20 to-rose-500/20",
};

export default function AgentsPage() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeAgent, setActiveAgent] = useState<Agent | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [sessionId, setSessionId] = useState<string | undefined>();
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [model, setModel] = useState("gpt4o");
  const [codeContext, setCodeContext] = useState("");
  const [showCode, setShowCode] = useState(false);
  const [multiMode, setMultiMode] = useState(false);
  const [multiResult, setMultiResult] = useState<Record<string, unknown> | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch(`${API_BASE}/api/agents/list`)
      .then((r) => r.json())
      .then((d) => setAgents(d.agents || FALLBACK_AGENTS))
      .catch(() => setAgents(FALLBACK_AGENTS))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const startChat = (agent: Agent) => {
    setActiveAgent(agent);
    setMultiMode(false);
    setMultiResult(null);
    setMessages([
      {
        id: "0",
        role: "system",
        content: `Connected to ${agent.name}. ${agent.description}. How can I help secure your contracts today?`,
        timestamp: new Date().toISOString(),
      },
    ]);
    setSessionId(undefined);
  };

  const sendMessage = async () => {
    if (!input.trim() || !activeAgent || sending) return;
    const userMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    const msg = input;
    setInput("");
    setSending(true);
    setMessages((prev) => [
      ...prev,
      { id: "typing", role: "assistant", content: "", timestamp: new Date().toISOString(), isTyping: true },
    ]);

    try {
      const res = await fetch(`${API_BASE}/api/agents/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          agent_id: activeAgent.id,
          message: msg,
          session_id: sessionId,
          model,
          context: codeContext ? { code: codeContext, language: "move" } : undefined,
        }),
      });
      const data = await res.json();
      if (data.session_id) setSessionId(data.session_id);
      setMessages((prev) => [
        ...prev.filter((m) => m.id !== "typing"),
        {
          id: Date.now().toString(),
          role: "assistant",
          content: data.message || data.error || "No response",
          timestamp: new Date().toISOString(),
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev.filter((m) => m.id !== "typing"),
        { id: Date.now().toString(), role: "assistant", content: "Failed to reach agent. Please try again.", timestamp: new Date().toISOString() },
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
    try {
      const res = await fetch(`${API_BASE}/api/agents/analyze/multi`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: codeContext, language: "move" }),
      });
      setMultiResult(await res.json());
    } catch {
      setMultiResult({ error: "Multi-analysis failed" });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="page-wrapper">
      <Navbar />
      <div className="page-content">
        <div className="mb-8">
          <Badge variant="info" className="mb-3">
            <Bot size={12} className="mr-1 inline" /> AI Agents
          </Badge>
          <h1 className="font-display text-3xl md:text-4xl font-bold mb-2">
            Security Specialist Agents
          </h1>
          <p className="text-slate-400 max-w-2xl">
            Six AI-powered specialists turn raw findings into clear remediation steps.
            Chat individually or run multi-agent analysis.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Agent grid */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-semibold">Select Agent</h3>
              <Button variant="secondary" size="sm" onClick={() => setShowCode(!showCode)} icon={Code2}>
                Code
              </Button>
            </div>

            {showCode && (
              <GlassCard className="p-4">
                <textarea
                  value={codeContext}
                  onChange={(e) => setCodeContext(e.target.value)}
                  placeholder="Paste contract code for context..."
                  className="w-full h-32 bg-black/30 rounded-xl p-3 font-mono text-xs text-slate-300 border border-white/5 focus:outline-none resize-none"
                />
                <Button
                  className="w-full mt-2"
                  size="sm"
                  onClick={runMultiAnalysis}
                  loading={sending && multiMode}
                  icon={Users}
                >
                  Multi-Agent Analysis
                </Button>
              </GlassCard>
            )}

            {loading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="animate-spin text-violet-400" />
              </div>
            ) : (
              <div className="space-y-2">
                {agents.map((agent) => (
                  <button
                    key={agent.id}
                    onClick={() => startChat(agent)}
                    className={cn(
                      "w-full text-left p-4 rounded-xl transition-all",
                      activeAgent?.id === agent.id
                        ? "glass-strong border-violet-500/40"
                        : "glass hover:border-violet-500/20"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={cn(
                          "w-10 h-10 rounded-xl bg-gradient-to-br flex items-center justify-center",
                          agentColors[agent.id] || "from-violet-500/20 to-cyan-500/20"
                        )}
                      >
                        <Bot size={18} className="text-violet-300" />
                      </div>
                      <div>
                        <p className="font-medium text-sm">{agent.name}</p>
                        <p className="text-xs text-slate-500 line-clamp-1">{agent.description}</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              {MODELS.map((m) => (
                <button
                  key={m.id}
                  onClick={() => setModel(m.id)}
                  className={cn(
                    "px-3 py-1 rounded-lg text-xs font-medium transition-all",
                    model === m.id
                      ? "bg-violet-600/30 text-violet-300 border border-violet-500/40"
                      : "text-slate-500 hover:text-white glass"
                  )}
                >
                  {m.name}
                </button>
              ))}
            </div>
          </div>

          {/* Chat */}
          <GlassCard className="p-0 lg:col-span-2 flex flex-col h-[600px] overflow-hidden">
            {multiResult ? (
              <div className="p-6 overflow-y-auto flex-1">
                <h3 className="font-display font-semibold mb-4 flex items-center gap-2">
                  <Users size={18} className="text-violet-400" />
                  Multi-Agent Analysis Results
                </h3>
                <pre className="text-xs text-slate-400 whitespace-pre-wrap">
                  {JSON.stringify(multiResult, null, 2)}
                </pre>
                <Button className="mt-4" variant="secondary" onClick={() => setMultiResult(null)}>
                  Back to Chat
                </Button>
              </div>
            ) : activeAgent ? (
              <>
                <div className="px-6 py-4 border-b border-white/5 flex items-center gap-3">
                  <Bot size={20} className="text-violet-400" />
                  <div>
                    <p className="font-medium">{activeAgent.name}</p>
                    <p className="text-xs text-slate-500">{activeAgent.description}</p>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                  <AnimatePresence>
                    {messages.map((msg) => (
                      <motion.div
                        key={msg.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={cn(
                          "max-w-[85%] p-4 rounded-2xl text-sm",
                          msg.role === "user"
                            ? "ml-auto bg-gradient-to-r from-violet-600/30 to-cyan-600/20 border border-violet-500/20"
                            : msg.role === "system"
                            ? "mx-auto text-center text-slate-500 text-xs glass"
                            : "glass"
                        )}
                      >
                        {msg.isTyping ? (
                          <div className="flex gap-1">
                            {[0, 1, 2].map((i) => (
                              <div
                                key={i}
                                className="w-2 h-2 rounded-full bg-violet-400 animate-bounce"
                                style={{ animationDelay: `${i * 0.15}s` }}
                              />
                            ))}
                          </div>
                        ) : (
                          <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                        )}
                      </motion.div>
                    ))}
                  </AnimatePresence>
                  <div ref={endRef} />
                </div>

                <div className="p-4 border-t border-white/5 flex gap-3">
                  <input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && sendMessage()}
                    placeholder={`Ask ${activeAgent.name}...`}
                    className="flex-1 px-4 py-2.5 rounded-xl bg-black/30 border border-white/10 text-sm focus:border-violet-500/40 focus:outline-none"
                  />
                  <Button onClick={sendMessage} loading={sending} icon={Send}>
                    Send
                  </Button>
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center flex-1 text-slate-500">
                <Bot size={48} className="mb-4 opacity-20" />
                <p className="text-sm">Select an agent to start chatting</p>
              </div>
            )}
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
