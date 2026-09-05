"use client";

import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import {
  ArrowRight,
  Bot,
  Eye,
  LineChart,
  Radar,
  Shield,
  Sparkles,
  Workflow,
  Zap,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Starfield, ScanlineOverlay } from "@/components/Starfield";

const features = [
  {
    icon: Radar,
    title: "Deep Contract Scanning",
    copy: "Static analysis across Move, Solidity, and Rust — with severity scoring tuned for production deployments.",
    href: "/scanner",
  },
  {
    icon: Eye,
    title: "Live Threat Observatory",
    copy: "WebSocket-fed transaction alerts, compliance violations, and risk telemetry in a single command view.",
    href: "/dashboard",
  },
  {
    icon: Bot,
    title: "Specialist AI Agents",
    copy: "Threat Hunter, Compliance Auditor, Gas Wizard, and more — each trained for a distinct security lens.",
    href: "/agents",
  },
  {
    icon: Workflow,
    title: "Automated Workflows",
    copy: "Orchestrate multi-step security and trading pipelines without leaving the observatory.",
    href: "/workflows",
  },
  {
    icon: LineChart,
    title: "Markets Terminal",
    copy: "Real-time token prices, charts, and watchlists — context for on-chain risk decisions.",
    href: "/trading",
  },
  {
    icon: Shield,
    title: "Policy Engine",
    copy: "Define compliance guardrails and enforce them against every transaction in your perimeter.",
    href: "/dashboard",
  },
];

const proof = [
  { stat: "6", label: "AI security agents" },
  { stat: "3", label: "Smart contract languages" },
  { stat: "24/7", label: "Live monitoring" },
  { stat: "<2s", label: "Analysis latency" },
];

const narrative = [
  {
    act: "Act I — The Dark Sky",
    title: "Billions move on-chain. Most teams still fly blind.",
    body: "Exploits don’t announce themselves. They hide in bytecode, slip through audits, and strike when your monitors are asleep. ChainSentinel was built for teams who refuse to treat security as an afterthought.",
  },
  {
    act: "Act II — First Light",
    title: "Illuminate every contract before it reaches mainnet.",
    body: "Upload source, paste code, or analyze live addresses. Our scanner surfaces critical paths, gas traps, and compliance gaps with cinematic clarity — not a wall of noise.",
  },
  {
    act: "Act III — Perpetual Watch",
    title: "Keep the observatory open after launch.",
    body: "Stream transactions, toggle policies, chat with agents, and trigger workflows from one cohesive command center. Security isn’t a launch checklist — it’s continuous observation.",
  },
];

