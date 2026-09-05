import { cn } from "@/lib/utils";
import { ReactNode } from "react";

interface PanelProps {
  children: ReactNode;
  className?: string;
  title?: string;
  action?: ReactNode;
}

export function Panel({ children, className, title, action }: PanelProps) {
  return (
    <section className={cn("glass-panel rounded-2xl p-5 sm:p-6", className)}>
      {(title || action) && (
        <div className="mb-5 flex items-center justify-between gap-4">
          {title && (
            <h2 className="font-[family-name:var(--font-cinzel)] text-lg font-medium text-white">
              {title}
            </h2>
          )}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function StatCard({
  label,
  value,
  hint,
  tone = "default",
}: {
  label: string;
  value: string | number;
  hint?: string;
  tone?: "default" | "gold" | "cyan" | "danger" | "success";
}) {
  const tones = {
    default: "border-[var(--obs-border)]",
    gold: "border-[var(--obs-gold)]/30 bg-[var(--obs-gold)]/5",
    cyan: "border-[var(--obs-cyan)]/30 bg-[var(--obs-cyan)]/5",
    danger: "border-[var(--obs-danger)]/30 bg-[var(--obs-danger)]/5",
    success: "border-[var(--obs-success)]/30 bg-[var(--obs-success)]/5",
  };

  return (
    <div className={cn("glass-panel rounded-2xl border p-5", tones[tone])}>
      <p className="text-xs uppercase tracking-[0.18em] text-[var(--obs-muted)]">{label}</p>
      <p className="mt-2 font-[family-name:var(--font-cinzel)] text-3xl font-semibold text-white">
        {value}
      </p>
      {hint && <p className="mt-2 text-sm text-[var(--obs-muted)]">{hint}</p>}
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
}: {
  icon: ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--obs-border)] px-6 py-16 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--obs-border)] bg-white/5 text-[var(--obs-cyan)]">
        {icon}
      </div>
      <h3 className="font-[family-name:var(--font-cinzel)] text-xl text-white">{title}</h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-[var(--obs-muted)]">
        {description}
      </p>
    </div>
  );
}

export function LoadingPulse({ label = "Scanning the void…" }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-16">
      <div className="relative flex h-16 w-16 items-center justify-center">
        <span className="absolute inset-0 rounded-full border border-[var(--obs-cyan)]/30" />
        <span
          className="absolute inset-0 rounded-full border border-[var(--obs-cyan)]"
          style={{ animation: "pulse-ring 1.8s ease-out infinite" }}
        />
        <span className="h-2 w-2 rounded-full bg-[var(--obs-cyan)]" />
      </div>
      <p className="text-sm text-[var(--obs-muted)]">{label}</p>
    </div>
  );
}
