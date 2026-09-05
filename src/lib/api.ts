export type Severity = 'critical' | 'high' | 'medium' | 'low' | 'info'
export type RiskLevel = 'safe' | 'low' | 'medium' | 'high' | 'critical'

export interface Vulnerability {
  type: string
  severity: Severity
  title: string
  description: string
  location?: string
  recommendation: string
  confidence: number
  code_snippet?: string
}

export interface ScanResult {
  analysis_id: string
  timestamp: string
  language: string
  vulnerabilities: Vulnerability[]
  severity_counts: Record<string, number>
  risk_score: { score: number; level: RiskLevel; description: string }
  summary: string
  ai_findings?: Array<{ title: string; description: string; severity: Severity; confidence: number }>
}

export interface DemoContract {
  name: string
  address: string
  description: string
  vulnerability_count: number
  critical_count: number
  high_count: number
  medium_count: number
  low_count: number
}

export interface Policy {
  name: string
  policy_type: string
  severity: Severity
  description: string
  enabled: boolean
  config: Record<string, unknown>
}

export interface Agent {
  id: string
  name: string
  description: string
  capabilities: string[]
  icon?: string
  color?: string
}

export interface Workflow {
  id: string
  name: string
  tagline: string
  description: string
  icon: string
  accentColor: string
  steps: Array<{ agent: string; task: string; icon: string }>
}

export interface Transaction {
  hash: string
  version: number
  sender: string
  type: string
  success: boolean
  gas_used: number
  timestamp?: string
}

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8000').replace(/\/$/, '')

export class ApiError extends Error {
  status: number
  constructor(message: string, status = 0) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  try {
    const response = await fetch(`${API_URL}${path}`, {
      headers: { 'Content-Type': 'application/json', ...(options?.headers || {}) },
      ...options,
    })
    const body = await response.json().catch(() => null)
    if (!response.ok) throw new ApiError(body?.detail || `Request failed (${response.status})`, response.status)
    return body as T
  } catch (error) {
    if (error instanceof ApiError) throw error
    throw new ApiError('Backend unavailable. Showing local workspace data.')
  }
}

export const api = {
  analyzeCode: (code: string, language: string) =>
    request<ScanResult>('/api/contracts/analyze-code', {
      method: 'POST',
      body: JSON.stringify({ code, language, include_ai_analysis: true }),
    }),
  demoContracts: () => request<{ contracts: DemoContract[]; total_vulnerabilities: number }>('/api/demo/contracts'),
  demoAnalysis: (name: string) => request<{
    contract_name: string
    description: string
    vulnerabilities: { vulnerabilities: Vulnerability[]; critical_count: number; high_count: number; medium_count: number; low_count: number }
    risk_score: { score: number; level: RiskLevel; factors: string[]; recommendations: string[] }
    source_code?: string
  }>(`/api/demo/contracts/${name}/analyze`),
  policies: () => request<Policy[]>('/api/compliance/policies'),
  checkCompliance: (payload: { sender: string; receiver?: string; value: number; gas_used: number }) =>
    request<{ passed: boolean; violations: Array<{ policy_name: string; severity: Severity; message: string }>; policies_checked: number }>(
      '/api/compliance/check',
      { method: 'POST', body: JSON.stringify(payload) },
    ),
  agents: () => request<{ agents: Agent[]; total: number; available_models: string[] }>('/api/agents/list'),
  chat: (agent_id: string, message: string, context?: Record<string, unknown>) =>
    request<{ success: boolean; message: string; session_id: string; fallback?: boolean }>('/api/agents/chat', {
      method: 'POST',
      body: JSON.stringify({ agent_id, message, context }),
    }),
  workflows: () => request<{ workflows: Workflow[]; total: number }>('/api/workflows/'),
  executeWorkflow: (workflow_id: string) =>
    request<{ success: boolean; message?: string; status?: string }>('/api/workflows/execute', {
      method: 'POST',
      body: JSON.stringify({ workflow_id }),
    }),
  transactions: (address: string) => request<Transaction[]>(`/api/transactions/${address}?limit=25`),
  monitorStatus: () => request<{ is_running: boolean; monitored_addresses: string[]; recent_transaction_count: number }>('/api/transactions/monitor/status'),
  health: () => request<{ status: string; aptos_network: string; ai_enabled: boolean }>('/api/health'),
}

