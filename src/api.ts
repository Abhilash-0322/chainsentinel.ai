import { mockAgents, mockContracts, mockMarket, mockPolicies, mockScan, mockTransactions, mockWorkflows } from './mock'
import type { Agent, DemoContract, Health, Language, MarketToken, Policy, ScanResult, Transaction, Workflow } from './types'

const API_BASE = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') || 'http://localhost:8000'

export const apiBase = API_BASE

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...(init?.headers || {}) },
    signal: AbortSignal.timeout(7000),
  })
  if (!response.ok) {
    const body = await response.text()
    throw new Error(body || `Request failed (${response.status})`)
  }
  return response.json() as Promise<T>
}

export async function getHealth(): Promise<{ data: Health; offline: boolean }> {
  try { return { data: await request<Health>('/api/health'), offline: false } } catch {
    return { data: { status: 'offline', version: '0.1.0', aptos_network: 'testnet', ai_enabled: false }, offline: true }
  }
}

export async function getDemoContracts(): Promise<{ data: DemoContract[]; offline: boolean }> {
  try { return { data: (await request<{ contracts: DemoContract[] }>('/api/demo/contracts')).contracts, offline: false } } catch {
    return { data: mockContracts, offline: true }
  }
}

export async function scanCode(code: string, language: Language): Promise<{ data: ScanResult; offline: boolean }> {
  try {
    return { data: await request<ScanResult>('/api/contracts/analyze-code', { method: 'POST', body: JSON.stringify({ code, language, include_ai_analysis: true }) }), offline: false }
  } catch {
    return { data: mockScan(code, language), offline: true }
  }
}

export async function getAgents(): Promise<{ data: Agent[]; offline: boolean }> {
  try { return { data: (await request<{ agents: Agent[] }>('/api/agents/list')).agents, offline: false } } catch {
    return { data: mockAgents, offline: true }
  }
}

export async function chatWithAgent(agentId: string, message: string, context?: Record<string, unknown>): Promise<{ message: string; session_id: string; fallback?: boolean; offline: boolean }> {
  try {
    const data = await request<{ message: string; session_id: string; fallback?: boolean }>('/api/agents/chat', { method: 'POST', body: JSON.stringify({ agent_id: agentId, message, context }) })
    return { ...data, offline: false }
  } catch {
    return { message: `Offline response from ${agentId}: I would inspect the submitted context for authorization boundaries, unsafe state changes, and exploitable call paths. Connect the API for a live multi-model analysis.`, session_id: `offline_${Date.now()}`, fallback: true, offline: true }
  }
}

export async function getPolicies(): Promise<{ data: Policy[]; offline: boolean }> {
  try { return { data: await request<Policy[]>('/api/compliance/policies'), offline: false } } catch {
    return { data: mockPolicies, offline: true }
  }
}

export async function togglePolicy(name: string): Promise<Policy | null> {
  try { await request(`/api/compliance/policies/${encodeURIComponent(name)}/toggle`, { method: 'PUT' }); return null } catch { return null }
}

export async function checkCompliance(sender: string, value: number, gasUsed: number): Promise<{ passed: boolean; violations: Array<{ policy_name: string; severity: string; message: string }>; policies_checked: number; offline: boolean }> {
  try { return { ...(await request<{ passed: boolean; violations: Array<{ policy_name: string; severity: string; message: string }>; policies_checked: number }>('/api/compliance/check', { method: 'POST', body: JSON.stringify({ sender, value, gas_used: gasUsed }) })), offline: false } } catch {
    const violations = value > 1_000_000_000_000 ? [{ policy_name: 'transaction_value_limit', severity: 'high', message: 'Transfer exceeds the configured transaction value limit.' }] : []
    return { passed: violations.length === 0, violations, policies_checked: mockPolicies.filter((policy) => policy.enabled).length, offline: true }
  }
}

export async function getTransactions(address: string): Promise<{ data: Transaction[]; offline: boolean }> {
  try { return { data: await request<Transaction[]>(`/api/transactions/${encodeURIComponent(address)}?limit=25`), offline: false } } catch {
    return { data: mockTransactions, offline: true }
  }
}

export async function getMonitorStatus(): Promise<{ monitored_addresses: string[]; is_running: boolean; recent_transaction_count: number; offline: boolean }> {
  try { return { ...(await request<{ monitored_addresses: string[]; is_running: boolean; recent_transaction_count: number }>('/api/transactions/monitor/status')), offline: false } } catch {
    return { monitored_addresses: ['0x8b4c…91e2', '0xea1f…712a'], is_running: true, recent_transaction_count: 18, offline: true }
  }
}

export async function addMonitoredAddress(address: string): Promise<boolean> {
  try { await request('/api/transactions/monitor/address', { method: 'POST', body: JSON.stringify({ address }) }); return true } catch { return false }
}

export async function getWorkflows(): Promise<{ data: Workflow[]; offline: boolean }> {
  try { return { data: (await request<{ workflows: Workflow[] }>('/api/workflows/')).workflows, offline: false } } catch {
    return { data: mockWorkflows, offline: true }
  }
}

export async function executeWorkflow(workflowId: string): Promise<{ success: boolean; message?: string; offline: boolean }> {
  try { return { ...(await request<{ success: boolean; message?: string }>('/api/workflows/execute', { method: 'POST', body: JSON.stringify({ workflow_id: workflowId }) })), offline: false } } catch {
    return { success: true, message: 'Queued in demo mode. Connect the API to execute this workflow remotely.', offline: true }
  }
}

export async function getMarket(): Promise<{ data: MarketToken[]; offline: boolean }> {
  try { return { data: (await request<{ tokens: MarketToken[] }>('/api/prices/tokens')).tokens, offline: false } } catch {
    return { data: mockMarket, offline: true }
  }
}
