import { ArrowUpRight, Bot, BrainCircuit, ChevronRight, Clock3, Code2, Send, Sparkles, UserRound } from 'lucide-react'
import { useEffect, useState } from 'react'
import { chatWithAgent, getAgents } from '../api'
import { mockAgents } from '../mock'
import type { Agent } from '../types'
import { LoadingState, PageHeader } from '../components/UI'

interface ChatMessage { role: 'agent' | 'user'; text: string; time: string }

export function Agents({ onOffline }: { onOffline: (offline: boolean) => void }) {
  const [agents, setAgents] = useState<Agent[]>(mockAgents)
  const [selected, setSelected] = useState<Agent>(mockAgents[0])
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([{ role: 'agent', text: 'Threat surface ready. Give me a contract, an address, or a question about the attack path you are worried about.', time: 'now' }])
  useEffect(() => { void getAgents().then((response) => { setAgents(response.data); setSelected(response.data[0] || mockAgents[0]); onOffline(response.offline) }) }, [onOffline])
  const send = async () => {
    if (!message.trim() || sending) return
    const current = message.trim(); setMessage(''); setMessages((items) => [...items, { role: 'user', text: current, time: 'now' }]); setSending(true)
    const response = await chatWithAgent(selected.id, current, { surface: 'agent_console' })
    setMessages((items) => [...items, { role: 'agent', text: response.message, time: 'now' }]); onOffline(response.offline); setSending(false)
  }
  return <div className="page-container agents-page"><PageHeader eyebrow="Augment / agent network" title="Ask the specialist." description="Six focused agents, one shared context. Start with a question and pull in the right security lens." action={<div className="header-chip"><Sparkles size={14} /> powered by on-demand.io</div>} />
    <div className="agent-layout"><aside className="agent-list panel"><div className="panel-heading"><div><span className="panel-kicker">SPECIALISTS / 06</span><h2>Agent roster</h2></div><Bot size={17} className="panel-muted" /></div>{agents.map((agent) => <button className={`agent-list-item ${selected.id === agent.id ? 'active' : ''}`} key={agent.id} onClick={() => { setSelected(agent); setMessages([{ role: 'agent', text: `${agent.name} online. What should I inspect?`, time: 'now' }]) }}><span className="agent-avatar" style={{ background: agent.color }}>{agent.name.split(' ').map((word) => word[0]).join('')}</span><span><strong>{agent.name}</strong><small>{agent.description}</small></span><ChevronRight size={14} /></button>)}</aside>
      <section className="agent-console panel"><div className="agent-console-head"><div className="selected-agent"><span className="agent-avatar large" style={{ background: selected.color }}>{selected.name.split(' ').map((word) => word[0]).join('')}</span><div><span className="panel-kicker">ACTIVE SPECIALIST</span><h2>{selected.name}</h2><span className="agent-online"><span className="status-dot" /> available now</span></div></div><div className="model-pill"><BrainCircuit size={14} /> GPT-4o <ChevronRight size={13} /></div></div><div className="agent-capabilities">{selected.capabilities.map((capability) => <span key={capability}>{capability}</span>)}</div><div className="chat-history">{messages.map((item, index) => <div className={`chat-message ${item.role}`} key={`${item.time}-${index}`}>{item.role === 'agent' ? <span className="chat-avatar"><Bot size={14} /></span> : <span className="chat-avatar user"><UserRound size={14} /></span>}<div><div className="chat-meta"><strong>{item.role === 'agent' ? selected.name : 'You'}</strong><span>{item.time}</span></div><p>{item.text}</p></div></div>)}{sending && <div className="chat-message agent"><span className="chat-avatar"><Bot size={14} /></span><LoadingState label="Agent is reasoning…" /></div>}</div><div className="suggested-prompts"><span>Try asking</span><button onClick={() => setMessage('Find the most exploitable authorization gap in this contract.')}>“Find my biggest risk”</button><button onClick={() => setMessage('Turn the latest findings into remediation steps.')}>“Make it actionable”</button><button onClick={() => setMessage('What should I verify before mainnet deployment?')}>“Preflight checklist”</button></div><div className="chat-input"><Code2 size={16} /><input value={message} onChange={(event) => setMessage(event.target.value)} onKeyDown={(event) => event.key === 'Enter' && void send()} placeholder={`Ask ${selected.name} anything…`} /><button onClick={() => void send()} disabled={!message.trim() || sending}><Send size={16} /></button></div><div className="chat-note"><Clock3 size={12} /> Context is scoped to this session · do not send private keys</div></section>
    </div>
    <section className="agent-capability-strip"><div><span className="panel-kicker">AGENTIC SECURITY ANALYSIS</span><h2>Every question ends in a next action.</h2></div><div className="capability-points"><span><strong>01</strong>Find the path</span><span><strong>02</strong>Explain the impact</span><span><strong>03</strong>Prioritize the fix</span></div><button onClick={() => setMessage('Run a complete pre-deployment review.')}>Run preflight <ArrowUpRight size={14} /></button></section>
  </div>
}
