"use client";

import { useEffect, useState } from "react";
import { TerminalShell } from "@/components/ui/TerminalShell";
import { DataPanel } from "@/components/ui/DataPanel";
import { getWorkflows, executeWorkflow, type Workflow } from "@/lib/api";

export default function WorkflowsPage() {
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [loading, setLoading] = useState(true);
  const [executing, setExecuting] = useState<string | null>(null);
  const [result, setResult] = useState<Record<string, unknown> | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getWorkflows()
      .then((data) => setWorkflows(data.workflows))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const runWorkflow = async (wf: Workflow) => {
    setExecuting(wf.id);
    setError(null);
    setResult(null);
    try {
      const res = await executeWorkflow(wf.id);
      setResult(res);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Execution failed");
    } finally {
      setExecuting(null);
    }
  };

  return (
    <TerminalShell title="WORKFLOW ENGINE" subtitle="On-Demand.io orchestration · automated response pipelines">
      {loading ? (
        <p className="loading-text">&gt; loading workflow registry...</p>
      ) : (
        <>
          {workflows.map((wf) => (
            <DataPanel key={wf.id} title={wf.name}>
              <p style={{ fontSize: "0.78rem", color: "var(--text-dim)", marginBottom: "0.75rem" }}>{wf.description}</p>
              <div style={{ marginBottom: "1rem" }}>
                {wf.steps.map((step, i) => (
                  <div key={i} className="workflow-step">
                    <span className="step-icon">{step.icon}</span>
                    <div>
                      <div className="step-agent">{step.agent}</div>
                      <div className="step-task">{step.task}</div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="btn-row">
                <button className="btn-terminal" disabled={executing === wf.id} onClick={() => runWorkflow(wf)}>
                  {executing === wf.id ? "[ EXECUTING... ]" : "[ EXECUTE WORKFLOW ]"}
                </button>
              </div>
            </DataPanel>
          ))}

          {error && <p className="error-text" style={{ marginTop: "1rem" }}>&gt; {error}</p>}
          {result && (
            <DataPanel title="Execution Output">
              <pre
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "0.72rem",
                  color: "var(--green)",
                  overflow: "auto",
                  whiteSpace: "pre-wrap",
                }}
              >
                {JSON.stringify(result, null, 2)}
              </pre>
            </DataPanel>
          )}
        </>
      )}
    </TerminalShell>
  );
}
