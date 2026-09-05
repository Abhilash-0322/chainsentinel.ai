const API_BASE = process.env.NEXT_PUBLIC_API_URL || "https://chainsentinel-ai.onrender.com";

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });
  if (!res.ok) {
    const detail = await res.text();
    throw new Error(detail || `Request failed: ${res.status}`);
  }
  return res.json();
}

export interface HealthResponse {
  status: string;
  version: string;
  aptos_network: string;
  ai_enabled: boolean;
}

export interface Vulnerability {
  type: string;
  severity: string;
  title: string;
  description: string;
  location: string;
  recommendation: string;
  confidence: number;
}

export interface VulnerabilityReport {
  module_address: string;
  module_name: string;
  vulnerabilities: Vulnerability[];
  summary: string;
  critical_count: number;
  high_count: number;
  medium_count: number;
  low_count: number;
}

export interface RiskScore {
  score: number;
  level: string;
  breakdown: Record<string, number>;
  factors: string[];
  recommendations: string[];
}

export interface DemoContract {
  name: string;
  address: string;
  description: string;
  vulnerability_count: number;
  critical_count: number;
  high_count: number;
  medium_count: number;
  low_count: number;
}

export interface DemoContractAnalysis {
  contract_name: string;
  address: string;
  description: string;
  vulnerabilities: VulnerabilityReport;
  risk_score: RiskScore;
  source_code?: string;
}

export interface Agent {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  capabilities: string[];
}

export interface AgentChatResponse {
  success: boolean;
  agent_id: string;
  agent_name: string;
  message: string;
  session_id: string;
  timestamp: string;
  fallback?: boolean;
}

export interface Workflow {
  id: string;
  name: string;
  tagline: string;
  description: string;
  icon: string;
  gradient: string;
  accentColor: string;
  trigger_type: string;
  steps: { agent: string; task: string; icon: string }[];
}

export interface ComplianceStats {
  total_policies: number;
  enabled_policies: number;
  blocked_addresses: number;
  by_severity: Record<string, number>;
  by_type: Record<string, number>;
}

export interface AgentStats {
  total_agents: number;
  available_agents: string[];
  available_models: string[];
  api_status: string;
  powered_by: string;
  features: string[];
}

export interface TokenPrice {
  symbol: string;
  name: string;
  price: number;
  price_change_24h: number;
  price_change_percentage_24h: number;
  market_cap: number;
  volume_24h: number;
}

export interface MarketData {
  tokens: TokenPrice[];
  global_market_cap: number;
  total_volume_24h: number;
  btc_dominance: number;
  last_updated: string;
}

export const getHealth = () => apiFetch<HealthResponse>("/api/health");

export const getDemoContracts = () =>
  apiFetch<{ contracts: DemoContract[]; total_vulnerabilities: number }>("/api/demo/contracts");

export const analyzeDemoContract = (name: string) =>
  apiFetch<DemoContractAnalysis>(`/api/demo/contracts/${name}/analyze`);

export const analyzeContract = (address: string, moduleName?: string, includeAI = false) =>
  apiFetch<DemoContractAnalysis>("/api/contracts/analyze", {
    method: "POST",
    body: JSON.stringify({
      address,
      module_name: moduleName || null,
      include_ai_analysis: includeAI,
    }),
  });

export const analyzeCode = (code: string, language = "move", includeAI = false) =>
  apiFetch<DemoContractAnalysis>("/api/contracts/analyze-code", {
    method: "POST",
    body: JSON.stringify({ code, language, include_ai_analysis: includeAI }),
  });

export const getAgents = () =>
  apiFetch<{ agents: Agent[]; total: number; available_models: string[] }>("/api/agents/list");

export const getAgentStats = () => apiFetch<AgentStats>("/api/agents/stats");

export const chatWithAgent = (
  agentId: string,
  message: string,
  sessionId?: string,
  context?: Record<string, unknown>
) =>
  apiFetch<AgentChatResponse>("/api/agents/chat", {
    method: "POST",
    body: JSON.stringify({
      agent_id: agentId,
      message,
      session_id: sessionId,
      context,
    }),
  });

export const getWorkflows = () =>
  apiFetch<{ success: boolean; workflows: Workflow[]; total: number }>("/api/workflows/");

export const executeWorkflow = (workflowId: string) =>
  apiFetch<{ success: boolean; message?: string; [key: string]: unknown }>("/api/workflows/execute", {
    method: "POST",
    body: JSON.stringify({ workflow_id: workflowId }),
  });

export const executeSolanaTradingBot = () =>
  apiFetch<{ success: boolean; message?: string; [key: string]: unknown }>(
    "/api/workflows/solana-trading-bot",
    { method: "POST" }
  );

export const getComplianceStats = () => apiFetch<ComplianceStats>("/api/compliance/stats");

export const getMarketData = () => apiFetch<MarketData>("/api/prices/tokens");

export const getChartData = (symbol: string, timeframe = "7d") =>
  apiFetch<{ symbol: string; timeframe: string; data: { timestamp: number; close: number }[] }>(
    `/api/prices/chart/${symbol}?timeframe=${timeframe}`
  );

export const getMonitorStatus = () =>
  apiFetch<{ is_monitoring: boolean; monitored_addresses: string[]; alerts_count: number }>(
    "/api/transactions/monitor/status"
  );
