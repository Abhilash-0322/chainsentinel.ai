"use client";

import { ArrowRight, Boxes, CheckCircle2, Play, Zap } from "lucide-react";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { endpoints } from "@/lib/api";
import type { Workflow } from "@/lib/types";
import { ErrorState, Eyebrow, LoadingState, OfflineNotice, StatusBadge } from "@/components/UI";

const fallbackWorkflow: Workflow = { id: "696abab2c28c63108ddb7dbe", name: "Solana Trading Bot", tagline: "Automated token analysis & swapping", description: "AI-powered token analysis using DEX data, RSI/MACD signals and Raydium execution. Filters for liquidity, FDV and volume before selecting the strongest tokens.", icon: "🤖", accentColor: "#14F195", trigger_type: "activate", steps: [{ agent: "Solscan Wallet Checker", task: "Check wallet for existing tokens", icon: "👛" }, { agent: "Token Filter", task: "Filter by liquidity, FDV, volume", icon: "🔍" }, { agent: "Technical Analyzer", task: "Calculate RSI & MACD signals", icon: "📊" }, { agent: "Token Selector", task: "Select top 2 tokens", icon: "🎯" }, { agent: "Raydium Swapper", task: "Execute multi-token swaps", icon: "⚡" }] };

export default function WorkflowsPage() {
  const [workflows, setWorkflows] = useState<Workflow[]>([fallbackWorkflow]);
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState(false);
  const [running, setRunning] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  useEffect(() => { endpoints.workflows().then((data) => { setWorkflows(data.workflows); setOffline(false); }).catch(() => setOffline(true)).finally(() => setLoading(false)); }, []);
  const execute = async (workflow: Workflow) => { setRunning(workflow.id); setMessage(""); setError(""); try { const result = await endpoints.executeWorkflow(workflow.id); if (result.success) setMessage(result.message || `Workflow ${result.status || "executed"} successfully.`); else setError(result.error || "Workflow did not execute."); } catch (err) { setError(err instanceof Error ? err.message : "Workflow execution failed."); } finally { setRunning(""); } };
  return <AppShell><div className="page-wrap">
    <div className="page-intro"><div><Eyebrow number="05">Automate / workflows</Eyebrow><h1>Turn signal<br /><span style={{ color: "var(--orange)" }}>into motion.</span></h1><p>Launch pre-configured On-Demand.io workflows with clear steps, execution feedback and no mystery buttons.</p></div><StatusBadge tone="info"><Boxes size={12} /> automation layer</StatusBadge></div>
    {offline && <OfflineNotice>Workflow definitions are shown from the local catalog. Execution requires the On-Demand.io API and credentials.</OfflineNotice>}
    {loading ? <div className="panel"><LoadingState label="Loading workflows" /></div> : workflows.map((workflow) => <section className="workflow-card" key={workflow.id}><div className="workflow-header"><div><div className="eyebrow" style={{ color: "#8a8980" }}><span className="eyebrow-number" style={{ background: workflow.accentColor }}>01</span><span>Pre-configured automation</span></div><h2>{workflow.name.replace(/^[^\w]+/, "")}</h2><p>{workflow.description}</p></div><span className="workflow-icon">{workflow.icon}</span></div><div className="workflow-steps">{workflow.steps.map((step, index) => <div className="workflow-step" key={step.agent}><span>{step.icon}</span><strong>{String(index + 1).padStart(2, "0")} / {step.agent}</strong><small>{step.task}</small></div>)}</div><div style={{ display: "flex", alignItems: "center", gap: 18 }}><button className="button" onClick={() => execute(workflow)} disabled={running === workflow.id} style={{ background: workflow.accentColor }}>{running === workflow.id ? "Executing…" : <><Play size={15} /> Execute workflow</>}</button><span className="mono" style={{ color: "#77766f", fontSize: 10 }}>ID / {workflow.id}</span></div></section>)}
    {(message || error) && <div className="section-gap">{message && <div className="execution-message"><CheckCircle2 size={20} /><span>{message}</span></div>}{error && <ErrorState message={error} />}</div>}
    <section className="two-col section-gap"><div className="panel"><div className="panel-heading"><div><h2>Why workflows?</h2><p>Security is an operating rhythm, not a single scan.</p></div><Zap size={18} /></div><div className="panel-body"><ul className="bullet-list"><li>Reduce the distance between a signal and a response.</li><li>Make multi-step operations inspectable before they run.</li><li>Keep humans in the loop with clear execution status.</li></ul></div></div><div className="panel"><div className="panel-heading"><div><h2>Build your own</h2><p>Connect a new workflow through the backend catalog.</p></div><ArrowRight size={18} /></div><div className="panel-body"><p className="dim" style={{ fontSize: 12, lineHeight: 1.6, marginTop: 0 }}>The frontend reads workflow definitions from <span className="mono">GET /api/workflows/</span>, so new automation can land without a redesign.</p></div></div></section>
  </div></AppShell>;
}
