import type {
  Agent,
  CodeScanResult,
  DemoAnalysis,
  DemoContract,
  Health,
  MarketToken,
  Policy,
  Transaction,
  Workflow,
} from '../types'

const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:8000/api').replace(/\/$/, '')

export class ApiError extends Error {
  status?: number
  constructor(message: string, status?: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const controller = new AbortController()
  const timeout = window.setTimeout(() => controller.abort(), 12000)
  try {
    const isForm = init?.body instanceof FormData
    const response = await fetch(`${API_BASE}${path}`, {
      ...init,
      headers: isForm ? init?.headers : { 'Content-Type': 'application/json', ...(init?.headers || {}) },
      signal: controller.signal,
    })
    const body = await response.json().catch(() => null)
    if (!response.ok) {
      throw new ApiError(body?.detail || `Request failed (${response.status})`, response.status)
    }
    return body as T
  } catch (error) {
    if (error instanceof ApiError) throw error
    throw new ApiError(error instanceof Error ? error.message : 'Network unavailable')
  } finally {
    window.clearTimeout(timeout)
  }
}

export const api = {
  health: () => request<Health>('/health'),
  demoContracts: () => request<{ contracts: DemoContract[]; total_vulnerabilities: number }>('/demo/contracts'),
  demoAnalysis: (name: string) => request<DemoAnalysis>(`/demo/contracts/${encodeURIComponent(name)}/analyze?include_source=true`),
  scanCode: (code: string, language: string, includeAi = true) =>
    request<CodeScanResult>('/contracts/analyze-code', {
      method: 'POST',
      body: JSON.stringify({ code, language, include_ai_analysis: includeAi }),
    }),
  upload: (file: File, language: string) => {
    const form = new FormData()
    form.append('file', file)
    form.append('language', language)
    return request<{ analysis: CodeScanResult; code: string; filename: string }>('/contracts/upload-and-analyze', {
      method: 'POST',
      headers: {},
      body: form,
    })
  },
  agents: () => request<{ agents: Agent[]; total: number; available_models: string[] }>('/agents/list'),
  chat: (agent_id: string, message: string, context?: Record<string, unknown>) =>
    request<{ message: string; agent_name: string; fallback?: boolean; session_id: string }>('/agents/chat', {
      method: 'POST',
      body: JSON.stringify({ agent_id, message, context }),
    }),
  policies: () => request<Policy[]>('/compliance/policies'),
  togglePolicy: (name: string) => request<{ name: string; enabled: boolean }>(`/compliance/policies/${encodeURIComponent(name)}/toggle`, { method: 'PUT' }),
  checkCompliance: (payload: Record<string, unknown>) =>
    request<{ passed: boolean; violations: Array<{ policy_name: string; severity: string; message: string }>; policies_checked: number }>('/compliance/check', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  workflows: () => request<{ workflows: Workflow[]; total: number }>('/workflows/'),
  executeWorkflow: (workflow_id: string) => request<{ success: boolean; message?: string; error?: string }>('/workflows/execute', { method: 'POST', body: JSON.stringify({ workflow_id }) }),
  monitorStatus: () => request<{ is_running: boolean; monitored_addresses: string[]; recent_transaction_count: number; last_version?: number }>('/transactions/monitor/status'),
  transactions: (address: string) => request<Transaction[]>(`/transactions/${encodeURIComponent(address)}?limit=25`),
  market: () => request<{ tokens: MarketToken[]; global_market_cap: number; total_volume_24h: number; btc_dominance: number }>('/prices/tokens'),
}

export const fallbackAgents: Agent[] = [
  { id: 'threat_hunter', name: 'Threat Hunter', icon: '⊙', color: '#ff5c7a', description: 'Detects rug pulls, honeypots, attack paths, and malicious contract patterns.', capabilities: ['Attack patterns', 'Rug pull analysis', 'Honeypots'] },
  { id: 'compliance_auditor', name: 'Compliance Auditor', icon: '◈', color: '#66d9ef', description: 'Maps protocol behavior to SEC, MiCA, AML/KYC, and Travel Rule controls.', capabilities: ['SEC / MiCA', 'AML / KYC', 'Token classification'] },
  { id: 'gas_wizard', name: 'Gas Wizard', icon: 'ϟ', color: '#a8e063', description: 'Finds storage, computation, and batching opportunities that lower execution cost.', capabilities: ['Storage optimization', 'Cost estimation', 'Batch operations'] },
  { id: 'defi_guardian', name: 'DeFi Guardian', icon: '⬡', color: '#a78bfa', description: 'Stress-tests liquidity, oracle, lending, and composability assumptions.', capabilities: ['Oracle security', 'Flash loans', 'Liquidity analysis'] },
  { id: 'audit_master', name: 'Audit Master', icon: '▤', color: '#ffb86b', description: 'Turns raw findings into professional, severity-rated audit reports.', capabilities: ['Audit reports', 'PoC generation', 'Remediation'] },
  { id: 'move_sensei', name: 'Move Sensei', icon: '⌘', color: '#f28bdc', description: 'Reviews Aptos Move resources, capabilities, and framework integrations.', capabilities: ['Resource safety', 'Move Prover', 'Aptos standards'] },
]

export const fallbackPolicies: Policy[] = [
  { name: 'max_transaction_value', policy_type: 'transaction_value', severity: 'high', description: 'Flag transactions exceeding maximum allowed value.', enabled: true, config: { max_value: 1000000000000 } },
  { name: 'high_gas_warning', policy_type: 'gas_limit', severity: 'medium', description: 'Flag transactions with unusually high gas usage.', enabled: true, config: { max_gas: 100000 } },
  { name: 'blocked_addresses', policy_type: 'blocked_address', severity: 'critical', description: 'Block transactions involving sanctioned addresses.', enabled: true, config: { addresses: [] } },
  { name: 'suspicious_contracts', policy_type: 'contract_interaction', severity: 'high', description: 'Flag interactions with known malicious contracts.', enabled: true, config: { contracts: [] } },
]

export const fallbackWorkflows: Workflow[] = [{
  id: '696abab2c28c63108ddb7dbe',
  name: 'Solana Trading Bot',
  tagline: 'Automated token analysis & swapping',
  description: 'AI-powered token analysis with liquidity filters, RSI/MACD signals, and Raydium execution.',
  icon: '◎',
  gradient: 'linear-gradient(135deg, #14f195, #9945ff)',
  accentColor: '#14f195',
  trigger_type: 'activate',
  steps: [
    { agent: 'Solscan Wallet Checker', task: 'Check wallet for existing tokens', icon: '◌' },
    { agent: 'Token Filter', task: 'Filter by liquidity, FDV, volume', icon: '⌕' },
    { agent: 'Technical Analyzer', task: 'Calculate RSI & MACD signals', icon: '◒' },
    { agent: 'Token Selector', task: 'Select top 2 tokens', icon: '⊹' },
    { agent: 'Raydium Swapper', task: 'Execute multi-token swaps', icon: 'ϟ' },
  ],
}]

export const fallbackTransactions: Transaction[] = [
  { hash: '0x6e91...f13b', version: 88210421, sender: '0x7c91...4ae2', type: 'user_transaction', success: true, gas_used: 4821, timestamp: new Date(Date.now() - 120000).toISOString() },
  { hash: '0xbd07...a820', version: 88210403, sender: '0x49fa...9d11', type: 'user_transaction', success: true, gas_used: 103482, timestamp: new Date(Date.now() - 360000).toISOString() },
  { hash: '0x20fe...81c4', version: 88210387, sender: '0x16b2...c901', type: 'user_transaction', success: false, gas_used: 7702, timestamp: new Date(Date.now() - 680000).toISOString() },
  { hash: '0x9ac4...0f77', version: 88210365, sender: '0x8a11...e22a', type: 'user_transaction', success: true, gas_used: 5302, timestamp: new Date(Date.now() - 920000).toISOString() },
]
