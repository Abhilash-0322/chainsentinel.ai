"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { PageShell } from "@/components/layout/PageShell";
import { ChapterSection } from "@/components/editorial/ChapterSection";
import { StatBlock, FeatureCard } from "@/components/editorial/StatBlock";
import { EditorialHeading } from "@/components/editorial/EditorialHeading";

const chapters = [
  { id: "prologue", label: "Prologue" },
  { id: "intelligence", label: "Intelligence" },
  { id: "platform", label: "Platform" },
  { id: "governance", label: "Governance" },
];

const features = [
  {
    title: "Contract Scanner",
    description:
      "Static and AI-powered analysis of Move, Solidity, and Rust contracts. Upload source or select from curated vulnerability demos.",
    href: "/scanner",
    tag: "Chapter I",
  },
  {
    title: "Live Dashboard",
    description:
      "Real-time transaction monitoring via WebSocket. Policy enforcement, risk scoring, and compliance toggles in one command view.",
    href: "/dashboard",
    tag: "Chapter II",
  },
  {
    title: "AI Agent Council",
    description:
      "Six specialized agents — security auditor, gas optimizer, compliance officer — orchestrated for multi-perspective analysis.",
    href: "/agents",
    tag: "Chapter III",
  },
  {
    title: "Workflow Automation",
    description:
      "Trigger On-Demand.io workflows for trading bots, alert pipelines, and cross-chain monitoring with a single activation.",
    href: "/workflows",
    tag: "Chapter IV",
  },
  {
    title: "Market Intelligence",
    description:
      "Live token prices, OHLC charts, and market structure data across 15+ assets — contextualized for institutional desks.",
    href: "/trading",
    tag: "Chapter V",
  },
];

