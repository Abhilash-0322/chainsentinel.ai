import type { Agent, DemoContract, Finding, Language, MarketToken, Policy, ScanResult, Transaction, Workflow } from './types'

export const mockContracts: DemoContract[] = [
  { name: 'vulnerable_token', address: 'demo', description: 'Minting and capability controls are intentionally weakened for scanner validation.', vulnerability_count: 6, critical_count: 2, high_count: 2, medium_count: 1, low_count: 1 },
  { name: 'insecure_dex', address: 'demo', description: 'A DEX with unprotected swaps, unsafe withdrawals, and ignored slippage checks.', vulnerability_count: 5, critical_count: 3, high_count: 1, medium_count: 1, low_count: 0 },
  { name: 'risky_nft', address: 'demo', description: 'NFT ownership, burn, metadata, and mint controls are intentionally exposed.', vulnerability_count: 4, critical_count: 2, high_count: 2, medium_count: 0, low_count: 0 },
]

export const mockAgents: Agent[] = [
  { id: 'threat_hunter', name: 'Threat Hunter', description: 'Finds attack paths, rug-pull signals, and exploitable authorization gaps.', capabilities: ['Threat modeling', 'Exploit paths', 'Severity scoring'], color: '#ff6b5f' },
  { id: 'compliance_auditor', name: 'Compliance Auditor', description: 'Maps protocol behavior to AML, sanctions, SEC, and MiCA controls.', capabilities: ['Policy mapping', 'AML checks', 'Audit trail'], color: '#ffb547' },
  { id: 'gas_wizard', name: 'Gas Wizard', description: 'Surfaces expensive patterns and safer ways to reduce execution cost.', capabilities: ['Gas profiling', 'Refactors', 'Savings estimates'], color: '#c7f36b' },
  { id: 'defi_guardian', name: 'DeFi Guardian', description: 'Reviews oracles, flash-loan surfaces, liquidity, and price manipulation risks.', capabilities: ['Oracle review', 'MEV surfaces', 'Liquidity risk'], color: '#7dd3fc' },
  { id: 'audit_master', name: 'Audit Master', description: 'Turns raw findings into an audit-ready report with remediation priority.', capabilities: ['Audit reports', 'Prioritization', 'Executive summary'], color: '#c4b5fd' },
  { id: 'move_sensei', name: 'Move Sensei', description: 'Understands Aptos resource safety, abilities, capabilities, and module boundaries.', capabilities: ['Move semantics', 'Aptos patterns', 'Resource safety'], color: '#fb7185' },
]

export const mockPolicies: Policy[] = [
  { name: 'blocked_address', policy_type: 'blocked_address', severity: 'critical', description: 'Reject interactions with sanctioned or blocked addresses.', enabled: true, config: { addresses: 3 } },
  { name: 'transaction_value_limit', policy_type: 'value_limit', severity: 'high', description: 'Flag transfers above the configured value threshold.', enabled: true, config: { max_octas: 1000000000000 } },
  { name: 'high_gas_usage', policy_type: 'gas_limit', severity: 'medium', description: 'Review transactions with an unusually high gas footprint.', enabled: true, config: { max_gas: 100000 } },
  { name: 'contract_deployment', policy_type: 'contract_deployment', severity: 'low', description: 'Require an additional review for module deployments.', enabled: false, config: {} },
]

export const mockTransactions: Transaction[] = [
  { hash: '0x7f2…a91c', version: 93842107, sender: '0x8b4c…91e2', type: 'user_transaction', success: true, gas_used: 2810, timestamp: new Date(Date.now() - 1000 * 60 * 3).toISOString() },
  { hash: '0x19a…fe42', version: 93842082, sender: '0x1d0a…c8bf', type: 'entry_function_payload', success: true, gas_used: 8421, timestamp: new Date(Date.now() - 1000 * 60 * 9).toISOString() },
  { hash: '0x03d…7b11', version: 93842031, sender: '0xea1f…712a', type: 'module_publish', success: false, gas_used: 102440, timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString() },
  { hash: '0xa82…dd09', version: 93841998, sender: '0x8b4c…91e2', type: 'entry_function_payload', success: true, gas_used: 3612, timestamp: new Date(Date.now() - 1000 * 60 * 22).toISOString() },
]

export const mockWorkflows: Workflow[] = [
  { key: 'solana_trading_bot', id: '696abab2c28c63108ddb7dbe', name: 'Solana signal runner', description: 'Analyzes liquidity, RSI, MACD, then routes the top signals through Raydium.', status: 'ready', chain: 'Solana', steps: ['Inspect wallet', 'Filter liquidity', 'Run indicators', 'Execute swap'] },
  { key: 'security_triage', id: 'local-security-triage', name: 'Security triage', description: 'Runs a scanner, threat score, and audit summary on a contract submission.', status: 'ready', chain: 'Multi-chain', steps: ['Scan source', 'Score threats', 'Generate report'] },
]

