"use client";

import { ArrowRight, Send, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { endpoints, fallbackAgents } from "@/lib/api";
import type { Agent } from "@/lib/types";
import { Eyebrow, LoadingState, OfflineNotice } from "@/components/UI";

type Message = { from: "agent" | "user"; text: string };
const fallbackMessage = "I’m in fallback mode while the AI service is unavailable. I can still guide a focused review: verify authorization on every privileged function, validate external inputs, and test failure paths before deployment.";

export default function AgentsPage() {
  const [agents, setAgents] = useState<Agent[]>(fallbackAgents);
  const [selected, setSelected] = useState(fallbackAgents[0]);
  const [messages, setMessages] = useState<Message[]>([{ from: "agent", text: "Ready when you are. Give me a contract, a finding, or a threat pattern to investigate." }]);
  const [prompt, setPrompt] = useState("");
  const [sending, setSending] = useState(false);
  const [offline, setOffline] = useState(false);
  useEffect(() => { endpoints.agents().then((data) => { setAgents(data.agents); setSelected(data.agents[0] || fallbackAgents[0]); }).catch(() => setOffline(true)); }, []);
  const select = (agent: Agent) => { setSelected(agent); setMessages([{ from: "agent", text: `${agent.name} online. What should we inspect?` }]); };
  const send = async (event: React.FormEvent) => { event.preventDefault(); if (!prompt.trim() || sending) return; const text = prompt.trim(); setPrompt(""); setMessages((prev) => [...prev, { from: "user", text }]); setSending(true); try { const result = await endpoints.chat(selected.id, text); setMessages((prev) => [...prev, { from: "agent", text: result.message }]); setOffline(Boolean(result.fallback)); } catch { setMessages((prev) => [...prev, { from: "agent", text: fallbackMessage }]); setOffline(true); } finally { setSending(false); } };
  return <AppShell><div className="page-wrap">
    <div className="page-intro"><div><Eyebrow number="03">Ask / AI operators</Eyebrow><h1>Six specialists.<br /><span style={{ color: "var(--orange)" }}>One sharp edge.</span></h1><p>Bring a question, a code sample or a finding. Route it to the operator with the right context and keep a session alive.</p></div><div className="mono dim" style={{ fontSize: 10 }}>POWERED BY ON-DEMAND.IO</div></div>
    {offline && <OfflineNotice>AI credentials are not available. The operator console stays usable in fallback mode with review checklists.</OfflineNotice>}
    <div className="agent-grid">{agents.map((agent) => <button className="agent-card" key={agent.id} onClick={() => select(agent)} style={selected.id === agent.id ? { borderColor: agent.color, boxShadow: `4px 4px ${agent.color}` } : undefined}><span className="agent-symbol" style={{ background: agent.color }}>{agent.icon}</span><h2>{agent.name.replace(/^[^\w]+/, "")}</h2><p>{agent.description}</p><div className="capability-list">{agent.capabilities.map((capability) => <span className="capability" key={capability}>{capability}</span>)}</div></button>)}</div>
    <section className="panel section-gap"><div className="panel-heading"><div><h2>Operator room</h2><p>Selected: <strong>{selected.name}</strong> · context-aware chat with session continuity</p></div><Sparkles size={18} /></div><div className="chat-shell"><div className="agent-roster">{agents.map((agent) => <button className={`roster-button ${selected.id === agent.id ? "roster-selected" : ""}`} key={agent.id} onClick={() => select(agent)}><span className="roster-button-symbol" style={{ background: agent.color }}>{agent.icon}</span><span><strong>{agent.name.replace(/^[^\w]+/, "")}</strong><small>{agent.capabilities[0]}</small></span></button>)}</div><div className="chat-main"><div className="chat-head"><h2>{selected.name}</h2><p>{selected.description}</p></div><div className="chat-messages" aria-live="polite">{messages.map((message, index) => <div className={`chat-bubble chat-bubble-${message.from}`} key={`${message.from}-${index}`}>{message.text}</div>)}{sending && <div className="chat-bubble chat-bubble-agent"><LoadingState label="Thinking" /></div>}</div><form className="chat-input" onSubmit={send}><input className="input" value={prompt} onChange={(event) => setPrompt(event.target.value)} placeholder={`Ask ${selected.name.replace(/^[^\w]+/, "")}…`} aria-label="Message the selected agent" /><button className="button" type="submit" disabled={sending || !prompt.trim()}><Send size={15} /> Send</button></form></div></div></section>
    <div className="section-gap" style={{ display: "flex", justifyContent: "flex-end" }}><button className="text-button" onClick={() => setMessages([{ from: "agent", text: "Try asking: “What should I verify before this reaches mainnet?”" }])}>Need a prompt? Get one <ArrowRight size={14} /></button></div>
  </div></AppShell>;
}
