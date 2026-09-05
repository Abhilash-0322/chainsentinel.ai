export type Severity = 'critical' | 'high' | 'medium' | 'low' | 'info'

export interface Finding {
  type?: string
  severity: Severity | string
  title: string
  description: string
  location?: string
  recommendation?: string
  confidence?: number
  code_snippet?: string
}

export interface ScanResult {
  analysis_id?: string
  timestamp?: string
  language: string
  vulnerabilities: Finding[]
  severity_counts: Record<string, number>
  risk_score: { score: number; level: string; description?: string }
  ai_findings?: Finding[]
  summary: string
}

export interface Transaction {
  hash: string
  version: number
  sender: string
  type: string
  success: boolean
  gas_used: number
  timestamp?: string | null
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

export interface Workflow {
  id: string
  name: string
  tagline: string
  description: string
  icon: string
  accentColor: string
  trigger_type: string
  steps: { agent: string; task: string; icon: string }[]
}
