import { ArrowRight, CheckCircle2, GitBranch, LoaderCircle, Play, RotateCw, Workflow as WorkflowIcon, Zap } from 'lucide-react'
import { useEffect, useState } from 'react'
import { executeWorkflow, getWorkflows } from '../api'
import { mockWorkflows } from '../mock'
import type { Workflow } from '../types'
import { Button, PageHeader, StatusBadge } from '../components/UI'

export function Workflows({ onOffline }: { onOffline: (offline: boolean) => void }) {
  const [workflows, setWorkflows] = useState<Workflow[]>(mockWorkflows)
  const [running, setRunning] = useState<string | null>(null)
  const [message, setMessage] = useState('')
  useEffect(() => { void getWorkflows().then((response) => { setWorkflows(response.data); onOffline(response.offline) }) }, [onOffline])
  const run = async (workflow: Workflow) => {
    setRunning(workflow.id); setMessage('')
    const response = await executeWorkflow(workflow.id)
    onOffline(response.offline); setMessage(response.message || (response.success ? `${workflow.name} accepted for execution.` : 'Workflow could not be queued.')); setRunning(null)
  }
  return <div className="page-container workflows-page"><PageHeader eyebrow="Automate / workflow runbooks" title="Turn signals into motion." description="Pre-configured workflows connect analysis to action. See what will run, then activate with one deliberate click." action={<div className="header-chip"><Zap size={14} /> {workflows.length} runbooks available</div>} />
    {message && <div className="toast-message"><CheckCircle2 size={16} />{message}</div>}
    <div className="workflow-feature"><div className="workflow-feature-copy"><span className="panel-kicker">FEATURED RUNBOOK / SOLANA</span><h2>Trading signal runner</h2><p>Analyze wallet positions, filter liquidity, evaluate RSI + MACD, then route the strongest signals through Raydium.</p><div className="workflow-meta"><span><GitBranch size={14} /> on-demand.io</span><span><RotateCw size={14} /> HTTP trigger</span><span><StatusBadge label="ready" /></span></div><Button onClick={() => { const workflow = workflows.find((item) => item.key === 'solana_trading_bot') || workflows[0]; if (workflow) void run(workflow) }} disabled={Boolean(running)}><Play size={14} /> {running ? 'Queueing…' : 'Execute runbook'} <ArrowRight size={14} /></Button></div><div className="workflow-graph"><div className="graph-label">EXECUTION PLAN</div>{['Inspect wallet', 'Filter liquidity', 'Run indicators', 'Execute swap'].map((step, index) => <div className="graph-step" key={step}><span>{String(index + 1).padStart(2, '0')}</span><strong>{step}</strong>{index < 3 && <i />}</div>)}</div></div>
    <div className="workflow-grid">{workflows.map((workflow) => <article className="workflow-card panel" key={workflow.id}><div className="workflow-card-head"><div className="workflow-symbol"><WorkflowIcon size={18} /></div><StatusBadge label={workflow.status || 'ready'} tone="green" /></div><span className="panel-kicker">{workflow.chain || 'MULTI-CHAIN'} / WORKFLOW</span><h2>{workflow.name}</h2><p>{workflow.description}</p><div className="workflow-steps">{(workflow.steps || []).map((step, index) => <span key={step}><b>{index + 1}</b>{step}</span>)}</div><button className="workflow-run" onClick={() => void run(workflow)} disabled={Boolean(running)}>{running === workflow.id ? <LoaderCircle size={14} className="spin" /> : <Play size={14} />} {running === workflow.id ? 'Starting' : 'Run workflow'}<ArrowRight size={14} /></button></article>)}</div>
    <div className="workflow-foot"><span><span className="pulse-marker" /> Workflows are activated through your configured on-demand.io workspace.</span><span>Review permissions before execution.</span></div>
  </div>
}
