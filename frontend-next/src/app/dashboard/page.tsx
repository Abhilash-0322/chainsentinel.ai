"use client";

import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { TerminalShell } from "@/components/ui/TerminalShell";
import { DataPanel, StatBlock } from "@/components/ui/DataPanel";
import {
  getHealth,
  getDemoContracts,
  getComplianceStats,
  getAgentStats,
  getMonitorStatus,
} from "@/lib/api";

const SEV_COLORS = ["#ff0040", "#ffb000", "#00ff41", "#5a8a5a"];

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [health, setHealth] = useState<{ status: string; version: string; aptos_network: string; ai_enabled: boolean } | null>(null);
  const [vulnData, setVulnData] = useState<{ name: string; critical: number; high: number; medium: number; low: number }[]>([]);
  const [severityPie, setSeverityPie] = useState<{ name: string; value: number }[]>([]);
  const [compliance, setCompliance] = useState<{ total_policies: number; enabled_policies: number; blocked_addresses: number } | null>(null);
  const [agents, setAgents] = useState(0);
  const [monitoring, setMonitoring] = useState(false);

  useEffect(() => {
    Promise.all([getHealth(), getDemoContracts(), getComplianceStats(), getAgentStats(), getMonitorStatus()])
      .then(([h, demo, comp, agentStats, monitor]) => {
        setHealth(h);
        setCompliance(comp);
        setAgents(agentStats.total_agents);
        setMonitoring(monitor.is_monitoring);

        const chart = demo.contracts.map((c) => ({
          name: c.name.replace("_", " "),
          critical: c.critical_count,
          high: c.high_count,
          medium: c.medium_count,
          low: c.low_count,
        }));
        setVulnData(chart);

        const totals = demo.contracts.reduce(
          (acc, c) => ({
            critical: acc.critical + c.critical_count,
            high: acc.high + c.high_count,
            medium: acc.medium + c.medium_count,
            low: acc.low + c.low_count,
          }),
          { critical: 0, high: 0, medium: 0, low: 0 }
        );
        setSeverityPie([
          { name: "CRITICAL", value: totals.critical },
          { name: "HIGH", value: totals.high },
          { name: "MEDIUM", value: totals.medium },
          { name: "LOW", value: totals.low },
        ]);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <TerminalShell title="OPS DASHBOARD" subtitle="Real-time security telemetry · policy enforcement · agent fleet status">
      {loading ? (
        <p className="loading-text">&gt; ingesting telemetry streams...</p>
      ) : (
        <>
          <div className="grid-4" style={{ marginBottom: "1.5rem" }}>
            <StatBlock label="System" value={health?.status?.toUpperCase() || "N/A"} accent="green" />
            <StatBlock label="Version" value={health?.version || "—"} accent="green" />
            <StatBlock label="Network" value={health?.aptos_network?.toUpperCase() || "—"} accent="amber" />
            <StatBlock label="AI Engine" value={health?.ai_enabled ? "ACTIVE" : "OFF"} accent={health?.ai_enabled ? "green" : "red"} />
            <StatBlock label="Policies" value={compliance?.enabled_policies ?? 0} unit={`/${compliance?.total_policies ?? 0}`} accent="green" />
            <StatBlock label="Blocked Addrs" value={compliance?.blocked_addresses ?? 0} accent="red" />
            <StatBlock label="AI Agents" value={agents} accent="green" />
            <StatBlock label="Monitor" value={monitoring ? "ACTIVE" : "IDLE"} accent={monitoring ? "amber" : "green"} />
          </div>

          <div className="grid-2">
            <DataPanel title="Vulnerability Distribution">
              <div className="chart-wrap">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={vulnData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1a2f1a" />
                    <XAxis dataKey="name" tick={{ fill: "#5a8a5a", fontSize: 10 }} />
                    <YAxis tick={{ fill: "#5a8a5a", fontSize: 10 }} />
                    <Tooltip
                      contentStyle={{ background: "#0a0f0a", border: "1px solid #2a4a2a", fontFamily: "monospace", fontSize: 11 }}
                    />
                    <Bar dataKey="critical" stackId="a" fill="#ff0040" />
                    <Bar dataKey="high" stackId="a" fill="#ffb000" />
                    <Bar dataKey="medium" stackId="a" fill="#00ff41" />
                    <Bar dataKey="low" stackId="a" fill="#5a8a5a" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </DataPanel>

            <DataPanel title="Severity Breakdown">
              <div className="chart-wrap">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={severityPie} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label={({ name, value }) => `${name}:${value}`}>
                      {severityPie.map((_, i) => (
                        <Cell key={i} fill={SEV_COLORS[i % SEV_COLORS.length]} stroke="#050805" />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ background: "#0a0f0a", border: "1px solid #2a4a2a", fontFamily: "monospace", fontSize: 11 }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </DataPanel>
          </div>
        </>
      )}
    </TerminalShell>
  );
}
