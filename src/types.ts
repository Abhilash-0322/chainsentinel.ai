export type PageId =
  | 'home'
  | 'dashboard'
  | 'scanner'
  | 'transactions'
  | 'agents'
  | 'workflows'
  | 'compliance'
  | 'market'
  | 'demo'

export type Severity = 'critical' | 'high' | 'medium' | 'low' | 'info'
export type Language = 'move' | 'solidity' | 'rust'

export interface Finding {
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
  language: Language
  vulnerabilities: Finding[]
  severity_counts: Record<Severity, number>
  risk_score: { score: number; level: string; description?: string }
  ai_findings?: Finding[]
  summary: string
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

export interface Agent {
  id: string
  name: string
  description: string
  capabilities: string[]
  icon?: string
  color?: string
}

export interface Policy {
  name: string
  policy_type: string
  severity: Severity
  description: string
  enabled: boolean
  config: Record<string, unknown>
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

export interface Workflow {
  key?: string
  id: string
  name: string
  description: string
  status?: string
  steps?: string[]
  chain?: string
}

export interface MarketToken {
  symbol: string
  name: string
  price: number
  price_change_percentage_24h: number
  market_cap: number
  volume_24h: number
}

export interface Health {
  status: string
  version: string
  aptos_network: string
  ai_enabled: boolean
}
