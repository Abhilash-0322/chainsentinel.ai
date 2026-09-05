"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { TerminalShell } from "@/components/ui/TerminalShell";
import { TerminalNarrative } from "@/components/terminal/TerminalNarrative";
import { StatBlock } from "@/components/ui/DataPanel";
import { getHealth, getDemoContracts, getAgentStats } from "@/lib/api";

export default function LandingPage() {
  const [health, setHealth] = useState<{ status: string; aptos_network: string; ai_enabled: boolean } | null>(null);
  const [stats, setStats] = useState({ contracts: 0, vulns: 0, agents: 0 });

  useEffect(() => {
    Promise.all([getHealth(), getDemoContracts(), getAgentStats()])
      .then(([h, demo, agents]) => {
        setHealth(h);
        setStats({
          contracts: demo.contracts.length,
          vulns: demo.total_vulnerabilities,
          agents: agents.total_agents,
        });
      })
      .catch(() => {});
  }, []);

  return (
    <TerminalShell>
      <div className="landing-hero">
        <div className="hero-text">
          <div className="pipeline-flow">
            <span className="pipeline-node">THREAT SURFACE</span>
            <span className="pipeline-arrow">→</span>
            <span className="pipeline-node">SIGNAL</span>
            <span className="pipeline-arrow">→</span>
            <span className="pipeline-node">RESPONSE</span>
          </div>
          <h1>
            BLOCKCHAIN
            <br />
            THREAT TERMINAL
          </h1>
          <p>
            ChainSentinel is a security operations terminal for smart contract analysis,
            AI-powered threat detection, and automated response workflows. Dense data. Zero noise.
            Built for operators who need signal, not dashboards.
          </p>
          <div className="btn-row">
            <Link href="/scanner" className="btn-terminal">
              [ INIT SCAN ]
            </Link>
            <Link href="/dashboard" className="btn-terminal btn-amber">
              [ OPEN DASHBOARD ]
            </Link>
          </div>
        </div>
        <TerminalNarrative />
      </div>

      <div className="grid-4">
        <StatBlock label="System Status" value={health?.status?.toUpperCase() || "..."} accent="green" />
        <StatBlock label="Aptos Network" value={health?.aptos_network?.toUpperCase() || "..."} accent="amber" />
        <StatBlock label="Demo Contracts" value={stats.contracts} accent="green" />
        <StatBlock label="Mapped Vulns" value={stats.vulns} accent="red" />
        <StatBlock label="AI Agents" value={stats.agents} accent="green" />
        <StatBlock label="AI Stack" value={health?.ai_enabled ? "ONLINE" : "OFFLINE"} accent={health?.ai_enabled ? "green" : "red"} />
      </div>
    </TerminalShell>
  );
}
