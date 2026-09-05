import { Activity, ArrowUpRight, BellRing, Bot, Box, FileWarning, RefreshCw, ShieldCheck, Waypoints } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { getAgents, getHealth, getMonitorStatus, getPolicies } from '../api'
import { mockTransactions } from '../mock'
import type { Health, PageId, Policy, Transaction } from '../types'
import { Button, LiveLabel, MetricCard, PageHeader, RiskRing, SecuritySignal, SeverityBadge, StatusBadge } from '../components/UI'

export function Dashboard({ onNavigate, onOffline }: { onNavigate: (page: PageId) => void; onOffline: (offline: boolean) => void }) {
  const [health, setHealth] = useState<Health | null>(null)
  const [transactions, setTransactions] = useState<Transaction[]>(mockTransactions)
  const [policies, setPolicies] = useState<Policy[]>([])
  const [agentCount, setAgentCount] = useState(6)
  const [refreshing, setRefreshing] = useState(false)

  const load = useCallback(async () => {
    setRefreshing(true)
    const [healthResponse, monitorResponse, policiesResponse, agentsResponse] = await Promise.all([getHealth(), getMonitorStatus(), getPolicies(), getAgents()])
    setHealth(healthResponse.data)
    setTransactions(mockTransactions)
    setPolicies(policiesResponse.data)
    setAgentCount(agentsResponse.data.length)
    onOffline(healthResponse.offline || monitorResponse.offline || policiesResponse.offline || agentsResponse.offline)
    setRefreshing(false)
  }, [onOffline])
  useEffect(() => { void load() }, [load])

  return <div className="dashboard page-container">
    <PageHeader eyebrow="Command center / overview" title="Good evening, Abhilash." description="Here is the security posture across your monitored surfaces." action={<Button variant="secondary" onClick={() => void load()} disabled={refreshing}><RefreshCw size={15} className={refreshing ? 'spin' : ''} /> Refresh state</Button>} />
    <div className="command-banner"><div className="banner-signal"><span className="pulse-marker" /><span>Sentinel is watching</span></div><div className="banner-copy"><strong>3 surfaces need attention.</strong><span>Last evaluated 42 seconds ago across source, policy, and transaction streams.</span></div><button onClick={() => onNavigate('transactions')}>View events <ArrowUpRight size={14} /></button></div>
    <div className="metrics-grid"><MetricCard label="Risk posture" value="HIGH" trend="+4.2%" detail="vs. previous 24h" icon={<ShieldCheck size={17} />} /><MetricCard label="Transactions watched" value="18.4K" trend="+12.8%" detail="across 2 addresses" icon={<Activity size={17} />} /><MetricCard label="Open findings" value="07" trend="-18.4%" detail="2 critical · 3 high" icon={<FileWarning size={17} />} /><MetricCard label="Active agents" value={String(agentCount).padStart(2, '0')} detail="ready for analysis" icon={<Bot size={17} />} /></div>
    <div className="dashboard-grid">
      <section className="panel posture-panel"><div className="panel-heading"><div><span className="panel-kicker">SECURITY POSTURE</span><h2>Operational risk</h2></div><StatusBadge label="elevated" tone="amber" /></div><div className="posture-main"><RiskRing score={72} /><div className="posture-copy"><strong>Elevated, with clear next steps.</strong><p>Two critical findings in the latest contract scan are driving the current score. Policy controls remain active.</p><button className="inline-link" onClick={() => onNavigate('scanner')}>Open latest scan <ArrowUpRight size={13} /></button></div></div><div className="signal-grid"><SecuritySignal label="Contract analysis" value="2 findings" level="watch" /><SecuritySignal label="Policy engine" value={`${policies.filter((p) => p.enabled).length || 3} controls active`} level="good" /><SecuritySignal label="Transaction stream" value="No anomalies" level="good" /></div></section>
      <section className="panel feed-panel"><div className="panel-heading"><div><span className="panel-kicker">EVENT STREAM</span><h2>Latest signals</h2></div><LiveLabel /></div><div className="activity-feed">{transactions.slice(0, 4).map((tx, index) => <div className="activity-row" key={tx.hash}><div className={`activity-marker ${tx.success ? 'green' : 'red'}`}><Activity size={13} /></div><div className="activity-copy"><strong>{tx.success ? 'Transaction confirmed' : 'Transaction reverted'}</strong><span>{tx.hash} · {tx.sender}</span></div><span className="activity-time">{index + 3}m</span></div>)}</div><button className="panel-link" onClick={() => onNavigate('transactions')}>Open transaction stream <ArrowUpRight size={13} /></button></section>
    </div>
    <div className="dashboard-grid lower">
      <section className="panel watch-panel"><div className="panel-heading"><div><span className="panel-kicker">MONITORING</span><h2>Protected surfaces</h2></div><button className="icon-button"><Waypoints size={16} /></button></div><div className="surface-row"><div className="surface-icon"><Box size={17} /></div><div><strong>0x8b4c…91e2</strong><span>Aptos / account</span></div><StatusBadge label="protected" tone="green" /><span className="surface-events">12.8K events</span></div><div className="surface-row"><div className="surface-icon"><FileWarning size={17} /></div><div><strong>vault.move</strong><span>Source / latest scan</span></div><SeverityBadge severity="high" /><span className="surface-events">2 open</span></div><button className="panel-link" onClick={() => onNavigate('scanner')}>Add a surface <ArrowUpRight size={13} /></button></section>
      <section className="panel actions-panel"><div className="panel-heading"><div><span className="panel-kicker">QUICK ACTIONS</span><h2>Move with intent</h2></div><BellRing size={16} className="panel-muted" /></div><button onClick={() => onNavigate('scanner')}><FileWarning size={16} /><span><strong>Scan a contract</strong><small>Move, Solidity, or Rust source</small></span><ArrowUpRight size={14} /></button><button onClick={() => onNavigate('agents')}><Bot size={16} /><span><strong>Ask an agent</strong><small>Get a focused security read</small></span><ArrowUpRight size={14} /></button><button onClick={() => onNavigate('compliance')}><ShieldCheck size={16} /><span><strong>Run a policy check</strong><small>Validate a transaction payload</small></span><ArrowUpRight size={14} /></button></section>
    </div>
    <div className="dashboard-footer-note"><span className="pulse-marker" /> {health?.aptos_network || 'testnet'} node · AI analysis {health?.ai_enabled ? 'enabled' : 'available when configured'} · telemetry stays in your workspace</div>
  </div>
}
