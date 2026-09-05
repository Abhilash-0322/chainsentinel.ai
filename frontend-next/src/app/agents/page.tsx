"use client";

import { useEffect, useState } from "react";
import { TerminalShell } from "@/components/ui/TerminalShell";
import { DataPanel } from "@/components/ui/DataPanel";
import { getAgents, chatWithAgent, type Agent } from "@/lib/api";

interface ChatMessage {
  role: "user" | "agent";
  text: string;
}

export default function AgentsPage() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [selected, setSelected] = useState<Agent | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [sessionId, setSessionId] = useState<string | undefined>();
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getAgents()
      .then((data) => {
        setAgents(data.agents);
        if (data.agents.length) setSelected(data.agents[0]);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const selectAgent = (agent: Agent) => {
    setSelected(agent);
    setMessages([]);
    setSessionId(undefined);
    setError(null);
  };

  const sendMessage = async () => {
    if (!selected || !input.trim() || sending) return;
    const msg = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { role: "user", text: msg }]);
    setSending(true);
    setError(null);
    try {
      const res = await chatWithAgent(selected.id, msg, sessionId);
      setSessionId(res.session_id);
      setMessages((prev) => [...prev, { role: "agent", text: res.message }]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Chat failed");
    } finally {
      setSending(false);
    }
  };

  return (
    <TerminalShell title="AI AGENT FLEET" subtitle="6 specialized agents · On-Demand.io powered · multi-model inference">
      {loading ? (
        <p className="loading-text">&gt; initializing agent matrix...</p>
      ) : (
        <div className="grid-2">
          <DataPanel title="Agent Registry">
            <div className="grid-2">
              {agents.map((agent) => (
                <div
                  key={agent.id}
                  className={`agent-card ${selected?.id === agent.id ? "agent-card-active" : ""}`}
                  onClick={() => selectAgent(agent)}
                >
                  <div className="agent-icon">{agent.icon}</div>
                  <div className="agent-name">{agent.name}</div>
                  <div className="agent-desc">{agent.description}</div>
                  {agent.capabilities.slice(0, 3).map((cap) => (
                    <span key={cap} className="cap-tag">
                      {cap}
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </DataPanel>

          <DataPanel title={`Session · ${selected?.name || "—"}`}>
            {error && <p className="error-text">&gt; {error}</p>}
            <div className="chat-log">
              {messages.length === 0 && (
                <p className="loading-text">&gt; agent ready. enter query to begin threat analysis...</p>
              )}
              {messages.map((m, i) => (
                <div key={i} className={`chat-msg chat-${m.role}`}>
                  {m.role === "user" ? `$ operator> ${m.text}` : `$ ${selected?.id}> ${m.text}`}
                </div>
              ))}
            </div>
            <div className="form-group">
              <label className="form-label">Operator Input</label>
              <input
                className="terminal-input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                placeholder="Describe threat vector or paste contract snippet..."
                disabled={!selected || sending}
              />
            </div>
            <button className="btn-terminal" onClick={sendMessage} disabled={!selected || sending || !input.trim()}>
              {sending ? "[ TRANSMITTING... ]" : "[ TRANSMIT ]"}
            </button>
          </DataPanel>
        </div>
      )}
    </TerminalShell>
  );
}
