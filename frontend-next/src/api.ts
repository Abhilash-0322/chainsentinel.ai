import type {
  Agent,
  CodeAnalysis,
  ComplianceResult,
  DemoAnalysis,
  DemoContract,
  MarketData,
  Policy,
  Transaction,
  TransactionAnalysis,
  Workflow,
} from "./types";

const API_BASE = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, "") ?? "";

export class ApiError extends Error {
  constructor(message: string, public status = 0) {
    super(message);
    this.name = "ApiError";
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
  });
  if (!response.ok) {
    const body = await response.text();
    throw new ApiError(body || `Request failed (${response.status})`, response.status);
  }
  return response.json() as Promise<T>;
}

export const api = {
  analyzeCode: (code: string, language: string, includeAi = true) =>
    request<CodeAnalysis>("/api/contracts/analyze-code", { method: "POST", body: JSON.stringify({ code, language, include_ai_analysis: includeAi }) }),
  listDemos: () => request<{ contracts: DemoContract[]; total_vulnerabilities: number }>("/api/demo/contracts"),
  analyzeDemo: (name: string) => request<DemoAnalysis>(`/api/demo/contracts/${encodeURIComponent(name)}/analyze?include_source=true`),
  getTransactions: (address: string, limit = 25) => request<Transaction[]>(`/api/transactions/${encodeURIComponent(address)}?limit=${limit}`),
  analyzeTransaction: (hash: string) => request<TransactionAnalysis>("/api/transactions/analyze", { method: "POST", body: JSON.stringify({ hash, include_ai_analysis: true }) }),
  monitorStatus: () => request<{ is_running: boolean; monitored_addresses: string[]; recent_transaction_count: number; last_version?: number }>("/api/transactions/monitor/status"),
  startMonitor: () => request<{ status: string }>("/api/transactions/monitor/start", { method: "POST" }),
  stopMonitor: () => request<{ status: string }>("/api/transactions/monitor/stop", { method: "POST" }),
  addMonitorAddress: (address: string) => request<{ status: string }>("/api/transactions/monitor/address", { method: "POST", body: JSON.stringify({ address }) }),
  listAgents: () => request<{ agents: Agent[] }>("/api/agents/list"),
  chat: (agentId: string, message: string, context?: Record<string, unknown>) =>
    request<{ success: boolean; agent_id: string; agent_name: string; message: string; session_id: string; fallback?: boolean; model_used?: string }>("/api/agents/chat", { method: "POST", body: JSON.stringify({ agent_id: agentId, message, context }) }),
  listWorkflows: () => request<{ workflows: Workflow[] }>("/api/workflows/"),
  executeWorkflow: (workflowId: string) => request<{ success: boolean; status?: string; message?: string; error?: string }>("/api/workflows/execute", { method: "POST", body: JSON.stringify({ workflow_id: workflowId }) }),
  listPolicies: () => request<Policy[]>("/api/compliance/policies"),
  checkCompliance: (payload: { sender: string; receiver?: string; value: number; gas_used: number; payload?: Record<string, unknown> }) =>
    request<ComplianceResult>("/api/compliance/check", { method: "POST", body: JSON.stringify(payload) }),
  togglePolicy: (name: string) => request<{ name: string; enabled: boolean }>(`/api/compliance/policies/${encodeURIComponent(name)}/toggle`, { method: "PUT" }),
  getMarket: () => request<MarketData>("/api/prices/tokens"),
};
