import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(value: number, compact = false): string {
  if (compact) {
    if (value >= 1e12) return `$${(value / 1e12).toFixed(2)}T`;
    if (value >= 1e9) return `$${(value / 1e9).toFixed(2)}B`;
    if (value >= 1e6) return `$${(value / 1e6).toFixed(2)}M`;
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: value < 1 ? 6 : 2,
  }).format(value);
}

export function truncateHash(hash: string, start = 6, end = 4): string {
  if (hash.length <= start + end) return hash;
  return `${hash.slice(0, start)}…${hash.slice(-end)}`;
}

export function severityColor(severity: string): string {
  const s = severity.toLowerCase();
  if (s === "critical") return "text-red-400 bg-red-500/10 border-red-500/30";
  if (s === "high") return "text-orange-400 bg-orange-500/10 border-orange-500/30";
  if (s === "medium") return "text-amber-400 bg-amber-500/10 border-amber-500/30";
  return "text-cyan-400 bg-cyan-500/10 border-cyan-500/30";
}
