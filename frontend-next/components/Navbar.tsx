"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Telescope, Sparkles } from "lucide-react";
import { NAV_LINKS } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const isLanding = pathname === "/";

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link href="/" className="group flex items-center gap-3">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--obs-border)] bg-[var(--obs-surface)] gold-glow transition group-hover:border-[var(--obs-gold)]/40">
            <Telescope className="h-5 w-5 text-[var(--obs-gold)]" />
            <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-[var(--obs-cyan)] animate-pulse" />
          </div>
          <div>
            <div className="font-[family-name:var(--font-cinzel)] text-sm font-semibold tracking-[0.18em] text-white">
              CHAINSENTINEL
            </div>
            <div className="text-[10px] uppercase tracking-[0.28em] text-[var(--obs-muted)]">
              Observatory
            </div>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 rounded-full border border-[var(--obs-border)] bg-[var(--obs-surface)]/80 p-1 backdrop-blur-xl md:flex">
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-full px-4 py-2 text-sm transition",
                  active
                    ? "bg-gradient-to-r from-[var(--obs-gold)]/20 to-[var(--obs-cyan)]/10 text-white"
                    : "text-[var(--obs-muted)] hover:text-white"
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 rounded-full border border-[var(--obs-border)] px-4 py-2 text-sm text-[var(--obs-muted)] transition hover:border-[var(--obs-cyan)]/30 hover:text-white"
          >
            <Sparkles className="h-4 w-4 text-[var(--obs-cyan)]" />
            Live Feed
          </Link>
          <Link
            href="/scanner"
            className="inline-flex items-center rounded-full bg-gradient-to-r from-[var(--obs-gold)] to-[#b8941f] px-5 py-2.5 text-sm font-semibold text-[#0a0f1a] transition hover:brightness-110"
          >
            Start Scanning
          </Link>
        </div>

        <button
          type="button"
          className="rounded-lg border border-[var(--obs-border)] p-2 text-white md:hidden"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="mx-4 rounded-2xl border border-[var(--obs-border)] bg-[var(--obs-surface-raised)] p-4 backdrop-blur-xl md:hidden"
          >
            <div className="flex flex-col gap-2">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="rounded-xl px-4 py-3 text-sm text-[var(--obs-muted)] hover:bg-white/5 hover:text-white"
                >
                  {link.label}
                </Link>
              ))}
              {!isLanding && (
                <Link
                  href="/"
                  onClick={() => setOpen(false)}
                  className="rounded-xl px-4 py-3 text-sm text-[var(--obs-muted)] hover:bg-white/5 hover:text-white"
                >
                  Home
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
