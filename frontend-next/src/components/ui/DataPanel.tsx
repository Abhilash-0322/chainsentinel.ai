"use client";

interface StatBlockProps {
  label: string;
  value: string | number;
  unit?: string;
  accent?: "green" | "amber" | "red";
}

export function StatBlock({ label, value, unit, accent = "green" }: StatBlockProps) {
  return (
    <div className={`stat-block stat-${accent}`}>
      <div className="stat-label">{label}</div>
      <div className="stat-value">
        {value}
        {unit && <span className="stat-unit">{unit}</span>}
      </div>
    </div>
  );
}

interface DataPanelProps {
  title: string;
  children: React.ReactNode;
  className?: string;
}

export function DataPanel({ title, children, className }: DataPanelProps) {
  return (
    <section className={`data-panel ${className || ""}`}>
      <div className="panel-header">
        <span className="panel-marker">▸</span>
        <h2>{title}</h2>
      </div>
      <div className="panel-body">{children}</div>
    </section>
  );
}

interface SeverityBadgeProps {
  severity: string;
}

export function SeverityBadge({ severity }: SeverityBadgeProps) {
  return <span className={`severity-badge sev-${severity.toLowerCase()}`}>{severity.toUpperCase()}</span>;
}
