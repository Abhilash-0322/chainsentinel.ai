"use client";

import { ReactNode } from "react";
import { Navbar } from "./Navbar";
import { Starfield, ScanlineOverlay } from "./Starfield";

interface PageShellProps {
  children: ReactNode;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}

export function PageShell({
  children,
  eyebrow,
  title,
  subtitle,
  actions,
}: PageShellProps) {
  return (
    <div className="relative min-h-screen">
      <Starfield />
      <ScanlineOverlay />
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 pb-16 pt-28 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            {eyebrow && (
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.24em] text-[var(--obs-cyan)]">
                {eyebrow}
              </p>
            )}
            <h1 className="font-[family-name:var(--font-cinzel)] text-3xl font-semibold tracking-tight text-white sm:text-4xl lg:text-5xl">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-[var(--obs-muted)] sm:text-lg">
                {subtitle}
              </p>
            )}
          </div>
          {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
        </div>
        {children}
      </main>
    </div>
  );
}
