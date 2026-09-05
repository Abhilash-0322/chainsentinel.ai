"use client";

import { useEffect, useState } from "react";
import { TerminalShell } from "@/components/ui/TerminalShell";
import { DataPanel, SeverityBadge } from "@/components/ui/DataPanel";
import {
  getDemoContracts,
  analyzeDemoContract,
  analyzeContract,
  type DemoContract,
  type DemoContractAnalysis,
} from "@/lib/api";

export default function ScannerPage() {
  const [contracts, setContracts] = useState<DemoContract[]>([]);
  const [loading, setLoading] = useState(true);
  const [scanning, setScanning] = useState<string | null>(null);
  const [result, setResult] = useState<DemoContractAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [address, setAddress] = useState("");
  const [mode, setMode] = useState<"demo" | "live">("demo");

  useEffect(() => {
    getDemoContracts()
      .then((data) => setContracts(data.contracts))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const runScan = async (name: string) => {
    setScanning(name);
    setError(null);
    setResult(null);
    try {
      const analysis = await analyzeDemoContract(name);
      setResult(analysis);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Scan failed");
    } finally {
      setScanning(null);
    }
  };

  const runLiveScan = async () => {
    if (!address.trim()) return;
    setScanning("live");
    setError(null);
    setResult(null);
    try {
      const analysis = await analyzeContract(address.trim());
      setResult(analysis);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Scan failed");
    } finally {
      setScanning(null);
    }
  };

  return (
    <TerminalShell title="CONTRACT SCANNER" subtitle="Threat surface mapping · vulnerability extraction · risk scoring">
      <div className="grid-2">
        <DataPanel title="Scan Target">
          <div className="btn-row" style={{ marginBottom: "1rem" }}>
            <button className={`btn-terminal ${mode === "demo" ? "" : "btn-amber"}`} onClick={() => setMode("demo")}>
              [ DEMO CONTRACTS ]
            </button>
            <button className={`btn-terminal ${mode === "live" ? "" : "btn-amber"}`} onClick={() => setMode("live")}>
              [ LIVE ADDRESS ]
            </button>
          </div>

          {mode === "demo" ? (
            loading ? (
              <p className="loading-text">&gt; loading demo contracts...</p>
            ) : (
              contracts.map((c) => (
                <div key={c.name} className="contract-row">
                  <div>
                    <div className="contract-name">{c.name}</div>
                    <div className="contract-desc">{c.description}</div>
                    <div className="vuln-meta" style={{ marginTop: "0.35rem" }}>
                      CRIT:{c.critical_count} HIGH:{c.high_count} MED:{c.medium_count} LOW:{c.low_count}
                    </div>
                  </div>
                  <button className="btn-terminal" disabled={scanning === c.name} onClick={() => runScan(c.name)}>
                    {scanning === c.name ? "[ SCANNING... ]" : "[ SCAN ]"}
                  </button>
                </div>
              ))
            )
          ) : (
            <div>
              <div className="form-group">
                <label className="form-label">Aptos Contract Address</label>
                <input
                  className="terminal-input"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="0x..."
                />
              </div>
              <button className="btn-terminal" disabled={scanning === "live" || !address.trim()} onClick={runLiveScan}>
                {scanning === "live" ? "[ SCANNING... ]" : "[ ANALYZE ]"}
              </button>
            </div>
          )}
        </DataPanel>

        <DataPanel title="Scan Output">
          {error && <p className="error-text">&gt; ERROR: {error}</p>}
          {!result && !error && !scanning && (
            <p className="loading-text">&gt; awaiting scan target...</p>
          )}
          {scanning && <p className="loading-text">&gt; running vulnerability detection pipeline...</p>}
          {result && (
            <div>
              <div className="grid-4" style={{ marginBottom: "1rem" }}>
                <div className="stat-block stat-red">
                  <div className="stat-label">Risk Score</div>
                  <div className="stat-value">{result.risk_score.score}</div>
                </div>
                <div className="stat-block stat-amber">
                  <div className="stat-label">Level</div>
                  <div className="stat-value">{result.risk_score.level.toUpperCase()}</div>
                </div>
                <div className="stat-block stat-red">
                  <div className="stat-label">Critical</div>
                  <div className="stat-value">{result.vulnerabilities.critical_count}</div>
                </div>
                <div className="stat-block stat-amber">
                  <div className="stat-label">High</div>
                  <div className="stat-value">{result.vulnerabilities.high_count}</div>
                </div>
              </div>
              {result.vulnerabilities.vulnerabilities.map((v, i) => (
                <div key={i} className="vuln-item">
                  <div className="vuln-item-header">
                    <span className="vuln-title">{v.title}</span>
                    <SeverityBadge severity={v.severity} />
                  </div>
                  <div className="vuln-meta">{v.location} · conf:{(v.confidence * 100).toFixed(0)}%</div>
                  <p className="vuln-desc">{v.description}</p>
                </div>
              ))}
            </div>
          )}
        </DataPanel>
      </div>
    </TerminalShell>
  );
}
