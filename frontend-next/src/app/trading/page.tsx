"use client";

import { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { TerminalShell } from "@/components/ui/TerminalShell";
import { DataPanel, StatBlock } from "@/components/ui/DataPanel";
import { getWorkflows, executeSolanaTradingBot, getChartData, type Workflow } from "@/lib/api";

export default function TradingPage() {
  const [workflow, setWorkflow] = useState<Workflow | null>(null);
  const [executing, setExecuting] = useState(false);
  const [result, setResult] = useState<Record<string, unknown> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [chartData, setChartData] = useState<{ time: string; price: number }[]>([]);

  useEffect(() => {
    getWorkflows()
      .then((data) => {
        const bot = data.workflows.find((w) => w.name.toLowerCase().includes("trading"));
        setWorkflow(bot || data.workflows[0] || null);
      })
      .catch(() => {});

    getChartData("SOL", "7d")
      .then((data) => {
        const points = data.data.slice(-48).map((d) => ({
          time: new Date(d.timestamp).toLocaleDateString(undefined, { month: "short", day: "numeric" }),
          price: d.close,
        }));
        setChartData(points);
      })
      .catch(() => {});
  }, []);

  const runBot = async () => {
    setExecuting(true);
    setError(null);
    setResult(null);
    try {
      const res = await executeSolanaTradingBot();
      setResult(res);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Bot execution failed");
    } finally {
      setExecuting(false);
    }
  };

  return (
    <TerminalShell title="TRADING TERMINAL" subtitle="Solana automated trading bot · RSI/MACD signal engine · Raydium execution">
      <div className="grid-4" style={{ marginBottom: "1.5rem" }}>
        <StatBlock label="Chain" value="SOLANA" accent="green" />
        <StatBlock label="DEX" value="RAYDIUM" accent="amber" />
        <StatBlock label="Min Liquidity" value="$250K" accent="green" />
        <StatBlock label="Bot Status" value={executing ? "RUNNING" : "STANDBY"} accent={executing ? "amber" : "green"} />
      </div>

      <div className="grid-2">
        <DataPanel title="Sol Price Feed (7D)">
          <div className="chart-wrap">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1a2f1a" />
                  <XAxis dataKey="time" tick={{ fill: "#5a8a5a", fontSize: 10 }} />
                  <YAxis tick={{ fill: "#5a8a5a", fontSize: 10 }} domain={["auto", "auto"]} />
                  <Tooltip
                    contentStyle={{ background: "#0a0f0a", border: "1px solid #2a4a2a", fontFamily: "monospace", fontSize: 11 }}
                  />
                  <Line type="monotone" dataKey="price" stroke="#14F195" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <p className="loading-text">&gt; fetching price feed...</p>
            )}
          </div>
        </DataPanel>

        <DataPanel title={workflow?.name || "Trading Bot"}>
          {workflow && (
            <>
              <p style={{ fontSize: "0.78rem", color: "var(--text-dim)", marginBottom: "0.75rem" }}>{workflow.description}</p>
              <div style={{ marginBottom: "1rem" }}>
                {workflow.steps.map((step, i) => (
                  <div key={i} className="workflow-step">
                    <span className="step-icon">{step.icon}</span>
                    <div>
                      <div className="step-agent">{step.agent}</div>
                      <div className="step-task">{step.task}</div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
          <button className="btn-terminal btn-amber" disabled={executing} onClick={runBot}>
            {executing ? "[ BOT RUNNING... ]" : "[ EXECUTE TRADING BOT ]"}
          </button>
          {error && <p className="error-text" style={{ marginTop: "1rem" }}>&gt; {error}</p>}
          {result && (
            <pre
              style={{
                marginTop: "1rem",
                fontFamily: "var(--font-mono)",
                fontSize: "0.68rem",
                color: "var(--green)",
                overflow: "auto",
                whiteSpace: "pre-wrap",
                border: "1px solid var(--border)",
                padding: "0.75rem",
                background: "var(--bg)",
              }}
            >
              {JSON.stringify(result, null, 2)}
            </pre>
          )}
        </DataPanel>
      </div>
    </TerminalShell>
  );
}
