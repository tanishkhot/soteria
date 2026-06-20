"use client";

import { motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import Reveal from "./Reveal";

type Line = { t: string; c?: string; pad?: boolean };

const LINES: Line[] = [
  { t: "$ npx soteria audit", c: "#7fe7d0" },
  { t: "" },
  { t: "  Soteria · local security & legal audit", c: "#c8a45c" },
  { t: "  mapping routes + data ownership …  done (47 routes)", c: "#8a8578" },
  { t: "  fanning out · 6 checks · depth=deep", c: "#8a8578" },
  { t: "" },
  { t: "  ⊘ access-control      24 routes   ✓ clear", c: "#5fb8a0" },
  { t: "  ⌁ injection           18 queries  ✕ 1 finding", c: "#e5484d" },
  { t: "  ⚿ secrets             312 files   ✕ 1 finding", c: "#e5484d" },
  { t: "  ⟁ crypto & trust                   ✓ clear", c: "#5fb8a0" },
  { t: "  ⊞ auth & config                    ✓ clear", c: "#5fb8a0" },
  { t: "  § legal · DPDP                     ⚠ 1 gap", c: "#c8a45c" },
  { t: "" },
  { t: "  CRITICAL  SQL injection · conf 9/10", c: "#e5484d" },
  { t: "    app/api/orders/route.ts:14", c: "#b6afa0", pad: true },
  { t: "    user input flows unescaped into a raw query", c: "#8a8578", pad: true },
  { t: "    → fix prepared on branch soteria/fix-sqli-orders", c: "#5fb8a0", pad: true },
  { t: "" },
  { t: "  HIGH      Stripe key in client bundle · conf 10/10", c: "#e5484d" },
  { t: "    app/checkout/page.tsx:8  →  flagged, rotate now", c: "#b6afa0", pad: true },
  { t: "" },
  { t: "  2 fixes staged locally · 0 pushed · review with git diff", c: "#c8a45c" },
];

export default function Oracle() {
  return (
    <section className="relative py-28">
      <div className="mx-auto max-w-5xl px-6">
        <Reveal>
          <p className="eyebrow mb-5 text-verdigris">the oracle</p>
          <h2 className="display-xl max-w-2xl text-4xl text-parchment sm:text-5xl">
            It speaks in{" "}
            <span className="italic text-verdigris-bright">evidence</span>.
          </h2>
          <p className="mt-5 max-w-2xl text-parchment-dim">
            Every finding points at a <span className="font-mono text-parchment">file:line</span>,
            explains itself, and carries a calibrated confidence. No noise, no
            filler, no invented vulnerabilities.
          </p>
        </Reveal>

        <Reveal delay={0.1}>
          <Terminal />
        </Reveal>
      </div>
    </section>
  );
}

function Terminal() {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(reduce ? LINES.length : 0);
  const ref = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  useEffect(() => {
    if (reduce) return;
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !started.current) {
          started.current = true;
          let i = 0;
          const tick = () => {
            i += 1;
            setShown(i);
            if (i < LINES.length) {
              const blank = LINES[i]?.t === "";
              setTimeout(tick, blank ? 90 : 230);
            }
          };
          tick();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reduce]);

  return (
    <div ref={ref} className="plate mt-12 overflow-hidden">
      {/* title bar */}
      <div className="flex items-center gap-2 border-b border-parchment/8 bg-obsidian-3/60 px-4 py-3">
        <span className="h-2.5 w-2.5 rounded-full bg-oxblood/70" />
        <span className="h-2.5 w-2.5 rounded-full bg-bronze/60" />
        <span className="h-2.5 w-2.5 rounded-full bg-verdigris/60" />
        <span className="ml-3 font-mono text-[0.7rem] tracking-wide text-faint">
          soteria · audit · your-machine
        </span>
      </div>

      <div className="overflow-x-auto p-6">
        <pre className="min-h-[460px] font-mono text-[0.8rem] leading-relaxed sm:text-[0.85rem]">
          {LINES.slice(0, shown).map((l, i) => (
            <motion.div
              key={i}
              initial={reduce ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.15 }}
              style={{ color: l.c ?? "#ede8dd", whiteSpace: "pre" }}
            >
              {l.t || " "}
              {i === shown - 1 && shown < LINES.length && (
                <span className="caret" />
              )}
            </motion.div>
          ))}
        </pre>
      </div>
    </div>
  );
}
