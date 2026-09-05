import type { Agent, CodeAnalysis, DemoContract, Policy, Severity, Token, Transaction, Workflow } from "./types";

export const API_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://localhost:8000";

type RequestOptions = RequestInit & { timeout?: number };

export async function apiFetch<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), options.timeout ?? 12_000);
  try {
    const response = await fetch(`${API_URL}${path}`, {
      ...options,
      signal: controller.signal,
      headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(body.detail || body.error || `Request failed (${response.status})`);
    }
    return body as T;
  } finally {
    clearTimeout(timeout);
  }
}

export const endpoints = {
  health: () => apiFetch<{ status: string; aptos_network: string; ai_enabled: boolean }>("/api/health"),
  demoContracts: () => apiFetch<{ contracts: DemoContract[]; total_vulnerabilities: number }>("/api/demo/contracts"),
  demoAnalysis: (name: string) => apiFetch<{
    contract_name: string;
    description: string;
    vulnerabilities: { vulnerabilities: Array<CodeAnalysis["vulnerabilities"][number]>; critical_count: number; high_count: number; medium_count: number; low_count: number };
    risk_score: { score: number; level: string; factors: string[]; recommendations: string[] };
    source_code?: string;
  }>(`/api/demo/contracts/${encodeURIComponent(name)}/analyze`),
  codeAnalysis: (code: string, language: string) =>
    apiFetch<CodeAnalysis>("/api/contracts/analyze-code", {
      method: "POST",
      body: JSON.stringify({ code, language, include_ai_analysis: true }),
      timeout: 30_000,
    }),
  agents: () => apiFetch<{ agents: Agent[]; total: number }>("/api/agents/list"),
  chat: (agent_id: string, message: string, context?: Record<string, unknown>) =>
    apiFetch<{ success: boolean; agent_name: string; message: string; fallback?: boolean; session_id: string }>("/api/agents/chat", {
      method: "POST",
      body: JSON.stringify({ agent_id, message, context }),
      timeout: 60_000,
    }),
  policies: () => apiFetch<Policy[]>("/api/compliance/policies"),
  checkCompliance: (payload: Record<string, unknown>) =>
    apiFetch<{ passed: boolean; violations: Array<{ policy_name: string; severity: string; message: string }>; policies_checked: number }>("/api/compliance/check", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  togglePolicy: (name: string) => apiFetch<{ name: string; enabled: boolean }>(`/api/compliance/policies/${encodeURIComponent(name)}/toggle`, { method: "PUT" }),
  monitorStatus: () => apiFetch<{ is_running: boolean; monitored_addresses: string[]; recent_transaction_count: number; last_version?: number }>("/api/transactions/monitor/status"),
  transactions: (address: string) => apiFetch<Transaction[]>(`/api/transactions/${encodeURIComponent(address)}?limit=25`),
  analyzeTransaction: (hash: string) => apiFetch<{
    transaction: Transaction;
    compliance: { passed: boolean; violations: Array<{ policy_name: string; severity: Severity; message: string }>; policies_checked: number };
    risk_score: { score: number; level: string; factors: string[]; recommendations: string[] };
  }>("/api/transactions/analyze", { method: "POST", body: JSON.stringify({ hash, include_ai_analysis: true }), timeout: 30_000 }),
  workflows: () => apiFetch<{ workflows: Workflow[]; total: number }>("/api/workflows/"),
  executeWorkflow: (workflow_id: string) => apiFetch<{ success: boolean; status?: string; message?: string; error?: string }>("/api/workflows/execute", {
    method: "POST",
    body: JSON.stringify({ workflow_id }),
    timeout: 120_000,
  }),
  prices: () => apiFetch<{ tokens: Token[]; global_market_cap: number; total_volume_24h: number; btc_dominance: number; last_updated: string }>("/api/prices/tokens", { timeout: 20_000 }),
};

export const fallbackAgents: Agent[] = [
  { id: "threat_hunter", name: "Threat Hunter", icon: "◎", color: "#ff5c35", description: "Detects rug pulls, honeypots, backdoors and emerging attack patterns.", capabilities: ["Attack patterns", "Rug pull analysis", "Honeypots"] },
  { id: "compliance_auditor", name: "Compliance Auditor", icon: "§", color: "#6b7cff", description: "Maps protocol behavior to SEC, MiCA, AML and Travel Rule controls.", capabilities: ["SEC / MiCA", "AML / KYC", "Token classification"] },
  { id: "gas_wizard", name: "Gas Wizard", icon: "↯", color: "#b6f23a", description: "Finds storage, computation and batching optimizations with estimated savings.", capabilities: ["Storage", "Computation", "Cost estimates"] },
  { id: "defi_guardian", name: "DeFi Guardian", icon: "◈", color: "#a56bff", description: "Stress-tests oracles, liquidity, flash-loan and lending mechanics.", capabilities: ["Oracles", "Flash loans", "Liquidity"] },
  { id: "audit_master", name: "Audit Master", icon: "▣", color: "#f7b84b", description: "Produces audit-ready findings with severity, impact and remediation.", capabilities: ["Full reports", "Severity", "Proof of concept"] },
  { id: "move_sensei", name: "Move Sensei", icon: "〽", color: "#ff6fba", description: "Reviews Aptos Move resources, capabilities and framework usage.", capabilities: ["Resources", "Capabilities", "Move Prover"] },
];

export const fallbackContracts: DemoContract[] = [
  { name: "vulnerable_token", address: "demo", description: "A token with missing signer checks and copyable capabilities.", vulnerability_count: 6, critical_count: 2, high_count: 2, medium_count: 1, low_count: 1 },
  { name: "insecure_dex", address: "demo", description: "A DEX with unprotected swaps, liquidity drains and ignored slippage.", vulnerability_count: 5, critical_count: 3, high_count: 1, medium_count: 1, low_count: 0 },
  { name: "risky_nft", address: "demo", description: "An NFT module exposing transfers, burns and metadata updates.", vulnerability_count: 4, critical_count: 2, high_count: 2, medium_count: 0, low_count: 0 },
];

export const formatUsd = (value: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", notation: value > 999_999 ? "compact" : "standard", maximumFractionDigits: value < 10 ? 2 : 0 }).format(value || 0);

export const shorten = (value: string, chars = 6) => value.length > chars * 2 ? `${value.slice(0, chars)}…${value.slice(-chars)}` : value;
