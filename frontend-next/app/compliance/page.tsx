"use client";

import { CheckCircle2, Plus, ShieldCheck, ToggleRight } from "lucide-react";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { endpoints } from "@/lib/api";
import type { Policy } from "@/lib/types";
import { EmptyState, Eyebrow, LoadingState, OfflineNotice, SeverityBadge, StatusBadge } from "@/components/UI";

const fallbackPolicies: Policy[] = [
  { name: "blocked_address", policy_type: "blocked_address", severity: "critical", description: "Reject transactions involving addresses on the deny list.", enabled: true, config: {} },
  { name: "high_gas_usage", policy_type: "gas_limit", severity: "medium", description: "Flag transactions that consume an abnormal amount of gas.", enabled: true, config: { max_gas: 100000 } },
  { name: "suspicious_payload", policy_type: "payload_pattern", severity: "high", description: "Review payloads that match known suspicious interaction patterns.", enabled: true, config: {} },
  { name: "large_transfer", policy_type: "value_threshold", severity: "high", description: "Escalate transfers above the configured transaction value threshold.", enabled: false, config: { threshold: 100000000 } },
];

export default function CompliancePage() {
  const [policies, setPolicies] = useState<Policy[]>(fallbackPolicies);
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState(false);
  const [sender, setSender] = useState("");
  const [receiver, setReceiver] = useState("");
  const [value, setValue] = useState("");
  const [result, setResult] = useState<{ passed: boolean; violations: Array<{ policy_name: string; severity: string; message: string }>; policies_checked: number } | null>(null);
  const [checking, setChecking] = useState(false);
  const load = async () => { setLoading(true); try { setPolicies(await endpoints.policies()); setOffline(false); } catch { setOffline(true); } finally { setLoading(false); } };
  useEffect(() => { load(); }, []);
  const toggle = async (policy: Policy) => { try { const updated = await endpoints.togglePolicy(policy.name); setPolicies((items) => items.map((item) => item.name === policy.name ? { ...item, enabled: updated.enabled } : item)); } catch { setPolicies((items) => items.map((item) => item.name === policy.name ? { ...item, enabled: !item.enabled } : item)); setOffline(true); } };
  const check = async (event: React.FormEvent) => { event.preventDefault(); setChecking(true); try { setResult(await endpoints.checkCompliance({ sender: sender || "0x1", receiver: receiver || undefined, value: Number(value) || 0, gas_used: 0 })); setOffline(false); } catch { setResult({ passed: false, policies_checked: policies.filter((policy) => policy.enabled).length, violations: [{ policy_name: "offline_mode", severity: "info", message: "Connect the backend to evaluate this transaction against live policies." }] }); setOffline(true); } finally { setChecking(false); } };
  return <AppShell><div className="page-wrap">
    <div className="page-intro"><div><Eyebrow number="04">Control / compliance</Eyebrow><h1>Rules that hold<br /><span style={{ color: "var(--orange)" }}>under pressure.</span></h1><p>Make policy enforceable. Review the active control set, toggle coverage and test a transaction before it moves.</p></div><StatusBadge tone="success"><ShieldCheck size={12} /> policy engine ready</StatusBadge></div>
    {offline && <OfflineNotice>Policy service is unavailable. Local control definitions remain visible; changes will sync once the backend is connected.</OfflineNotice>}
    <div className="two-col">
      <section className="panel"><div className="panel-heading"><div><h2>Active control set</h2><p>{policies.filter((policy) => policy.enabled).length} of {policies.length} controls enabled</p></div><ToggleRight size={18} /></div>{loading ? <LoadingState label="Loading policies" /> : policies.length ? policies.map((policy) => <div className="policy-row" key={policy.name}><div className="policy-name">{policy.name.replaceAll("_", " ")}</div><div className="policy-type">{policy.policy_type}</div><div className="policy-description">{policy.description}</div><button className={`toggle ${policy.enabled ? "toggle-on" : ""}`} aria-label={`Toggle ${policy.name}`} aria-pressed={policy.enabled} onClick={() => toggle(policy)}><span /></button></div>) : <EmptyState title="No policies configured" description="Create a policy through the API to begin enforcement." />}</section>
      <section className="panel"><div className="panel-heading"><div><h2>Test a transaction</h2><p>Run the active policy set against a payload</p></div><Plus size={18} /></div><div className="panel-body"><form onSubmit={check}><div className="form-field"><label className="form-label" htmlFor="sender">Sender address</label><input className="input" id="sender" value={sender} onChange={(event) => setSender(event.target.value)} placeholder="0x1…" /></div><div className="form-field"><label className="form-label" htmlFor="receiver">Receiver (optional)</label><input className="input" id="receiver" value={receiver} onChange={(event) => setReceiver(event.target.value)} placeholder="0x…" /></div><div className="form-field"><label className="form-label" htmlFor="value">Value / octas</label><input className="input" id="value" type="number" min="0" value={value} onChange={(event) => setValue(event.target.value)} placeholder="0" /></div><button className="button button-yellow" type="submit" disabled={checking}>{checking ? "Checking…" : <><ShieldCheck size={15} /> Check compliance</>}</button></form>{result && <div className={`check-result ${result.passed ? "check-passed" : "check-failed"}`}><div className="check-result-head">{result.passed ? <CheckCircle2 size={22} /> : <ShieldCheck size={22} />}<div><strong>{result.passed ? "Transaction passed" : "Review required"}</strong><small>{result.policies_checked} policies evaluated</small></div></div>{result.violations.map((violation) => <div className="violation" key={violation.policy_name}><SeverityBadge severity={violation.severity} /><span>{violation.message}</span></div>)}</div>}</div></section>
    </div>
    <section className="section-gap controls-callout"><div><Eyebrow>Control philosophy</Eyebrow><h2>Good compliance is a product feature.</h2><p>Every violation should be understandable to an operator, traceable to a policy and connected to an action. Keep the control set close to the risk surface.</p></div><div className="control-stack"><span>01 / DEFINE</span><span>02 / CHECK</span><span>03 / ESCALATE</span></div></section>
  </div></AppShell>;
}
