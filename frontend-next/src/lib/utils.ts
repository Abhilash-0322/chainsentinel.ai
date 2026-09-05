import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatTimestamp(date = new Date()) {
  return date.toISOString().replace("T", " ").slice(0, 19);
}

export function severityColor(severity: string) {
  switch (severity.toLowerCase()) {
    case "critical":
      return "#ff0040";
    case "high":
      return "#ffb000";
    case "medium":
      return "#00ff41";
    case "low":
      return "#4ade80";
    default:
      return "#888888";
  }
}
