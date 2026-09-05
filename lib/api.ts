export type Severity = "critical" | "high" | "medium" | "low" | "info";
export type RiskLevel = "safe" | "low" | "medium" | "high" | "critical";

export interface Vulnerability {
  type: string;
  severity: Severity;
  title: string;
  description: string;
  location?: string;
  recommendation: string;
  confidence: number;
  code_snippet?: string;
}

export interface ScanResult {
  analysis_id?: string;
  timestamp?: string;
  language: string;
  vulnerabilities: Vulnerability[];
  severity_counts: Record<string, number>;
  risk_score: { score: number; level: string; description?: string };
  summary: string;
  ai_findings?: Array<{ title: string; description: string; severity: Severity; confidence: number }>;
}

export interface Agent {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  capabilities: string[];
}

export interface Policy {
  name: string;
  policy_type: string;
  severity: Severity;
  description: string;
  enabled: boolean;
  config: Record<string, unknown>;
}

export interface Workflow {
  id: string;
  name: string;
  tagline: string;
  description: string;
  icon: string;
  accentColor: string;
  trigger_type: string;
  steps: Array<{ agent: string; task: string; icon: string }>;
}

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(/\/$/, "");

export const apiUrl = (path: string) => `${API_URL}${path}`;

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(apiUrl(path), {
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers || {}) },
    signal: AbortSignal.timeout(12000),
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail = typeof payload?.detail === "string" ? payload.detail : `Request failed (${response.status})`;
    throw new Error(detail);
  }
  return payload as T;
}

export const fallbackAgents: Agent[] = [
  { id: "threat_hunter", name: "Threat Hunter", description: "Finds rug pulls, honeypots, backdoors, and exploit paths before they become incidents.", icon: "🎯", color: "#ff5a72", capabilities: ["Attack patterns", "Rug pull analysis", "Honeypot detection"] },
  { id: "compliance_auditor", name: "Compliance Auditor", description: "Maps protocol behavior to SEC, MiCA, AML, and Travel Rule obligations.", icon: "⚖️", color: "#64d8ff", capabilities: ["SEC / MiCA", "AML / KYC", "Token classification"] },
  { id: "gas_wizard", name: "Gas Wizard", description: "Turns expensive execution paths into efficient, measurable optimizations.", icon: "⛽", color: "#b7f34b", capabilities: ["Storage optimization", "Batch operations", "Cost estimation"] },
  { id: "defi_guardian", name: "DeFi Guardian", description: "Stress-tests liquidity, oracles, flash-loan surfaces, and economic assumptions.", icon: "◈", color: "#a88aff", capabilities: ["Flash loans", "Oracle security", "Liquidity analysis"] },
  { id: "audit_master", name: "Audit Master", description: "Builds professional audit-ready findings with severity, impact, and remediation.", icon: "▤", color: "#ffbd67", capabilities: ["Full audit reports", "PoCs", "Fix recommendations"] },
  { id: "move_sensei", name: "Move Sensei", description: "Understands Aptos resources, capabilities, signer flow, and framework conventions.", icon: "◒", color: "#ff77c8", capabilities: ["Resource analysis", "Capability checks", "Move Prover"] },
];

export const fallbackPolicies: Policy[] = [
  { name: "Blocked address screening", policy_type: "blocked_address", severity: "critical", description: "Reject transactions involving addresses on the internal blocklist.", enabled: true, config: {} },
  { name: "Large transaction threshold", policy_type: "value_threshold", severity: "high", description: "Flag transfers above the configured value threshold.", enabled: true, config: { max_value: 1000000000000 } },
  { name: "Contract interaction review", policy_type: "contract_interaction", severity: "medium", description: "Review calls that interact with smart contracts.", enabled: true, config: {} },
  { name: "Gas spike detection", policy_type: "gas_threshold", severity: "low", description: "Flag transactions that consume unusual amounts of gas.", enabled: true, config: { max_gas: 100000 } },
];

export const fallbackWorkflows: Workflow[] = [
  {
    id: "696abab2c28c63108ddb7dbe",
    name: "Solana Trading Bot",
    tagline: "Automated token analysis & swapping",
    description: "An orchestrated workflow that filters tokens, runs technical analysis, selects signals, and executes multi-token swaps on Raydium.",
    icon: "↗",
    accentColor: "#b7f34b",
    trigger_type: "activate",
    steps: [
      { agent: "Solscan Wallet Checker", task: "Check wallet for existing tokens", icon: "◉" },
      { agent: "Token Filter", task: "Filter by liquidity, FDV, and volume", icon: "⌕" },
      { agent: "Technical Analyzer", task: "Calculate RSI & MACD signals", icon: "⌁" },
      { agent: "Token Selector", task: "Select the top two tokens", icon: "✦" },
      { agent: "Raydium Swapper", task: "Execute multi-token swaps", icon: "⚡" },
    ],
  },
];

export const demoCode = `module 0x1::vault {
  struct AdminCapability has copy, store {}

  public entry fun withdraw(amount: u64) {
    let vault = borrow_global_mut<Vault>(@0x1);
    coin::withdraw(&signer, amount);
  }
}`;

export const fallbackMarket = [
  { symbol: "APT", name: "Aptos", price: 8.42, change: 4.8, chain: "Aptos" },
  { symbol: "ETH", name: "Ethereum", price: 3420.18, change: 2.4, chain: "Ethereum" },
  { symbol: "SOL", name: "Solana", price: 186.31, change: -1.2, chain: "Solana" },
  { symbol: "BTC", name: "Bitcoin", price: 104820, change: 1.8, chain: "Bitcoin" },
];
