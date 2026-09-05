import Link from "next/link";
import { NAV_LINKS } from "@/lib/constants";

export function Footer() {
  return (
    <footer className="border-t border-border bg-charcoal text-cream">
      <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="font-serif text-3xl tracking-tight">ChainSentinel</p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-cream/70">
              Institutional-grade blockchain compliance and security intelligence.
              Built for teams who demand precision over noise.
            </p>
          </div>
          <div className="md:col-span-3">
            <p className="text-[10px] uppercase tracking-[0.2em] text-cream/50">
              Platform
            </p>
            <ul className="mt-4 space-y-2">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-cream/80 transition hover:text-cream"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="md:col-span-4">
            <p className="text-[10px] uppercase tracking-[0.2em] text-cream/50">
              Network
            </p>
            <p className="mt-4 font-mono text-sm text-cream/80">
              Aptos Mainnet · Real-time monitoring
            </p>
            <p className="mt-2 text-xs text-cream/50">
              API: chainsentinel-ai.onrender.com
            </p>
          </div>
        </div>
        <div className="mt-16 flex flex-col gap-2 border-t border-cream/10 pt-8 text-xs text-cream/40 sm:flex-row sm:justify-between">
          <span>© {new Date().getFullYear()} ChainSentinel.ai</span>
          <span>Editorial Swiss Fintech · Variant 2</span>
        </div>
      </div>
    </footer>
  );
}
