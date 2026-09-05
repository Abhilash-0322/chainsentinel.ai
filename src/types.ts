export type Severity = 'critical' | 'high' | 'medium' | 'low' | 'info'
export type RiskLevel = 'safe' | 'low' | 'medium' | 'high' | 'critical'
export type Language = 'move' | 'solidity' | 'rust'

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

export interface RiskScore {
  score: number
  level: RiskLevel
  breakdown: Record<string, number>
  factors: string[]
  recommendations: string[]
}

export interface CodeScanResult {
  analysis_id: string
  timestamp: string
  language: Language
  vulnerabilities: Vulnerability[]
  severity_counts: Record<Severity, number>
  risk_score: { score: number; level: string; description: string }
  ai_findings?: Array<{ title: string; description: string; severity: Severity; confidence: number }>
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

export interface DemoAnalysis {
  contract_name: string
  address: string
  description: string
  vulnerabilities: {
    module_name: string
    vulnerabilities: Vulnerability[]
    summary: string
    critical_count: number
    high_count: number
    medium_count: number
    low_count: number
  }
  risk_score: RiskScore
  source_code?: string
}

export interface Agent {
  id: string
  name: string
  description: string
  icon: string
  color: string
  capabilities: string[]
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
  id: string
  name: string
  tagline: string
  description: string
  icon: string
  gradient: string
  accentColor: string
  trigger_type: string
  steps: Array<{ agent: string; task: string; icon: string }>
}

export interface Health {
  status: string
  version: string
  aptos_network: string
  ai_enabled: boolean
}

export interface MarketToken {
  symbol: string
  name: string
  price: number
  price_change_percentage_24h: number
  market_cap: number
  volume_24h: number
}