export const mockMarket: MarketToken[] = [
  { symbol: 'APT', name: 'Aptos', price: 8.42, price_change_percentage_24h: 3.18, market_cap: 4_120_000_000, volume_24h: 182_000_000 },
  { symbol: 'ETH', name: 'Ethereum', price: 3_842.12, price_change_percentage_24h: 1.42, market_cap: 462_000_000_000, volume_24h: 18_200_000_000 },
  { symbol: 'SOL', name: 'Solana', price: 184.63, price_change_percentage_24h: -0.82, market_cap: 85_100_000_000, volume_24h: 3_900_000_000 },
  { symbol: 'BTC', name: 'Bitcoin', price: 108_402.2, price_change_percentage_24h: 0.54, market_cap: 2_140_000_000_000, volume_24h: 41_200_000_000 },
]

const samples: Record<Language, string> = {
  move: `module 0x1::vault {
    struct AdminCapability has key, copy { }

    public entry fun drain(vault: &mut Vault, amount: u64) {
      let balance = borrow_global_mut<Balance>(@vault);
      coin::withdraw(&signer::address_of(@vault), amount);
    }

    public entry fun mint_to_anyone(recipient: address, amount: u64) {
      mint(recipient, amount);
    }
  }`,
  solidity: `pragma solidity ^0.8.0;
contract Treasury {
  address public owner;
  function sweep(address payable to) public {
    require(tx.origin == owner);
    to.transfer(address(this).balance);
  }
  function upgrade(address target) public { target.delegatecall(""); }
}`,
  rust: `pub fn settle(ctx: Context<Settle>, amount: u64) {
  let fee = amount.checked_add(100).unwrap();
  unsafe { std::ptr::write(ctx.accounts.vault, fee); }
}`,
}

export const sampleCode = (language: Language) => samples[language]

const finding = (severity: Finding['severity'], title: string, description: string, location: string, recommendation: string): Finding => ({
  type: title.toLowerCase().replaceAll(' ', '_'),
  severity,
  title,
  description,
  location,
  recommendation,
  confidence: 0.92,
})

export function mockScan(code: string, language: Language): ScanResult {
  const findings: Finding[] = []
  const patterns = language === 'solidity'
    ? [['tx.origin', 'critical', 'Authorization uses tx.origin', 'Use msg.sender and explicit role checks.'], ['delegatecall', 'high', 'Delegatecall target is user-controlled', 'Validate implementation addresses and gate upgrades.'], ['transfer(', 'medium', 'Legacy transfer can hard-fail', 'Use call with explicit return-value handling.']]
    : language === 'rust'
      ? [['unwrap()', 'medium', 'Unwrap can panic at runtime', 'Propagate errors with ? or handle the Result.'], ['unsafe', 'high', 'Unsafe block bypasses Rust safety guarantees', 'Minimize unsafe code and document invariants.']]
      : [['public entry fun mint_to_anyone', 'critical', 'Entry function has no signer authorization', 'Require a signer and verify the capability before minting.'], ['has key, copy', 'high', 'Capability can be duplicated', 'Remove copy from privileged capability resources.'], ['borrow_global_mut', 'medium', 'Global state is mutated', 'Verify authorization immediately before the mutation.']]
  patterns.forEach(([pattern, severity, title, recommendation], index) => {
    const line = code.split('\n').findIndex((item) => item.includes(pattern))
    if (line !== -1) findings.push(finding(severity as Finding['severity'], title, `Pattern "${pattern}" was detected in the submitted source.`, `Line ${line + 1}`, recommendation))
    else if (index === 0 && code.length > 80) findings.push(finding(severity as Finding['severity'], title, `The submitted source should be reviewed for this common risk pattern.`, 'Source review', recommendation))
  })
  const counts = { critical: 0, high: 0, medium: 0, low: 0, info: 0 }
  findings.forEach((item) => { counts[item.severity] += 1 })
  const score = Math.min(100, counts.critical * 25 + counts.high * 15 + counts.medium * 8 + counts.low * 3)
  return {
    analysis_id: `offline_${Date.now()}`,
    timestamp: new Date().toISOString(),
    language,
    vulnerabilities: findings,
    severity_counts: counts,
    risk_score: { score, level: score >= 80 ? 'critical' : score >= 60 ? 'high' : score >= 30 ? 'medium' : 'low', description: `Risk score: ${score}/100` },
    summary: `Found ${findings.length} vulnerabilities in offline analysis: ${counts.critical} critical, ${counts.high} high, ${counts.medium} medium.`,
  }
}
