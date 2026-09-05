import Link from "next/link";
import { Navbar } from "@/components/ui/Navbar";
import { GlassCard } from "@/components/ui/GlassCard";
import { Badge } from "@/components/ui/Badge";
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  LayoutDashboard,
  Radar,
  ScanLine,
  Shield,
  Sparkles,
  TrendingUp,
  Workflow,
  Zap,
} from "lucide-react";

const metrics = [
  { label: "Contracts Scanned", value: "12,481+", sub: "across Move, Solidity & Rust" },
  { label: "Threats Intercepted", value: "247", sub: "in the last 30 days" },
  { label: "Avg. Signal Latency", value: "1.8s", sub: "real-time WebSocket feed" },
];

const features = [
  {
    icon: ScanLine,
    title: "Deep Contract Scanner",
    description:
      "Paste code, upload files, or try demo contracts. Static analysis plus AI enrichment surfaces exploit paths before deployment.",
    href: "/scanner",
    glow: "cyan" as const,
  },
  {
    icon: LayoutDashboard,
    title: "Live Command Center",
    description:
      "Monitor Aptos transactions in real time. Policy violations, risk scores, and compliance alerts stream over WebSocket.",
    href: "/dashboard",
    glow: "violet" as const,
  },
  {
    icon: Bot,
    title: "AI Security Agents",
    description:
      "Six specialist agents — Threat Hunter, Move Sensei, DeFi Guardian — turn raw findings into actionable remediation.",
    href: "/agents",
    glow: "teal" as const,
  },
  {
    icon: Workflow,
    title: "Automated Workflows",
    description:
      "Activate and execute On-Demand.io workflows. Solana trading bots, token analysis pipelines, and more.",
    href: "/workflows",
    glow: "violet" as const,
  },
  {
    icon: TrendingUp,
    title: "Market Intelligence",
    description:
      "Live token prices, OHLC charts, and market data from CoinGecko — integrated into your security workflow.",
    href: "/trading",
    glow: "cyan" as const,
  },
  {
    icon: Radar,
    title: "Multi-Chain Ready",
    description:
      "Aptos-native with Ethereum and Solana support. One calm workspace for the work that usually takes five tabs.",
    href: "/dashboard",
    glow: "teal" as const,
  },
];

const steps = [
  { num: "01", title: "Scan", text: "Analyze smart contract code with static + AI analysis" },
  { num: "02", title: "Monitor", text: "Watch live transactions and compliance policies" },
  { num: "03", title: "Resolve", text: "Chat with agents and automate remediation workflows" },
];

