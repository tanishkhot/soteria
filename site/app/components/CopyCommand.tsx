"use client";

import { useState } from "react";

export default function CopyCommand({
  command = "npx soteria audit",
  size = "md",
}: {
  command?: string;
  size?: "sm" | "md";
}) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(command);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard unavailable — no-op */
    }
  }

  const pad = size === "sm" ? "px-3 py-2 text-xs" : "px-4 py-3 text-sm";

  return (
    <button
      onClick={copy}
      className={`group inline-flex items-center gap-3 rounded-[2px] border border-bronze/30 bg-obsidian-2/80 font-mono ${pad} text-parchment transition-colors hover:border-bronze/60`}
      aria-label={`Copy command: ${command}`}
    >
      <span className="select-none text-verdigris">$</span>
      <span className="tracking-tight">{command}</span>
      <span
        className={`ml-1 text-xs tracking-widest uppercase transition-colors ${
          copied ? "text-verdigris-bright" : "text-muted group-hover:text-bronze"
        }`}
      >
        {copied ? "copied" : "copy"}
      </span>
    </button>
  );
}
