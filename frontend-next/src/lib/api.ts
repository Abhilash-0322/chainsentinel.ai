import { API_BASE } from "./constants";
import type {
  Agent,
  ChartData,
  DemoContract,
  HealthResponse,
  MarketData,
  Policy,
  Workflow,
} from "./types";

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(text || `Request failed: ${res.status}`);
  }
  return res.json();
}

export async function getHealth(): Promise<HealthResponse> {
  return fetchJson(`${API_BASE}/api/health`);
}

export async function getDemoContracts(): Promise<{
  contracts: DemoContract[];
  total_vulnerabilities: number;
}> {
  return fetchJson(`${API_BASE}/api/demo/contracts`);
}

export async function getContractDemoList(): Promise<{
  contracts: Array<{
    name: string;
    address: string;
    description: string;
    language: string;
  }>;
}> {
  return fetchJson(`${API_BASE}/api/contracts/demo-contracts`);
}

export async function analyzeCode(
  code: string,
  language = "move"
): Promise<unknown> {
  return fetchJson(`${API_BASE}/api/contracts/analyze-code`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code, language }),
  });
}

export async function getPolicies(): Promise<Policy[]> {
  return fetchJson(`${API_BASE}/api/compliance/policies`);
}

export async function togglePolicy(name: string): Promise<Policy> {
  return fetchJson(`${API_BASE}/api/compliance/policies/${name}/toggle`, {
    method: "PUT",
  });
}

export async function analyzeTransaction(
  hash: string,
  sender?: string
): Promise<unknown> {
  return fetchJson(`${API_BASE}/api/transactions/analyze`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ hash, include_ai_analysis: true }),
  });
}

export async function analyzeDemoContract(name: string): Promise<unknown> {
  return fetchJson(`${API_BASE}/api/demo/contracts/${name}/analyze`);
}

export async function listAgents(): Promise<{
  agents: Agent[];
  total: number;
  powered_by: string;
}> {
  return fetchJson(`${API_BASE}/api/agents/list`);
}

export async function chatWithAgent(
  agentId: string,
  message: string,
  context?: Record<string, unknown>
): Promise<unknown> {
  return fetchJson(`${API_BASE}/api/agents/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      agent_id: agentId,
      message,
      context,
    }),
  });
}

export async function multiAgentAnalyze(
  code: string,
  language = "move"
): Promise<unknown> {
  return fetchJson(`${API_BASE}/api/agents/analyze/multi`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code, language }),
  });
}

export async function listWorkflows(): Promise<{
  success: boolean;
  workflows: Workflow[];
  total: number;
}> {
  return fetchJson(`${API_BASE}/api/workflows/`);
}

export async function activateWorkflow(workflowId: string): Promise<unknown> {
  return fetchJson(`${API_BASE}/api/workflows/activate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ workflow_id: workflowId }),
  });
}

export async function executeWorkflow(workflowId: string): Promise<unknown> {
  return fetchJson(`${API_BASE}/api/workflows/execute`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ workflow_id: workflowId }),
  });
}

export async function getTokenPrices(): Promise<MarketData> {
  return fetchJson(`${API_BASE}/api/prices/tokens`);
}

export async function getChartData(
  symbol: string,
  timeframe = "7d"
): Promise<ChartData> {
  return fetchJson(
    `${API_BASE}/api/prices/chart/${symbol}?timeframe=${timeframe}`
  );
}