export default function LandingPage() {
  return (
    <div className="page-wrapper">
      <Navbar />

      {/* Hero */}
      <section className="relative pt-32 pb-20 px-4">
        <div className="max-w-6xl mx-auto text-center">
          <Badge variant="info" className="mb-6">
            <Sparkles size={12} className="mr-1.5 inline" />
            Aurora Security Intelligence
          </Badge>

          <h1 className="font-display text-5xl md:text-7xl font-bold tracking-tight leading-[1.1] mb-6">
            See threats before
            <br />
            <span className="gradient-text">the chain does</span>
          </h1>

          <p className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            ChainSentinel is the premium security command center for Web3 teams.
            Scan contracts, monitor transactions, consult AI agents, and automate
            workflows — all in one frosted-glass workspace.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
            <Link
              href="/scanner"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl text-base font-semibold bg-gradient-to-r from-violet-600 via-purple-600 to-cyan-600 text-white shadow-xl shadow-violet-500/30 hover:shadow-violet-500/50 hover:brightness-110 transition-all"
            >
              Start Scanning <ArrowRight size={18} />
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl text-base font-medium glass text-white border border-white/15 hover:border-violet-400/40 transition-all"
            >
              <LayoutDashboard size={18} /> Open Dashboard
            </Link>
          </div>

          {/* Hero preview card */}
          <div className="relative max-w-4xl mx-auto">
            <div className="absolute -inset-4 bg-gradient-to-r from-violet-600/20 via-cyan-500/20 to-teal-500/20 rounded-3xl blur-2xl" />
            <GlassCard variant="strong" className="p-6 md:p-8 text-left relative">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center">
                    <Shield size={20} className="text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">Sentinel Command Center</p>
                    <p className="text-xs text-slate-500">Live · Aptos Testnet</p>
                  </div>
                </div>
                <Badge variant="success">Connected</Badge>
              </div>

              <div className="grid grid-cols-3 gap-4 mb-6">
                {[
                  { label: "Security Score", value: "92", color: "text-emerald-400" },
                  { label: "Active Alerts", value: "3", color: "text-amber-400" },
                  { label: "Tx / min", value: "47", color: "text-cyan-400" },
                ].map((s) => (
                  <div key={s.label} className="glass rounded-xl p-4 text-center">
                    <p className={`text-2xl font-bold font-display ${s.color}`}>{s.value}</p>
                    <p className="text-xs text-slate-500 mt-1">{s.label}</p>
                  </div>
                ))}
              </div>

              <div className="space-y-2">
                {[
                  { severity: "critical", text: "Unauthorized signer access in vault.move", time: "now" },
                  { severity: "success", text: "Scan completed — 0 findings in token.move", time: "2m" },
                  { severity: "info", text: "Move Sensei recommends gas optimization", time: "5m" },
                ].map((event, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 rounded-xl glass text-sm">
                    <div
                      className={`w-2 h-2 rounded-full ${
                        event.severity === "critical"
                          ? "bg-red-400"
                          : event.severity === "success"
                          ? "bg-emerald-400"
                          : "bg-cyan-400"
                      }`}
                    />
                    <span className="flex-1 text-slate-300">{event.text}</span>
                    <span className="text-xs text-slate-500">{event.time}</span>
                  </div>
                ))}
              </div>
            </GlassCard>
          </div>
        </div>
      </section>

      {/* Metrics */}
      <section className="px-4 py-16">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
          {metrics.map((m) => (
            <GlassCard key={m.label} variant="float" className="p-6 text-center">
              <p className="text-3xl font-bold font-display gradient-text mb-1">{m.value}</p>
              <p className="text-sm font-medium text-white mb-1">{m.label}</p>
              <p className="text-xs text-slate-500">{m.sub}</p>
            </GlassCard>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="px-4 py-20">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <Badge className="mb-4">Platform</Badge>
            <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">
              Everything your security team needs
            </h2>
            <p className="text-slate-400 max-w-xl mx-auto">
              From detection to resolution — one workspace, zero context switching.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <Link key={f.title} href={f.href}>
                  <GlassCard variant="float" glow={f.glow} className="p-6 h-full group cursor-pointer">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-500/20 to-cyan-500/20 flex items-center justify-center mb-4 group-hover:from-violet-500/30 group-hover:to-cyan-500/30 transition-colors">
                      <Icon size={22} className="text-violet-300" />
                    </div>
                    <h3 className="font-display text-lg font-semibold mb-2">{f.title}</h3>
                    <p className="text-sm text-slate-400 leading-relaxed mb-4">{f.description}</p>
                    <span className="inline-flex items-center gap-1 text-sm text-violet-400 group-hover:text-cyan-400 transition-colors">
                      Explore <ArrowRight size={14} />
                    </span>
                  </GlassCard>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="px-4 py-20">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <Badge className="mb-4">Workflow</Badge>
            <h2 className="font-display text-3xl md:text-4xl font-bold">
              Scan. Monitor. Resolve.
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {steps.map((step) => (
              <GlassCard key={step.num} className="p-8 text-center relative">
                <span className="text-5xl font-display font-bold text-white/5 absolute top-4 right-6">
                  {step.num}
                </span>
                <p className="text-sm font-mono text-violet-400 mb-3">{step.num}</p>
                <h3 className="font-display text-xl font-semibold mb-2">{step.title}</h3>
                <p className="text-sm text-slate-400">{step.text}</p>
              </GlassCard>
            ))}
          </div>
        </div>
      </section>

      {/* Trust */}
      <section className="px-4 py-12">
        <div className="max-w-3xl mx-auto">
          <GlassCard className="p-8">
            <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-slate-400">
              {[
                "AI-assisted findings",
                "Aptos-native analysis",
                "No wallet required",
                "Real-time WebSocket",
                "Multi-language support",
              ].map((item) => (
                <span key={item} className="flex items-center gap-2">
                  <CheckCircle2 size={15} className="text-emerald-400" />
                  {item}
                </span>
              ))}
            </div>
          </GlassCard>
        </div>
      </section>

      {/* CTA */}
      <section className="px-4 py-20">
        <div className="max-w-4xl mx-auto text-center">
          <GlassCard variant="strong" glow="cyan" className="p-12 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-violet-600/10 via-transparent to-cyan-600/10" />
            <div className="relative">
              <Zap size={32} className="mx-auto mb-4 text-violet-400" />
              <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">
                Ready to secure your contracts?
              </h2>
              <p className="text-slate-400 mb-8 max-w-lg mx-auto">
                Start with a free scan — no wallet, no signup. Paste your Move, Solidity,
                or Rust code and get results in seconds.
              </p>
              <Link
                href="/scanner"
                className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl text-base font-semibold bg-gradient-to-r from-violet-600 to-cyan-600 text-white shadow-xl shadow-violet-500/30 hover:brightness-110 transition-all"
              >
                Launch Contract Scanner <ArrowRight size={18} />
              </Link>
            </div>
          </GlassCard>
        </div>
      </section>

      <footer className="px-4 py-8 border-t border-white/5">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-slate-500">
          <p>© 2026 ChainSentinel.ai — Aurora Security Intelligence</p>
          <div className="flex gap-6">
            <Link href="/scanner" className="hover:text-white transition-colors">Scanner</Link>
            <Link href="/dashboard" className="hover:text-white transition-colors">Dashboard</Link>
            <Link href="/agents" className="hover:text-white transition-colors">Agents</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
