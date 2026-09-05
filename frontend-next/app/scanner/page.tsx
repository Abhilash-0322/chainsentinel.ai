"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Code2,
  FileUp,
  Play,
  Sparkles,
  Upload,
} from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { EmptyState, LoadingPulse, Panel, StatCard } from "@/components/Panel";
import {
  analyzeCode,
  analyzeDemoContract,
  getDemoContracts,
  uploadAndAnalyze,
  type CodeAnalysisResult,
} from "@/lib/api";
import { cn, severityColor } from "@/lib/utils";

type Tab = "code" | "upload" | "demo";
type Language = "move" | "solidity" | "rust";

const SAMPLE_MOVE = `module sender::vault {
    use std::signer;
    struct Vault has key { balance: u64 }

    public entry fun withdraw(account: &signer, amount: u64) acquires Vault {
        let vault = borrow_global_mut<Vault>(signer::address_of(account));
        vault.balance = vault.balance - amount; // Missing balance check
    }
}`;

export default function ScannerPage() {
  const [tab, setTab] = useState<Tab>("code");
  const [language, setLanguage] = useState<Language>("move");
  const [code, setCode] = useState(SAMPLE_MOVE);
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState<CodeAnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [demos, setDemos] = useState<
    Array<{ name: string; address: string; description: string; vulnerability_count: number }>
  >([]);
  const [selectedDemo, setSelectedDemo] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    getDemoContracts()
      .then((data) => setDemos(data.contracts || []))
      .catch(() => setDemos([]));
  }, []);

  const runAnalysis = async () => {
    setScanning(true);
    setError(null);
    setResult(null);
    try {
      if (tab === "demo" && selectedDemo) {
        const demo = await analyzeDemoContract(selectedDemo);
        setResult({
          vulnerabilities: demo.vulnerabilities?.vulnerabilities || [],
          severity_counts: {
            critical: demo.vulnerabilities?.critical_count || 0,
            high: demo.vulnerabilities?.high_count || 0,
            medium: demo.vulnerabilities?.medium_count || 0,
            low: demo.vulnerabilities?.low_count || 0,
          },
          risk_score: demo.risk_score,
          summary: demo.vulnerabilities?.summary || demo.description,
        });
      } else if (tab === "upload" && file) {
        const data = await uploadAndAnalyze(file, language);
        setResult(data.analysis);
      } else {
        const data = await analyzeCode(code, language, true);
        setResult(data);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Scan failed");
    } finally {
      setScanning(false);
    }
  };

  const counts = result?.severity_counts;

  return (
    <PageShell
      eyebrow="Contract Observatory"
      title="Deep Space Scanner"
      subtitle="Paste source, upload bytecode companions, or forensically analyze curated demo contracts. Every finding is ranked, explained, and actionable."
      actions={
        <button
          type="button"
          onClick={runAnalysis}
          disabled={scanning || (tab === "upload" && !file) || (tab === "demo" && !selectedDemo)}
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[var(--obs-gold)] to-[#b8941f] px-6 py-3 text-sm font-semibold text-[#0a0f1a] disabled:opacity-50"
        >
          {scanning ? <Sparkles className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
          {scanning ? "Scanning…" : "Run Analysis"}
        </button>
      }
    >
      <div className="mb-6 flex flex-wrap gap-2">
        {(
          [
            { id: "code", label: "Source Code", icon: Code2 },
            { id: "upload", label: "Upload File", icon: FileUp },
            { id: "demo", label: "Demo Contracts", icon: AlertTriangle },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={cn(
              "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition",
              tab === item.id
                ? "border-[var(--obs-cyan)]/40 bg-[var(--obs-cyan)]/10 text-white"
                : "border-[var(--obs-border)] text-[var(--obs-muted)] hover:text-white"
            )}
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <Panel title="Input Channel">
          {tab !== "demo" && (
            <div className="mb-4 flex flex-wrap gap-2">
              {(["move", "solidity", "rust"] as Language[]).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLanguage(lang)}
                  className={cn(
                    "rounded-full px-3 py-1.5 text-xs uppercase tracking-wider",
                    language === lang
                      ? "bg-[var(--obs-gold)]/20 text-[var(--obs-gold-soft)]"
                      : "text-[var(--obs-muted)] hover:text-white"
                  )}
                >
                  {lang}
                </button>
              ))}
            </div>
          )}

          {tab === "code" && (
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="min-h-[420px] w-full resize-y rounded-xl border border-[var(--obs-border)] bg-[#020617]/80 p-4 font-mono text-sm leading-relaxed text-[var(--obs-cyan)] outline-none focus:border-[var(--obs-cyan)]/40"
              spellCheck={false}
            />
          )}

          {tab === "upload" && (
            <div
              role="button"
              tabIndex={0}
              onClick={() => fileRef.current?.click()}
              onKeyDown={(e) => e.key === "Enter" && fileRef.current?.click()}
              className="flex min-h-[320px] cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-[var(--obs-border)] bg-white/[0.02] p-8 text-center transition hover:border-[var(--obs-cyan)]/30"
            >
              <Upload className="mb-4 h-10 w-10 text-[var(--obs-gold)]" />
              <p className="text-white">Drop a .move, .sol, or .rs file</p>
              <p className="mt-2 text-sm text-[var(--obs-muted)]">
                {file ? file.name : "Click to browse your contract"}
              </p>
              <input
                ref={fileRef}
                type="file"
                accept=".move,.sol,.rs,.txt"
                className="hidden"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
              />
            </div>
          )}

          {tab === "demo" && (
            <div className="grid gap-3 sm:grid-cols-2">
              {demos.length === 0 ? (
                <EmptyState
                  icon={<AlertTriangle className="h-6 w-6" />}
                  title="No demo contracts loaded"
                  description="Connect to the ChainSentinel backend to browse curated vulnerable samples."
                />
              ) : (
                demos.map((demo) => (
                  <button
                    key={demo.name}
                    type="button"
                    onClick={() => setSelectedDemo(demo.name)}
                    className={cn(
                      "rounded-xl border p-4 text-left transition",
                      selectedDemo === demo.name
                        ? "border-[var(--obs-gold)]/40 bg-[var(--obs-gold)]/10"
                        : "border-[var(--obs-border)] hover:border-[var(--obs-cyan)]/30"
                    )}
                  >
                    <p className="font-medium text-white">{demo.name}</p>
                    <p className="mt-2 line-clamp-2 text-sm text-[var(--obs-muted)]">
                      {demo.description}
                    </p>
                    <p className="mt-3 text-xs text-[var(--obs-cyan)]">
                      {demo.vulnerability_count} known issues
                    </p>
                  </button>
                ))
              )}
            </div>
          )}

          {error && (
            <p className="mt-4 rounded-xl border border-[var(--obs-danger)]/30 bg-[var(--obs-danger)]/10 px-4 py-3 text-sm text-[var(--obs-danger)]">
              {error}
            </p>
          )}
        </Panel>

        <div className="space-y-6">
          {scanning && (
            <Panel>
              <LoadingPulse label="Tracing execution paths across the bytecode sky…" />
            </Panel>
          )}

          {!scanning && !result && (
            <Panel>
              <EmptyState
                icon={<Sparkles className="h-6 w-6" />}
                title="Awaiting transmission"
                description="Configure your input and launch a scan. Results will appear with severity breakdowns and remediation guidance."
              />
            </Panel>
          )}

          {result && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <StatCard
                  label="Risk Score"
                  value={result.risk_score?.score ?? "—"}
                  hint={result.risk_score?.level}
                  tone="gold"
                />
                <StatCard
                  label="Findings"
                  value={result.vulnerabilities?.length ?? 0}
                  hint="Total vulnerabilities"
                  tone="cyan"
                />
              </div>

              {counts && (
                <Panel title="Severity Spectrum">
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {[
                      ["Critical", counts.critical, "danger"],
                      ["High", counts.high, "danger"],
                      ["Medium", counts.medium, "gold"],
                      ["Low", counts.low, "cyan"],
                    ].map(([label, value, tone]) => (
                      <StatCard
                        key={label as string}
                        label={label as string}
                        value={value as number}
                        tone={tone as "danger" | "gold" | "cyan"}
                      />
                    ))}
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-[var(--obs-muted)]">
                    {result.summary}
                  </p>
                </Panel>
              )}

              <Panel title="Findings Log">
                <div className="max-h-[520px] space-y-3 overflow-y-auto pr-1">
                  {result.vulnerabilities?.length ? (
                    result.vulnerabilities.map((vuln, i) => (
                      <article
                        key={`${vuln.title}-${i}`}
                        className="rounded-xl border border-[var(--obs-border)] bg-white/[0.02] p-4"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={cn(
                              "rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider",
                              severityColor(vuln.severity)
                            )}
                          >
                            {vuln.severity}
                          </span>
                          <span className="text-xs text-[var(--obs-muted)]">{vuln.type}</span>
                        </div>
                        <h3 className="mt-3 font-medium text-white">{vuln.title}</h3>
                        <p className="mt-2 text-sm text-[var(--obs-muted)]">{vuln.description}</p>
                        <p className="mt-3 text-xs text-[var(--obs-cyan)]">{vuln.location}</p>
                        <p className="mt-2 text-sm text-[var(--obs-gold-soft)]">
                          → {vuln.recommendation}
                        </p>
                      </article>
                    ))
                  ) : (
                    <EmptyState
                      icon={<Sparkles className="h-6 w-6" />}
                      title="Clean sweep"
                      description="No vulnerabilities detected in this pass. Consider a secondary agent review for defense in depth."
                    />
                  )}
                </div>
              </Panel>
            </>
          )}
        </div>
      </div>
    </PageShell>
  );
}