export const fallback = {
  scan: {
    analysis_id: 'offline_scan_01',
    timestamp: new Date().toISOString(),
    language: 'move',
    vulnerabilities: [
      { type: 'missing_authorization', severity: 'critical' as Severity, title: 'Entry function without signer', description: 'A public entry point accepts arbitrary input without verifying caller identity.', location: 'Line 18', recommendation: 'Add a signer parameter and verify authorization before mutating state.', confidence: 0.95 },
      { type: 'capability_copy', severity: 'high' as Severity, title: 'Capability with copy ability', description: 'A capability can be duplicated, defeating capability-based access control.', location: 'Line 8', recommendation: 'Remove copy from the capability ability list.', confidence: 0.91 },
      { type: 'unsafe_mutation', severity: 'medium' as Severity, title: 'Global state mutation', description: 'Mutable global state is accessed without an explicit policy boundary.', location: 'Line 27', recommendation: 'Verify authorization before mutating global state.', confidence: 0.84 },
    ],
    severity_counts: { critical: 1, high: 1, medium: 1, low: 0 },
    risk_score: { score: 48, level: 'medium' as RiskLevel, description: 'Risk score: 48/100' },
    summary: 'Found 3 vulnerabilities: 1 critical, 1 high, 1 medium, 0 low',
  } satisfies ScanResult,
  demos: [
    { name: 'vulnerable_token', address: 'demo', description: 'Token contract with missing signer verification and dangerous capability abilities.', vulnerability_count: 6, critical_count: 2, high_count: 2, medium_count: 1, low_count: 1 },
    { name: 'insecure_dex', address: 'demo', description: 'DEX with access control flaws, excessive friends, and fund-draining functions.', vulnerability_count: 5, critical_count: 3, high_count: 1, medium_count: 1, low_count: 0 },
    { name: 'risky_nft', address: 'demo', description: 'NFT contract vulnerable to unauthorized transfers, burns, and metadata manipulation.', vulnerability_count: 4, critical_count: 2, high_count: 2, medium_count: 0, low_count: 0 },
  ] satisfies DemoContract[],
  policies: [
    { name: 'Maximum transaction value', policy_type: 'transaction_limit', severity: 'high' as Severity, description: 'Blocks transactions above the configured value threshold.', enabled: true, config: { max_value: 1000000000000 } },
    { name: 'Blocked addresses', policy_type: 'blocked_address', severity: 'critical' as Severity, description: 'Prevents transfers to or from sanctioned addresses.', enabled: true, config: { address_count: 0 } },
    { name: 'Gas usage threshold', policy_type: 'gas_limit', severity: 'medium' as Severity, description: 'Flags transactions consuming unusually high gas.', enabled: true, config: { max_gas: 100000 } },
    { name: 'Suspicious function calls', policy_type: 'suspicious_function', severity: 'high' as Severity, description: 'Detects calls to known high-risk entry points.', enabled: true, config: { monitored_calls: 12 } },
  ] satisfies Policy[],
  agents: [
    { id: 'threat_hunter', name: 'Threat Hunter', description: 'Finds attack paths, exploit primitives, and rug-pull signals.', capabilities: ['Threat modeling', 'Exploit analysis', 'Risk scoring'], icon: '◎', color: '#f15a24' },
    { id: 'compliance_auditor', name: 'Compliance Auditor', description: 'Maps on-chain behavior to policy and regulatory controls.', capabilities: ['AML / KYC', 'MiCA controls', 'Policy evidence'], icon: '✓', color: '#3158d4' },
    { id: 'gas_wizard', name: 'Gas Wizard', description: 'Identifies expensive code paths and optimization opportunities.', capabilities: ['Gas profiling', 'Storage analysis', 'Refactoring'], icon: '↯', color: '#e0a900' },
    { id: 'defi_guardian', name: 'DeFi Guardian', description: 'Reviews oracles, liquidity, flash-loan, and protocol risks.', capabilities: ['Oracle risk', 'MEV analysis', 'Liquidity review'], icon: '◈', color: '#6d42d8' },
    { id: 'audit_master', name: 'Audit Master', description: 'Turns findings into an executive-ready audit narrative.', capabilities: ['Report generation', 'Severity triage', 'Remediation'], icon: '▤', color: '#111827' },
    { id: 'move_sensei', name: 'Move Sensei', description: 'Deep Aptos Move analysis for resources, abilities, and modules.', capabilities: ['Move semantics', 'Resource safety', 'Aptos patterns'], icon: 'M', color: '#1c9e84' },
  ] satisfies Agent[],
  workflows: [{
    id: '696abab2c28c63108ddb7dbe',
    name: 'Solana Trading Bot',
    tagline: 'Automated token analysis & swapping',
    description: 'Filters tokens by liquidity, runs RSI/MACD analysis, and executes multi-token swaps on Raydium.',
    icon: '↯',
    accentColor: '#14f195',
    steps: [
      { agent: 'Solscan Wallet Checker', task: 'Check wallet for existing tokens', icon: '01' },
      { agent: 'Token Filter', task: 'Filter liquidity, FDV, volume', icon: '02' },
      { agent: 'Technical Analyzer', task: 'Calculate RSI & MACD signals', icon: '03' },
      { agent: 'Token Selector', task: 'Select top 2 tokens', icon: '04' },
      { agent: 'Raydium Swapper', task: 'Execute multi-token swaps', icon: '05' },
    ],
  }] satisfies Workflow[],
}

