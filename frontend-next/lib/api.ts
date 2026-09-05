const API_BASE = process.env.NEXT_PUBLIC_API_URL || "https://chainsentinel-ai.onrender.com";

export { API_BASE };

export async function getHealth() {
  const res = await fetch(`${API_BASE}/api/health`);
  if (!res.ok) throw new Error("Health check failed");
  return res.json();
}

export async function analyzeCode(code: string, language: string, includeAI = true) {
  const res = await fetch(`${API_BASE}/api/contracts/analyze-code`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code, language, include_ai_analysis: includeAI }),
  });
  if (!res.ok) throw new Error("Analysis failed");
  return res.json();
}

export async function getDemoContracts() {
  const res = await fetch(`${API_BASE}/api/contracts/demo-contracts`);
  if (!res.ok) throw new Error("Failed to fetch demo contracts");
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
  if (!res.ok) throw new Error("Upload failed");
  return res.json();
}

export async function getAgents() {
  const res = await fetch(`${API_BASE}/api/agents/list`);
  if (!res.ok) throw new Error("Failed to fetch agents");
  return res.json();
}

export async function chatWithAgent(payload: {
  agent_id: string;
  message: string;
  session_id?: string;
  model?: string;
  context?: Record<string, string>;
}) {
  const res = await fetch(`${API_BASE}/api/agents/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Chat failed");
  return res.json();
}

export async function multiAgentAnalyze(code: string, language: string, agents?: string[]) {
  const res = await fetch(`${API_BASE}/api/agents/analyze/multi`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code, language, agents }),
  });
  if (!res.ok) throw new Error("Multi-analysis failed");
  return res.json();
}

export async function activateWorkflow(workflowId: string) {
  const res = await fetch(`${API_BASE}/api/workflows/activate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ workflow_id: workflowId }),
  });
  if (!res.ok) throw new Error("Activation failed");
  return res.json();
}

export async function executeWorkflow(workflowId: string) {
  const res = await fetch(`${API_BASE}/api/workflows/execute`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ workflow_id: workflowId }),
  });
  if (!res.ok) throw new Error("Execution failed");
  return res.json();
}

export async function getWorkflowHealth() {
  const res = await fetch(`${API_BASE}/api/workflows/health`);
  if (!res.ok) throw new Error("Workflow health check failed");
  return res.json();
}

export async function getMarketData() {
  const res = await fetch(`${API_BASE}/api/prices/tokens`);
  if (!res.ok) throw new Error("Failed to fetch prices");
  return res.json();
}

export async function getChartData(symbol: string, timeframe: string) {
  const res = await fetch(`${API_BASE}/api/prices/chart/${symbol}?timeframe=${timeframe}`);
  if (!res.ok) throw new Error("Failed to fetch chart");
  return res.json();
}

export async function getCompliancePolicies() {
  const res = await fetch(`${API_BASE}/api/compliance/policies`);
  if (!res.ok) throw new Error("Failed to fetch policies");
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
