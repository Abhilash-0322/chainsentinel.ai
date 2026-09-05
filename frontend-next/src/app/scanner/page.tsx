"use client";

import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { AlertTriangle, FileCode, Loader2, Upload } from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";
import { EditorialHeading } from "@/components/editorial/EditorialHeading";
import {
  analyzeCode,
  getContractDemoList,
  getDemoContracts,
} from "@/lib/api";
import type { DemoContract } from "@/lib/types";
import { cn } from "@/lib/utils";

const SAMPLE_MOVE = `module 0x1::vulnerable_token {
    use std::signer;
    struct Token has key { balance: u64 }

    public entry fun transfer(account: &signer, to: address, amount: u64) {
        // Missing access control — anyone can drain
        let token = borrow_global_mut<Token>(signer::address_of(account));
        token.balance = token.balance - amount;
    }
}`;

export default function ScannerPage() {
  const [demos, setDemos] = useState<DemoContract[]>([]);
  const [contractList, setContractList] = useState<
    Array<{ name: string; address: string; description: string; language: string }>
  >([]);
  const [code, setCode] = useState(SAMPLE_MOVE);
  const [language, setLanguage] = useState("move");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Record<string, unknown> | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getDemoContracts()
      .then((d) => setDemos(d.contracts))
      .catch(() => {});
    getContractDemoList()
      .then((d) => setContractList(d.contracts || []))
      .catch(() => {});
  }, []);

  const runAnalysis = useCallback(async () => {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const data = await analyzeCode(code, language);
      setResult(data as Record<string, unknown>);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Analysis failed");
    } finally {
      setLoading(false);
    }
  }, [code, language]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result as string;
      setCode(text);
      const ext = file.name.split(".").pop()?.toLowerCase();
      if (ext === "sol") setLanguage("solidity");
      else if (ext === "rs") setLanguage("rust");
      else setLanguage("move");
    };
    reader.readAsText(file);
  };

  const severityColor = (s: string) => {
    const lower = s.toLowerCase();
    if (lower === "critical") return "text-danger";
    if (lower === "high") return "text-orange-700";
    if (lower === "medium") return "text-amber-700";
    return "text-stone";
  };

  const vulns =
    (result?.vulnerabilities as Array<Record<string, unknown>>) ||
    (result?.analysis as Record<string, unknown>)?.vulnerabilities as Array<Record<string, unknown>> ||
    [];

  return (
    <PageShell>
      <section className="border-b border-border bg-cream-dark py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <EditorialHeading
            chapter="Chapter I — Scanner"
            title="Source-level intelligence."
            subtitle="Paste contract source, upload a file, or explore curated vulnerability demos. Our analysis pipeline combines static heuristics with AI-enhanced pattern recognition."
          />
        </div>
      </section>

      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="editorial-grid gap-12">
            <div className="col-span-12 lg:col-span-7">
              <div className="flex items-center justify-between border-b border-border pb-4">
                <div className="flex items-center gap-2">
                  <FileCode size={18} className="text-stone" />
                  <span className="text-xs uppercase tracking-[0.15em] text-stone">
                    Source Editor
                  </span>
                </div>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="border border-border bg-cream px-3 py-1.5 text-xs uppercase tracking-wider"
                  aria-label="Language"
                >
                  <option value="move">Move</option>
                  <option value="solidity">Solidity</option>
                  <option value="rust">Rust</option>
                </select>
              </div>
              <textarea
                value={code}
                onChange={(e) => setCode(e.target.value)}
                rows={18}
                className="mt-4 w-full resize-y border border-border bg-ink p-6 font-mono text-sm leading-relaxed text-cream/90 focus:outline-none focus:ring-1 focus:ring-accent"
                spellCheck={false}
                aria-label="Contract source code"
              />
              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={runAnalysis}
                  disabled={loading || !code.trim()}
                  className="flex items-center gap-2 bg-ink px-6 py-3 text-xs uppercase tracking-[0.15em] text-cream transition hover:bg-charcoal disabled:opacity-50"
                >
                  {loading ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : null}
                  Analyze Code
                </button>
                <label className="flex cursor-pointer items-center gap-2 border border-border px-6 py-3 text-xs uppercase tracking-[0.15em] transition hover:bg-cream-dark">
                  <Upload size={14} />
                  Upload File
                  <input
                    type="file"
                    accept=".move,.sol,.rs,.txt"
                    className="hidden"
                    onChange={handleFileUpload}
                  />
                </label>
              </div>
            </div>

            <div className="col-span-12 lg:col-span-5">
              <p className="text-[10px] uppercase tracking-[0.2em] text-stone">
                Demo Contracts
              </p>
              <div className="mt-4 space-y-3">
                {(contractList.length ? contractList : demos).slice(0, 6).map((c) => (
                  <motion.button
                    key={c.name}
                    type="button"
                    whileHover={{ x: 4 }}
                    onClick={() => {
                      setCode(`// Demo: ${c.name}\n// ${c.description}\n// Address: ${c.address}`);
                    }}
                    className="w-full border border-border p-4 text-left transition hover:border-ink"
                  >
                    <p className="font-serif text-lg text-ink">{c.name}</p>
                    <p className="mt-1 text-xs text-stone line-clamp-2">
                      {c.description}
                    </p>
                  </motion.button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {(result || error) && (
        <section className="border-t border-border bg-charcoal py-16 text-cream lg:py-24">
          <div className="mx-auto max-w-7xl px-6 lg:px-10">
            {error ? (
              <div className="flex items-center gap-3 text-danger">
                <AlertTriangle size={20} />
                <p>{error}</p>
              </div>
            ) : (
              <>
                <h2 className="font-serif text-3xl tracking-tight">
                  Analysis Report
                </h2>
                {result?.summary && (
                  <p className="mt-4 max-w-3xl text-cream/70">
                    {String(result.summary)}
                  </p>
                )}
                <div className="mt-8 grid gap-4 sm:grid-cols-4">
                  {["critical_count", "high_count", "medium_count", "low_count"].map(
                    (key) =>
                      result?.[key] !== undefined && (
                        <div key={key} className="border border-cream/15 p-4">
                          <p className="text-[10px] uppercase tracking-[0.15em] text-cream/50">
                            {key.replace("_count", "")}
                          </p>
                          <p className="mt-1 font-serif text-3xl">
                            {String(result[key])}
                          </p>
                        </div>
                      )
                  )}
                </div>
                {Array.isArray(vulns) && vulns.length > 0 && (
                  <div className="mt-10 space-y-4">
                    {vulns.map((v, i) => (
                      <div
                        key={i}
                        className="border border-cream/15 p-6"
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className={cn(
                              "text-[10px] uppercase tracking-[0.15em]",
                              severityColor(String(v.severity || ""))
                            )}
                          >
                            {String(v.severity || "info")}
                          </span>
                          <h3 className="font-serif text-xl">
                            {String(v.title || v.type || "Finding")}
                          </h3>
                        </div>
                        <p className="mt-2 text-sm text-cream/70">
                          {String(v.description || "")}
                        </p>
                        {v.recommendation ? (
                          <p className="mt-2 text-xs text-accent">
                            → {String(v.recommendation)}
                          </p>
                        ) : null}
                      </div>
                    ))}
                  </div>
                )}
                {!vulns.length && (
                  <pre className="mt-8 overflow-auto rounded border border-cream/15 p-6 font-mono text-xs text-cream/80">
                    {JSON.stringify(result, null, 2)}
                  </pre>
                )}
              </>
            )}
          </div>
        </section>
      )}
    </PageShell>
  );
}
