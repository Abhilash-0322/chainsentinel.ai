import { API_BASE } from "./constants";

export interface Vulnerability {
  type: string;
  severity: string;
  title: string;
  description: string;
  location: string;
  recommendation: string;
  confidence: number;
}

export interface RiskScore {
  score: number;
  level: string;
  breakdown?: Record<string, number>;
  factors?: string[];
  recommendations?: string[];
  description?: string;
}

export interface CodeAnalysisResult {
  analysis_id?: string;
  timestamp?: string;
  language?: string;
  vulnerabilities: Vulnerability[];
  severity_counts: {
    critical: number;
    high: number;
    medium: number;
    low: number;
  };
  risk_score: RiskScore;
  summary: string;
  ai_findings?: string[];
}

export interface AgentInfo {
  id: string;
  name: string;
  description: string;
  icon?: string;
  color?: string;
  capabilities?: string[];
}

export interface Policy {
  name: string;
  policy_type: string;
  severity: string;
  description: string;
  enabled: boolean;
  config?: Record<string, unknown>;
}

export interface TokenPrice {
  symbol: string;
  name: string;
  price: number;
  price_change_24h: number;
  price_change_percentage_24h: number;
  market_cap: number;
  volume_24h: number;
  high_24h: number;
  low_24h: number;
  last_updated: string;
}

export interface MarketData {
  tokens: TokenPrice[];
  global_market_cap: number;
  total_volume_24h: number;
  btc_dominance: number;
  last_updated: string;
}

export interface WorkflowResult {
  success: boolean;
  workflow_id: string;
  execution_id?: string;
  status?: string;
  message?: string;
  response_data?: unknown;
  execution_time: string;
  error?: string;
}

export async function getHealth() {
  const res = await fetch(`${API_BASE}/api/health`);
  if (!res.ok) throw new Error("Health check failed");
  return res.json() as Promise<{
    status: string;
    version: string;
    aptos_network: string;
    ai_enabled: boolean;
  }>;
}

export async function analyzeCode(
  code: string,
  language: "move" | "solidity" | "rust" = "move",
  includeAI = true
): Promise<CodeAnalysisResult> {
  const res = await fetch(`${API_BASE}/api/contracts/analyze-code`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code, language, include_ai_analysis: includeAI }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Analysis failed");
  }
  return res.json();
}

export async function uploadAndAnalyze(file: File, language: string) {
  const form = new FormData();
  form.append("file", file);
  form.append("language", language);
  const res = await fetch(`${API_BASE}/api/contracts/upload-and-analyze`, {
    method: "POST",
    body: form,
  });
  if (!res.ok) throw new Error("Upload analysis failed");
  return res.json();
}

export async function getDemoContracts() {
  const res = await fetch(`${API_BASE}/api/demo/contracts`);
  if (!res.ok) throw new Error("Failed to fetch demo contracts");
  return res.json();
}

export async function analyzeDemoContract(name: string) {
  const res = await fetch(`${API_BASE}/api/demo/contracts/${name}/analyze`);
  if (!res.ok) throw new Error("Demo analysis failed");
  return res.json();
}

export async function getAgents() {
  const res = await fetch(`${API_BASE}/api/agents/list`);
  if (!res.ok) throw new Error("Failed to load agents");
  return res.json();
}

export async function chatWithAgent(payload: {
  agent_id: string;
  message: string;
  context?: string;
  session_id?: string;
  model?: string;
}) {
  const res = await fetch(`${API_BASE}/api/agents/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Chat request failed");
  return res.json();
}

export async function multiAgentAnalyze(payload: {
  code: string;
  language?: string;
  agents?: string[];
}) {
  const res = await fetch(`${API_BASE}/api/agents/analyze/multi`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Multi-agent analysis failed");
  return res.json();
}

export async function getWorkflows() {
  const res = await fetch(`${API_BASE}/api/workflows/`);
  if (!res.ok) throw new Error("Failed to load workflows");
  return res.json();
}

export async function executeWorkflow(workflowId: string): Promise<WorkflowResult> {
  const res = await fetch(`${API_BASE}/api/workflows/execute`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ workflow_id: workflowId }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "Workflow execution failed");
  }
  return res.json();
}

export async function activateWorkflow(workflowId: string): Promise<WorkflowResult> {
  const res = await fetch(`${API_BASE}/api/workflows/activate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ workflow_id: workflowId }),
  });
  if (!res.ok) throw new Error("Workflow activation failed");
  return res.json();
}

export async function getMarketData(): Promise<MarketData> {
  const res = await fetch(`${API_BASE}/api/prices/tokens`);
  if (!res.ok) throw new Error("Failed to fetch market data");
  return res.json();
}

export async function getChartData(symbol: string, timeframe = "1d") {
  const res = await fetch(
    `${API_BASE}/api/prices/chart/${symbol}?timeframe=${timeframe}`
  );
  if (!res.ok) throw new Error("Failed to fetch chart data");
  return res.json();
}

export async function getCompliancePolicies(): Promise<Policy[]> {
  const res = await fetch(`${API_BASE}/api/compliance/policies`);
  if (!res.ok) throw new Error("Failed to fetch policies");
  return res.json();
}

export async function togglePolicy(name: string) {
  const res = await fetch(`${API_BASE}/api/compliance/policies/${name}/toggle`, {
    method: "PUT",
  });
  if (!res.ok) throw new Error("Failed to toggle policy");
  return res.json();
}

export async function analyzeTransaction(hash: string, includeAI = true) {
  const res = await fetch(`${API_BASE}/api/transactions/analyze`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ hash, include_ai_analysis: includeAI }),
  });
  if (!res.ok) throw new Error("Transaction analysis failed");
  return res.json();
}