export default function LandingPage() {
  const { scrollYProgress } = useScroll();
  const heroY = useTransform(scrollYProgress, [0, 0.3], [0, 120]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.25], [1, 0.2]);

  return (
    <div className="relative min-h-screen overflow-hidden">
      <Starfield />
      <ScanlineOverlay />
      <Navbar />

      <section className="relative mx-auto flex min-h-screen max-w-7xl flex-col justify-center px-4 pb-20 pt-32 sm:px-6 lg:px-8">
        <motion.div style={{ y: heroY, opacity: heroOpacity }}>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-[var(--obs-border)] bg-[var(--obs-surface)] px-4 py-2 text-xs uppercase tracking-[0.22em] text-[var(--obs-cyan)]"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Cinematic Observatory · Variant I
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="max-w-5xl font-[family-name:var(--font-cinzel)] text-4xl font-semibold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl"
          >
            <span className="gold-gradient-text">See threats</span>
            <br />
            before they become headlines.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="mt-8 max-w-2xl text-lg leading-relaxed text-[var(--obs-muted)] sm:text-xl"
          >
            ChainSentinel is your Web3 security observatory — a scroll-driven narrative
            of scanning, monitoring, and autonomous response, wrapped in a command center
            worthy of the stakes.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="mt-10 flex flex-wrap gap-4"
          >
            <Link
              href="/scanner"
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[var(--obs-gold)] to-[#b8941f] px-7 py-3.5 text-sm font-semibold text-[#0a0f1a] transition hover:brightness-110"
            >
              Enter the Observatory
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-full border border-[var(--obs-border)] bg-[var(--obs-surface)] px-7 py-3.5 text-sm text-white transition hover:border-[var(--obs-cyan)]/40"
            >
              <Zap className="h-4 w-4 text-[var(--obs-cyan)]" />
              Open Live Dashboard
            </Link>
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.5 }}
          className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          {proof.map((item) => (
            <div
              key={item.label}
              className="glass-panel rounded-2xl border border-[var(--obs-border)] p-5"
            >
              <div className="font-[family-name:var(--font-cinzel)] text-3xl text-[var(--obs-gold)]">
                {item.stat}
              </div>
              <div className="mt-1 text-sm text-[var(--obs-muted)]">{item.label}</div>
            </div>
          ))}
        </motion.div>
      </section>

      <section className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <div className="mb-16 text-center">
          <p className="text-xs uppercase tracking-[0.24em] text-[var(--obs-gold)]">
            The Narrative Arc
          </p>
          <h2 className="mt-4 font-[family-name:var(--font-cinzel)] text-3xl text-white sm:text-4xl">
            From darkness to perpetual vigilance
          </h2>
        </div>
        <div className="space-y-8">
          {narrative.map((chapter, i) => (
            <motion.article
              key={chapter.act}
              initial={{ opacity: 0, x: i % 2 === 0 ? -30 : 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.7 }}
              className="glass-panel grid gap-6 rounded-3xl border border-[var(--obs-border)] p-8 lg:grid-cols-[220px_1fr]"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--obs-cyan)]">
                {chapter.act}
              </p>
              <div>
                <h3 className="font-[family-name:var(--font-cinzel)] text-2xl text-white">
                  {chapter.title}
                </h3>
                <p className="mt-4 text-base leading-relaxed text-[var(--obs-muted)]">
                  {chapter.body}
                </p>
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      <section className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <div className="mb-12 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-[var(--obs-cyan)]">
              Instrument Array
            </p>
            <h2 className="mt-3 font-[family-name:var(--font-cinzel)] text-3xl text-white sm:text-4xl">
              Every lens you need
            </h2>
          </div>
          <p className="max-w-md text-sm text-[var(--obs-muted)]">
            Six integrated workspaces — each designed with hierarchy, motion, and
            production-grade empty states.
          </p>
        </div>
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
            >
              <Link
                href={feature.href}
                className="group block h-full rounded-2xl border border-[var(--obs-border)] bg-[var(--obs-surface)] p-6 transition hover:border-[var(--obs-cyan)]/30 hover:bg-[var(--obs-surface-raised)]"
              >
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--obs-border)] bg-white/5 text-[var(--obs-gold)] transition group-hover:text-[var(--obs-cyan)]">
                  <feature.icon className="h-5 w-5" />
                </div>
                <h3 className="font-[family-name:var(--font-cinzel)] text-xl text-white">
                  {feature.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[var(--obs-muted)]">
                  {feature.copy}
                </p>
                <span className="mt-6 inline-flex items-center gap-2 text-sm text-[var(--obs-cyan)]">
                  Explore <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                </span>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <div className="glass-panel overflow-hidden rounded-3xl border border-[var(--obs-gold)]/20 p-10 text-center sm:p-16">
          <div
            className="pointer-events-none absolute inset-0 opacity-40"
            style={{
              background:
                "radial-gradient(circle at center, rgba(212,175,55,0.12), transparent 60%)",
            }}
          />
          <p className="text-xs uppercase tracking-[0.28em] text-[var(--obs-gold)]">
            Social Proof
          </p>
          <h2 className="relative mt-4 font-[family-name:var(--font-cinzel)] text-3xl text-white sm:text-4xl">
            Trusted by builders who ship on Aptos, Ethereum, and Solana
          </h2>
          <p className="relative mx-auto mt-5 max-w-2xl text-[var(--obs-muted)]">
            From demo contract forensics to live mainnet monitoring — ChainSentinel
            connects static analysis, policy enforcement, and AI reasoning in one
            cinematic experience.
          </p>
          <div className="relative mt-10 flex flex-wrap justify-center gap-3">
            {["Move Sensei", "Threat Hunter", "Compliance Engine", "On-Demand Workflows"].map(
              (tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-[var(--obs-border)] bg-white/5 px-4 py-2 text-xs uppercase tracking-[0.14em] text-[var(--obs-muted)]"
                >
                  {tag}
                </span>
              )
            )}
          </div>
          <Link
            href="/scanner"
            className="relative mt-10 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[var(--obs-cyan)] to-[#0891b2] px-8 py-4 text-sm font-semibold text-[#041018] transition hover:brightness-110"
          >
            Begin Your First Scan
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <footer className="border-t border-[var(--obs-border)] px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row">
          <p className="text-sm text-[var(--obs-muted)]">
            © 2026 ChainSentinel Observatory · Web3 security, narrated.
          </p>
          <div className="flex gap-6 text-sm text-[var(--obs-muted)]">
            <Link href="/dashboard" className="hover:text-white">
              Dashboard
            </Link>
            <Link href="/agents" className="hover:text-white">
              Agents
            </Link>
            <Link href="/workflows" className="hover:text-white">
              Workflows
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
