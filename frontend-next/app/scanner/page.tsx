"use client";

import { useState, useEffect, useRef } from "react";
import { Navbar } from "@/components/ui/Navbar";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { API_BASE } from "@/lib/api";
import { cn } from "@/lib/utils";
import {
  Upload,
  Code2,
  FileCode,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  Sparkles,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface DemoContract {
  id: string;
  name: string;
  code: string;
  description: string;
  language: string;
}

interface Vulnerability {
  type: string;
  severity: string;
  title: string;
  description: string;
  location: string;
  recommendation: string;
  confidence: number;
  code_snippet?: string;
}

interface AnalysisResult {
  analysis_id: string;
  timestamp: string;
  language: string;
  vulnerabilities: Vulnerability[];
  severity_counts: { critical: number; high: number; medium: number; low: number };
  risk_score: { score: number; level: string; description: string };
  ai_findings?: Array<{ title: string; description: string; severity: string; confidence: number }>;
  summary: string;
}

const severityClass: Record<string, string> = {
  CRITICAL: "severity-critical",
  HIGH: "severity-high",
  MEDIUM: "severity-medium",
  LOW: "severity-low",
};

export default function ScannerPage() {
  const [tab, setTab] = useState<"manual" | "demo" | "upload">("manual");
  const [code, setCode] = useState("");
  const [language, setLanguage] = useState<"move" | "solidity" | "rust">("move");
  const [demos, setDemos] = useState<DemoContract[]>([]);
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [scanLine, setScanLine] = useState(0);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch(`${API_BASE}/api/contracts/demo-contracts`)
      .then((r) => r.json())
      .then((d) => setDemos(d.contracts || []))
      .catch(() => {});
  }, []);

  const runScan = async () => {
    if (!code.trim()) return;
    setScanning(true);
    setError(null);
    setResult(null);

    const lines = code.split("\n").length;
    let line = 0;
    const interval = setInterval(() => {
      line++;
      setScanLine(line);
      if (line >= lines) clearInterval(interval);
    }, 80);

    try {
      const res = await fetch(`${API_BASE}/api/contracts/analyze-code`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, language, include_ai_analysis: true }),
      });
      if (!res.ok) throw new Error("Scan failed");
      const data = await res.json();
      setResult(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Scan failed");
    } finally {
      clearInterval(interval);
      setScanning(false);
      setScanLine(0);
    }
  };

  const handleUpload = async (file: File) => {
    setScanning(true);
    setError(null);
    setResult(null);
    const form = new FormData();
    form.append("file", file);
    form.append("language", language);
    try {
      const res = await fetch(`${API_BASE}/api/contracts/upload-and-analyze`, {
        method: "POST",
        body: form,
      });
      if (!res.ok) throw new Error("Upload failed");
      const data = await res.json();
      if (data.extracted_code) setCode(data.extracted_code);
      setResult(data.vulnerability_report || data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setScanning(false);
    }
  };

  const selectDemo = (d: DemoContract) => {
    setCode(d.code);
    setLanguage(d.language as "move" | "solidity" | "rust");
    setResult(null);
    setTab("manual");
  };

  return (
    <div className="page-wrapper">
      <Navbar />
      <div className="page-content">
        <div className="mb-8">
          <Badge variant="info" className="mb-3">
            <Code2 size={12} className="mr-1 inline" /> Contract Scanner
          </Badge>
          <h1 className="font-display text-3xl md:text-4xl font-bold mb-2">
            Deep Code Analysis
          </h1>
          <p className="text-slate-400 max-w-2xl">
            Static analysis plus AI enrichment for Move, Solidity, and Rust smart contracts.
            Paste code, upload files, or try our curated demo contracts.
          </p>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          {(["manual", "demo", "upload"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={cn(
                "px-4 py-2 rounded-xl text-sm font-medium transition-all capitalize",
                tab === t
                  ? "bg-violet-600/30 text-white border border-violet-500/40"
                  : "text-slate-400 hover:text-white glass"
              )}
            >
              {t === "manual" ? "Paste Code" : t === "demo" ? "Demo Contracts" : "Upload File"}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Input panel */}
          <GlassCard className="p-6">
            {tab === "demo" ? (
              <div className="space-y-3">
                {demos.length === 0 ? (
                  <p className="text-slate-500 text-sm">Loading demo contracts...</p>
                ) : (
                  demos.map((d) => (
                    <button
                      key={d.id}
                      onClick={() => selectDemo(d)}
                      className="w-full text-left p-4 rounded-xl glass hover:border-violet-500/30 transition-all"
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-medium">{d.name}</span>
                        <Badge>{d.language}</Badge>
                      </div>
                      <p className="text-xs text-slate-500">{d.description}</p>
                    </button>
                  ))
                )}
              </div>
            ) : tab === "upload" ? (
              <div
                className="border-2 border-dashed border-white/10 rounded-xl p-12 text-center cursor-pointer hover:border-violet-500/40 transition-colors"
                onClick={() => fileRef.current?.click()}
              >
                <Upload size={32} className="mx-auto mb-3 text-violet-400" />
                <p className="font-medium mb-1">Drop your contract file here</p>
                <p className="text-xs text-slate-500">.move, .sol, .rs supported</p>
                <input
                  ref={fileRef}
                  type="file"
                  className="hidden"
                  accept=".move,.sol,.rs,.txt"
                  onChange={(e) => e.target.files?.[0] && handleUpload(e.target.files[0])}
                />
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex gap-2">
                    {(["move", "solidity", "rust"] as const).map((l) => (
                      <button
                        key={l}
                        onClick={() => setLanguage(l)}
                        className={cn(
                          "px-3 py-1 rounded-lg text-xs font-medium capitalize transition-all",
                          language === l
                            ? "bg-cyan-600/30 text-cyan-300 border border-cyan-500/40"
                            : "text-slate-500 hover:text-white"
                        )}
                      >
                        {l}
                      </button>
                    ))}
                  </div>
                  <span className="text-xs text-slate-500">
                    {code.split("\n").length} lines
                  </span>
                </div>
                <div className="relative">
                  <textarea
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder={`// Paste your ${language} smart contract here...`}
                    className="w-full h-80 bg-black/30 rounded-xl p-4 font-mono text-sm text-slate-300 border border-white/5 focus:border-violet-500/40 focus:outline-none resize-none"
                    spellCheck={false}
                  />
                  {scanning && (
                    <div
                      className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-violet-500 to-cyan-500 opacity-60 pointer-events-none transition-all"
                      style={{ top: `${scanLine * 1.4}rem` }}
                    />
                  )}
                </div>
              </>
            )}

            {tab !== "upload" && (
              <div className="mt-4 flex justify-end">
                <Button onClick={runScan} loading={scanning} disabled={!code.trim()} icon={Sparkles}>
                  {scanning ? "Scanning..." : "Run Analysis"}
                </Button>
              </div>
            )}
          </GlassCard>

          {/* Results panel */}
          <GlassCard className="p-6">
            <h3 className="font-display font-semibold mb-4 flex items-center gap-2">
              <FileCode size={18} className="text-violet-400" />
              Analysis Results
            </h3>

            {scanning && (
              <div className="flex flex-col items-center justify-center h-64 text-slate-400">
                <Loader2 size={32} className="animate-spin text-violet-400 mb-3" />
                <p className="text-sm">Analyzing contract...</p>
              </div>
            )}

            {error && (
              <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
                {error}
              </div>
            )}

            <AnimatePresence>
              {result && !scanning && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-4"
                >
                  {/* Risk score */}
                  <div className="flex items-center gap-4 p-4 rounded-xl glass">
                    <div
                      className={cn(
                        "w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-bold font-display",
                        result.risk_score.level === "CRITICAL"
                          ? "bg-red-500/20 text-red-400"
                          : result.risk_score.level === "HIGH"
                          ? "bg-orange-500/20 text-orange-400"
                          : result.risk_score.level === "MEDIUM"
                          ? "bg-amber-500/20 text-amber-400"
                          : "bg-emerald-500/20 text-emerald-400"
                      )}
                    >
                      {result.risk_score.score}
                    </div>
                    <div>
                      <p className="font-semibold">{result.risk_score.level} Risk</p>
                      <p className="text-xs text-slate-500">{result.risk_score.description}</p>
                    </div>
                  </div>

                  {/* Severity counts */}
                  <div className="grid grid-cols-4 gap-2">
                    {(["critical", "high", "medium", "low"] as const).map((s) => (
                      <div key={s} className="text-center p-2 rounded-lg glass">
                        <p className="text-lg font-bold">{result.severity_counts[s]}</p>
                        <p className="text-xs text-slate-500 capitalize">{s}</p>
                      </div>
                    ))}
                  </div>

                  <p className="text-sm text-slate-400">{result.summary}</p>

                  {/* Vulnerabilities */}
                  {result.vulnerabilities.length > 0 ? (
                    <div className="space-y-3 max-h-64 overflow-y-auto">
                      {result.vulnerabilities.map((v, i) => (
                        <div key={i} className="p-3 rounded-xl glass text-sm">
                          <div className="flex items-center gap-2 mb-1">
                            <AlertTriangle size={14} className="text-amber-400" />
                            <span className="font-medium">{v.title}</span>
                            <span
                              className={cn(
                                "ml-auto px-2 py-0.5 rounded text-xs",
                                severityClass[v.severity] || "severity-low"
                              )}
                            >
                              {v.severity}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 mb-1">{v.description}</p>
                          <p className="text-xs text-cyan-400">{v.recommendation}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-emerald-400 text-sm p-4 rounded-xl glass">
                      <CheckCircle2 size={16} />
                      No vulnerabilities detected
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {!result && !scanning && !error && (
              <div className="flex flex-col items-center justify-center h-64 text-slate-500 text-sm">
                <Code2 size={32} className="mb-3 opacity-30" />
                Run a scan to see results here
              </div>
            )}
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
