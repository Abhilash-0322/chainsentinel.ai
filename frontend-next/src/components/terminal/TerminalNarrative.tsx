"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";

interface TerminalLine {
  text: string;
  type?: "cmd" | "out" | "warn" | "ok" | "dim";
  delay?: number;
}

const NARRATIVE: TerminalLine[] = [
  { text: "chainsentinel init --mode=production", type: "cmd", delay: 0 },
  { text: "▸ booting threat intelligence kernel...", type: "dim", delay: 400 },
  { text: "▸ aptos testnet link established", type: "ok", delay: 800 },
  { text: "▸ ai inference stack: GROQ [ENABLED]", type: "ok", delay: 1100 },
  { text: "", type: "dim", delay: 1400 },
  { text: "PHASE 01 — THREAT SURFACE", type: "warn", delay: 1600 },
  { text: "  scanning contract bytecode · mempool · policy graph", type: "out", delay: 1900 },
  { text: "  15 demo vulns mapped across 3 attack vectors", type: "out", delay: 2200 },
  { text: "", type: "dim", delay: 2500 },
  { text: "PHASE 02 — SIGNAL EXTRACTION", type: "warn", delay: 2700 },
  { text: "  6 specialized agents online · pattern + AI fusion", type: "out", delay: 3000 },
  { text: "  severity scoring · anomaly detection · compliance rules", type: "out", delay: 3300 },
  { text: "", type: "dim", delay: 3600 },
  { text: "PHASE 03 — RESPONSE ORCHESTRATION", type: "warn", delay: 3800 },
  { text: "  automated workflows · trading bot · alert pipeline", type: "out", delay: 4100 },
  { text: "  threat surface → signal → response [COMPLETE]", type: "ok", delay: 4400 },
];

export function TerminalNarrative() {
  const [visible, setVisible] = useState(0);

  useEffect(() => {
    const timers = NARRATIVE.map((line, i) =>
      setTimeout(() => setVisible(i + 1), line.delay ?? i * 300)
    );
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <div className="terminal-narrative">
      <div className="terminal-window-bar">
        <span className="win-dot red" />
        <span className="win-dot amber" />
        <span className="win-dot green" />
        <span className="win-title">sentinel@ops:~$ threat_pipeline.sh</span>
      </div>
      <div className="terminal-body">
        {NARRATIVE.slice(0, visible).map((line, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -4 }}
            animate={{ opacity: 1, x: 0 }}
            className={`term-line term-${line.type || "out"}`}
          >
            {line.type === "cmd" && <span className="term-prompt">$ </span>}
            {line.text || "\u00A0"}
          </motion.div>
        ))}
        {visible < NARRATIVE.length && <span className="cursor-blink">█</span>}
      </div>
    </div>
  );
}
