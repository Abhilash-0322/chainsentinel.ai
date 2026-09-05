"use client";

import { useEffect, useState } from "react";
import { Bot, Send, Sparkles } from "lucide-react";
import { Agent, api, fallbackAgents } from "@/lib/api";
import { AppShell, Card, CardTitle, Loading, PageHead, Pill } from "@/components/app-shell";

type Message = { role: "user" | "agent"; text: string };
type AgentResponse = { message: string; fallback?: boolean; session_id?: string; model_used?: string };

export default function Agents() {
  const [agents, setAgents] = useState<Agent[]>(fallbackAgents);
  const [selected, setSelected] = useState(fallbackAgents[0]);
  const [message, setMessage] = useState("Give me a concise threat assessment of this protocol.");
  const [messages, setMessages] = useState<Message[]>([]);
  const [busy, setBusy] = useState(false);
  useEffect(() => { api<{ agents: Agent[] }>("/api/agents/list").then((data) => { if (data.agents?.length) { setAgents(data.agents); setSelected(data.agents[0]); } }).catch(() => undefined); }, []);
  const ask = async () => { if (!message.trim()) return; const prompt = message; setMessage(""); setMessages((current) => [...current, { role: "user", text: prompt }]); setBusy(true); try { const result = await api<AgentResponse>("/api/agents/chat", { method: "POST", body: JSON.stringify({ agent_id: selected.id, message: prompt, model: "gpt4o" }) }); setMessages((current) => [...current, { role: "agent", text: result.message || "The agent returned no message." }]); } catch (error) { setMessages((current) => [...current, { role: "agent", text: error instanceof Error ? `Fallback channel: ${error.message}. Review the specialist checklist and retry when the AI service is available.` : "The specialist is offline." }]); } finally { setBusy(false); } };
  return <AppShell><PageHead eyebrow="Agent network / 03" title={<>A specialist for<br /><span className="gradient-text">every angle.</span></>} description="Six focused agents turn one question into an expert response — from attack paths to regulation to Move resource safety." /><div className="agent-grid">{agents.map((agent) => <button key={agent.id} className="card agent-card" onClick={() => setSelected(agent)} style={{ textAlign: "left", borderColor: selected.id === agent.id ? agent.color : undefined }}><div className="agent-icon" style={{ color: agent.color }}>{agent.icon}</div><h3>{agent.name}</h3><p className="subtle">{agent.description}</p><div className="capabilities">{agent.capabilities.slice(0, 3).map((capability) => <span key={capability}>{capability}</span>)}</div></button>)}</div>
    <div className="workspace-grid" style={{ marginTop: 14 }}><Card><CardTitle title={`${selected.icon} ${selected.name} / conversation`} meta={<Pill tone="safe"><Sparkles size={11} style={{ marginRight: 4 }} />context ready</Pill>} /><div className="terminal">{messages.length === 0 && <><span className="prompt">sentinel@mesh:~$</span> Specialist session ready.<br />Ask about a contract, transaction, or policy decision.</>}{messages.map((item, index) => <div className={`chat-message ${item.role}`} key={`${item.role}-${index}`}><strong>{item.role === "user" ? "you" : selected.name}</strong><br />{item.text}</div>)}{busy && <div className="chat-message agent"><Loading /></div>}</div><div style={{ display: "flex", gap: 8, marginTop: 12 }}><input className="input" aria-label="Message the selected agent" value={message} onChange={(event) => setMessage(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") void ask(); }} placeholder="Ask for a concrete review…" /><button className="button primary" onClick={() => void ask()} disabled={busy}><Send size={15} /></button></div></Card><Card><CardTitle title="Agent brief" meta={<Bot size={17} color={selected.color} />} /><div className="mono subtle" style={{ lineHeight: 2 }}>{selected.capabilities.map((capability, index) => <div key={capability}><span style={{ color: selected.color }}>0{index + 1}</span> / {capability}</div>)}</div><div className="mini-line" /><p className="subtle">Responses can use contract code, vulnerability reports, transaction data, or a contract address as context. Send the question from the relevant workspace when you want a deeper review.</p></Card></div>
  </AppShell>;
}
