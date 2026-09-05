"use client";

import { ReactNode } from "react";
import { TerminalNav } from "./TerminalNav";

interface TerminalShellProps {
  children: ReactNode;
  title?: string;
  subtitle?: string;
}

export function TerminalShell({ children, title, subtitle }: TerminalShellProps) {
  return (
    <div className="terminal-root">
      <div className="scanlines" aria-hidden />
      <div className="crt-glow" aria-hidden />
      <TerminalNav />
      <main className="terminal-main">
        {(title || subtitle) && (
          <header className="terminal-header">
            {title && <h1 className="terminal-title">{title}</h1>}
            {subtitle && <p className="terminal-subtitle">{subtitle}</p>}
          </header>
        )}
        {children}
      </main>
      <footer className="terminal-footer">
        <span>CHAINSENTINEL.AI // BLOCKCHAIN THREAT INTELLIGENCE</span>
        <span className="footer-blink">_</span>
      </footer>
    </div>
  );
}
