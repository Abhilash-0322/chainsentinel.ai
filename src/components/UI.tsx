import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { ArrowUpRight, Check, CircleAlert, CircleDashed, LoaderCircle, Radio, ShieldAlert } from 'lucide-react'
import type { Finding, Severity } from '../types'

export function PageHeader({ eyebrow, title, description, action }: { eyebrow: string; title: string; description: string; action?: ReactNode }) {
  return <div className="page-header"><div><div className="eyebrow"><span className="eyebrow-line" />{eyebrow}</div><h1>{title}</h1><p>{description}</p></div>{action && <div className="header-action">{action}</div>}</div>
}

export function Button({ children, variant = 'primary', className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'ghost' | 'danger' }) {
  return <button className={`button button-${variant} ${className}`} {...props}>{children}</button>
}

export function SeverityBadge({ severity }: { severity: Severity | string }) {
  const safe = severity.toLowerCase()
  return <span className={`severity severity-${safe}`}><span />{safe}</span>
}

export function StatusBadge({ label, tone = 'green' }: { label: string; tone?: 'green' | 'amber' | 'red' | 'neutral' }) {
  return <span className={`status-badge status-${tone}`}><span />{label}</span>
}

export function RiskRing({ score, size = 'large' }: { score: number; size?: 'large' | 'small' }) {
  const radius = size === 'small' ? 27 : 49
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (score / 100) * circumference
  const tone = score >= 80 ? 'red' : score >= 55 ? 'amber' : 'green'
  return <div className={`risk-ring risk-${tone} risk-${size}`}><svg viewBox="0 0 120 120" aria-label={`Risk score ${score} out of 100`}><circle className="ring-track" cx="60" cy="60" r={radius} /><circle className="ring-value" cx="60" cy="60" r={radius} style={{ strokeDasharray: circumference, strokeDashoffset: offset }} /></svg><div><strong>{score}</strong><small>/ 100</small></div></div>
}

export function MetricCard({ label, value, trend, detail, icon }: { label: string; value: string; trend?: string; detail?: string; icon?: ReactNode }) {
  return <div className="metric-card"><div className="metric-head"><span>{label}</span>{icon && <span className="metric-icon">{icon}</span>}</div><div className="metric-value">{value}</div>{trend && <div className={`metric-trend ${trend.startsWith('-') ? 'down' : ''}`}><ArrowUpRight size={13} />{trend}</div>}{detail && <div className="metric-detail">{detail}</div>}</div>
}

export function FindingRow({ finding, expanded, onToggle }: { finding: Finding; expanded: boolean; onToggle: () => void }) {
  return <div className={`finding-row ${expanded ? 'expanded' : ''}`}><button className="finding-main" onClick={onToggle}><div className="finding-severity"><SeverityBadge severity={finding.severity} /></div><div className="finding-copy"><strong>{finding.title}</strong><span>{finding.location || 'Source review'} · {Math.round(finding.confidence * 100)}% confidence</span></div><span className="finding-chevron">⌄</span></button>{expanded && <div className="finding-detail"><p>{finding.description}</p><div className="recommendation"><Check size={14} /><span><strong>Recommended fix</strong>{finding.recommendation}</span></div>{finding.code_snippet && <code>{finding.code_snippet}</code>}</div>}</div>
}

export function LoadingState({ label = 'Querying sentinel…' }: { label?: string }) {
  return <div className="loading-state"><LoaderCircle size={20} className="spin" /><span>{label}</span></div>
}

export function EmptyState({ title, detail, icon = <CircleDashed size={20} /> }: { title: string; detail: string; icon?: ReactNode }) {
  return <div className="empty-state">{icon}<strong>{title}</strong><span>{detail}</span></div>
}

export function ErrorState({ detail }: { detail: string }) {
  return <div className="error-state"><CircleAlert size={17} /><span>{detail}</span></div>
}

export function LiveLabel() {
  return <span className="live-label"><Radio size={12} /> LIVE</span>
}

export function SecuritySignal({ label, value, level }: { label: string; value: string; level: 'good' | 'watch' | 'bad' }) {
  return <div className="security-signal"><div className={`signal-dot signal-${level}`} /><div><span>{label}</span><strong>{value}</strong></div></div>
}

export function ThreatIcon({ severity }: { severity: Severity }) {
  return severity === 'critical' || severity === 'high' ? <ShieldAlert size={16} /> : <CircleAlert size={16} />
}
