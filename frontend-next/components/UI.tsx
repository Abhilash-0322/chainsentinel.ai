import { AlertTriangle, ArrowUpRight, Check, CircleHelp, LoaderCircle, ShieldAlert } from "lucide-react";
import type { RiskLevel, Severity } from "@/lib/types";

export function Eyebrow({ children, number }: { children: React.ReactNode; number?: string }) {
  return <div className="eyebrow">{number && <span className="eyebrow-number">{number}</span>}<span>{children}</span></div>;
}

export function PageIntro({ eyebrow, title, description, action }: { eyebrow: string; title: React.ReactNode; description: string; action?: React.ReactNode }) {
  return <div className="page-intro"><div><Eyebrow>{eyebrow}</Eyebrow><h1>{title}</h1><p>{description}</p></div>{action && <div className="intro-action">{action}</div>}</div>;
}

export function StatusBadge({ children, tone = "neutral" }: { children: React.ReactNode; tone?: "neutral" | "success" | "warning" | "danger" | "info" }) {
  return <span className={`status-badge status-${tone}`}><span className="badge-dot" />{children}</span>;
}

export function SeverityBadge({ severity }: { severity: string }) {
  const normalized = severity.toLowerCase() as Severity;
  return <span className={`severity-badge severity-${normalized}`}>{normalized}</span>;
}

export function RiskRing({ score, level, size = "large" }: { score: number; level?: string; size?: "small" | "large" }) {
  const safeScore = Math.max(0, Math.min(100, score));
  return <div className={`risk-ring risk-ring-${size} risk-${(level || "medium").toLowerCase()}`} style={{ "--score": `${safeScore * 3.6}deg` } as React.CSSProperties}>
    <div className="risk-ring-inner"><strong>{safeScore}</strong><span>RISK</span></div>
  </div>;
}

export function RiskLabel({ level }: { level: RiskLevel | string }) {
  return <span className={`risk-label risk-label-${level.toLowerCase()}`}><span className="badge-dot" />{level}</span>;
}

export function StatCard({ label, value, detail, tone = "default", icon, trend }: { label: string; value: string; detail?: string; tone?: string; icon?: React.ReactNode; trend?: string }) {
  return <div className={`stat-card stat-${tone}`}><div className="stat-top"><span className="stat-label">{label}</span>{icon && <span className="stat-icon">{icon}</span>}</div><div className="stat-value">{value}</div>{detail && <div className="stat-detail">{trend && <span className={trend.startsWith("-") ? "trend-negative" : "trend-positive"}>{trend}</span>}{detail}</div>}</div>;
}

export function LoadingState({ label = "Loading signal" }: { label?: string }) {
  return <div className="loading-state"><LoaderCircle className="spin" size={21} /><span>{label}…</span></div>;
}

export function EmptyState({ title, description, action }: { title: string; description: string; action?: React.ReactNode }) {
  return <div className="empty-state"><CircleHelp size={25} /><h3>{title}</h3><p>{description}</p>{action}</div>;
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return <div className="error-state"><AlertTriangle size={20} /><div><strong>Signal unavailable</strong><p>{message}</p>{onRetry && <button className="text-button" onClick={onRetry}>Retry connection <ArrowUpRight size={14} /></button>}</div></div>;
}

export function OfflineNotice({ children = "Showing local demo data — connect the API to see live signals." }: { children?: React.ReactNode }) {
  return <div className="offline-notice"><ShieldAlert size={16} /> <span>{children}</span></div>;
}

export function CopyButton({ value }: { value: string }) {
  return <button className="copy-button" aria-label="Copy value" onClick={() => navigator.clipboard?.writeText(value)}><Check size={13} /></button>;
}
