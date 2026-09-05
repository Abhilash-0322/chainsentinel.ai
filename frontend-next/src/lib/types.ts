export interface HealthResponse {
  status: string;
  version: string;
  aptos_network: string;
  ai_enabled: boolean;
}

export interface Policy {
  name: string;
  description: string;
  enabled: boolean;
  severity: string;
  category: string;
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

export interface Agent {
  id: string;
  name: string;
  description: string;
  capabilities: string[];
  color?: string;
  icon?: string;
}

export interface Workflow {
  key: string;
  id: string;
  name: string;
  description: string;
  status: string;
  trigger_type: string;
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

export interface ChartPoint {
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
}

export interface ChartData {
  symbol: string;
  timeframe: string;
  data: ChartPoint[];
}

export interface WebSocketMessage {
  type: string;
  timestamp?: string;
  message?: string;
  transaction_hash?: string;
  sender?: string;
  risk_level?: string;
  risk_score?: number;
  success?: boolean;
  gas_used?: number;
  violations?: Array<{
    policy: string;
    severity: string;
    message: string;
  }>;
}