export default function HomePage() {
  return (
    <PageShell>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border">
        <div className="mx-auto max-w-7xl px-6 pb-24 pt-20 lg:px-10 lg:pb-32 lg:pt-28">
          <div className="editorial-grid">
            <div className="col-span-12 lg:col-span-8">
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.1 }}
                className="text-[10px] uppercase tracking-[0.35em] text-stone"
              >
                Aptos Compliance · 2026 Edition
              </motion.p>
              <motion.h1
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                className="mt-6 font-serif text-5xl leading-[0.95] tracking-tight text-ink sm:text-6xl lg:text-8xl"
              >
                Security
                <br />
                <span className="italic text-stone">without</span>
                <br />
                compromise.
              </motion.h1>
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="mt-8 max-w-lg text-base leading-relaxed text-stone sm:text-lg"
              >
                ChainSentinel is the editorial-grade compliance platform for teams
                who treat on-chain risk as a first-class design constraint — not an
                afterthought.
              </motion.p>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.55 }}
                className="mt-10 flex flex-wrap gap-4"
              >
                <Link
                  href="/scanner"
                  className="bg-ink px-8 py-3.5 text-xs uppercase tracking-[0.15em] text-cream transition hover:bg-charcoal"
                >
                  Begin Analysis
                </Link>
                <Link
                  href="/dashboard"
                  className="border border-ink px-8 py-3.5 text-xs uppercase tracking-[0.15em] text-ink transition hover:bg-cream-dark"
                >
                  Open Dashboard
                </Link>
              </motion.div>
            </div>
            <div className="col-span-12 mt-12 grid grid-cols-2 gap-8 lg:col-span-4 lg:mt-0">
              <StatBlock label="Agents" value="6" detail="Specialized AI analysts" />
              <StatBlock label="Policies" value="12+" detail="Compliance rules" />
              <StatBlock label="Networks" value="Aptos" detail="Mainnet live" />
              <StatBlock label="Latency" value="<2s" detail="Scan turnaround" />
            </div>
          </div>
        </div>

        {/* Chapter nav */}
        <nav
          className="hidden border-t border-border lg:block"
          aria-label="Chapters"
        >
          <div className="mx-auto flex max-w-7xl divide-x divide-border px-6 lg:px-10">
            {chapters.map((ch) => (
              <a
                key={ch.id}
                href={`#${ch.id}`}
                className="flex-1 py-4 text-center text-[10px] uppercase tracking-[0.2em] text-stone transition hover:text-ink"
              >
                {ch.label}
              </a>
            ))}
          </div>
        </nav>
      </section>

      {/* Prologue */}
      <ChapterSection
        id="prologue"
        chapter="01 — Prologue"
        title="The compliance gap is a design problem."
        description="Most teams bolt security on after launch. ChainSentinel inverts that sequence — embedding policy checks, vulnerability scanning, and agent-driven analysis into every stage of your on-chain lifecycle."
        variant="light"
      >
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          className="space-y-6 border border-border bg-cream p-8 lg:p-10"
        >
          <blockquote className="font-serif text-2xl leading-snug text-ink lg:text-3xl">
            &ldquo;We don&apos;t just find vulnerabilities — we contextualize them
            against your compliance posture and market exposure.&rdquo;
          </blockquote>
          <p className="text-sm text-stone">
            — ChainSentinel Intelligence Layer
          </p>
        </motion.div>
      </ChapterSection>

      {/* Intelligence */}
      <ChapterSection
        id="intelligence"
        chapter="02 — Intelligence"
        title="Six perspectives. One verdict."
        description="Our agent council brings security auditing, gas optimization, DeFi risk assessment, and regulatory compliance into a unified analysis pipeline."
        variant="dark"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          {["Security Auditor", "Gas Optimizer", "Compliance Officer", "DeFi Analyst"].map(
            (agent, i) => (
              <motion.div
                key={agent}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="border border-cream/15 p-6"
              >
                <span className="text-[10px] uppercase tracking-[0.2em] text-accent">
                  Agent {String(i + 1).padStart(2, "0")}
                </span>
                <p className="mt-2 font-serif text-xl text-cream">{agent}</p>
              </motion.div>
            )
          )}
        </div>
      </ChapterSection>

      {/* Platform */}
      <section id="platform" className="py-24 lg:py-32">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <EditorialHeading
            chapter="03 — Platform"
            title="Five chapters. One narrative."
            subtitle="Each module is a self-contained editorial feature — designed for depth, not dashboards-for-dashboards' sake."
          />
          <div className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f, i) => (
              <FeatureCard key={f.href} index={i} {...f} />
            ))}
          </div>
        </div>
      </section>

      {/* Governance */}
      <ChapterSection
        id="governance"
        chapter="04 — Governance"
        title="Policy as infrastructure."
        description="Toggle compliance policies in real time. Monitor transactions as they land. Subscribe to address-level alerts through persistent WebSocket channels."
        variant="accent"
      >
        <div className="grid gap-6">
          {[
            "Real-time WebSocket alerts for high-risk transactions",
            "Configurable policy engine with severity tiers",
            "Transaction analysis with AI-enhanced risk scoring",
            "Demo contracts with known vulnerability patterns",
          ].map((item, i) => (
            <motion.div
              key={item}
              initial={{ opacity: 0, x: -12 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="flex items-start gap-4 border-b border-border pb-4"
            >
              <span className="font-mono text-xs text-stone">
                {String(i + 1).padStart(2, "0")}
              </span>
              <p className="text-sm text-ink">{item}</p>
            </motion.div>
          ))}
        </div>
      </ChapterSection>

      {/* CTA */}
      <section className="border-t border-border bg-charcoal py-24 text-cream lg:py-32">
        <div className="mx-auto max-w-7xl px-6 text-center lg:px-10">
          <EditorialHeading
            chapter="Epilogue"
            title="Start with a scan."
            subtitle="Upload a contract, connect your dashboard, or deploy an agent workflow — the platform meets you where your risk surface begins."
            align="center"
            dark
          />
          <div className="mt-12 flex flex-wrap justify-center gap-4">
            <Link
              href="/scanner"
              className="bg-accent px-8 py-3.5 text-xs uppercase tracking-[0.15em] text-ink transition hover:bg-accent-muted"
            >
              Scan a Contract
            </Link>
            <Link
              href="/agents"
              className="border border-cream/30 px-8 py-3.5 text-xs uppercase tracking-[0.15em] text-cream transition hover:border-cream"
            >
              Meet the Agents
            </Link>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
