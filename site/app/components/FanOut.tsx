"use client";

import { motion, useReducedMotion } from "motion/react";

/* The orchestrator spawning sub-agents: /audit → checks → per-site agents.
   A constellation of bronze nodes wired in verdigris. */
export default function FanOut() {
  const reduce = useReducedMotion();

  const root = { x: 40, y: 150 };
  const checks = [
    { x: 200, y: 40, label: "access" },
    { x: 200, y: 105, label: "injection" },
    { x: 200, y: 170, label: "secrets" },
    { x: 200, y: 235, label: "auth" },
  ];
  // leaf agents fanning from each check
  const leaves = checks.flatMap((c, ci) =>
    [0, 1, 2].map((li) => ({
      x: 360,
      y: c.y - 22 + li * 22,
      from: c,
      ci,
      li,
    })),
  );

  const draw = (i: number) => ({
    initial: reduce ? { pathLength: 1, opacity: 0.5 } : { pathLength: 0, opacity: 0 },
    whileInView: { pathLength: 1, opacity: 0.5 },
    viewport: { once: true },
    transition: { duration: 0.9, delay: 0.2 + i * 0.05 },
  });

  return (
    <div className="plate p-6">
      <svg viewBox="0 0 400 300" className="w-full">
        {/* root → checks */}
        {checks.map((c, i) => (
          <motion.path
            key={`rc-${i}`}
            d={`M ${root.x + 10} ${root.y} C 110 ${root.y}, 120 ${c.y}, ${c.x - 10} ${c.y}`}
            fill="none"
            stroke="#5fb8a0"
            strokeWidth="1"
            {...draw(i)}
          />
        ))}
        {/* checks → leaves */}
        {leaves.map((l, i) => (
          <motion.path
            key={`cl-${i}`}
            d={`M ${l.from.x + 10} ${l.from.y} C 290 ${l.from.y}, 300 ${l.y}, ${l.x - 6} ${l.y}`}
            fill="none"
            stroke="#c8a45c"
            strokeWidth="0.7"
            initial={reduce ? { pathLength: 1, opacity: 0.35 } : { pathLength: 0, opacity: 0 }}
            whileInView={{ pathLength: 1, opacity: 0.35 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.6 + i * 0.03 }}
          />
        ))}

        {/* leaf nodes */}
        {leaves.map((l, i) => (
          <motion.circle
            key={`ln-${i}`}
            cx={l.x}
            cy={l.y}
            r="2.4"
            fill="#c8a45c"
            initial={{ opacity: 0, scale: 0 }}
            whileInView={{ opacity: 0.9, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.3, delay: 0.9 + i * 0.03 }}
          />
        ))}

        {/* check nodes */}
        {checks.map((c, i) => (
          <g key={`cn-${i}`}>
            <motion.circle
              cx={c.x}
              cy={c.y}
              r="5"
              fill="#0c0d10"
              stroke="#5fb8a0"
              strokeWidth="1.4"
              initial={{ opacity: 0, scale: 0 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: 0.3 + i * 0.05 }}
            />
            <text
              x={c.x + 12}
              y={c.y + 3}
              fill="#8a8578"
              fontSize="9"
              fontFamily="var(--font-mono)"
            >
              {c.label}
            </text>
          </g>
        ))}

        {/* root node */}
        <circle cx={root.x} cy={root.y} r="8" fill="#0c0d10" stroke="#e6c987" strokeWidth="1.6" />
        <text
          x={root.x}
          y={root.y - 16}
          fill="#e6c987"
          fontSize="10"
          fontFamily="var(--font-mono)"
          textAnchor="middle"
        >
          /audit
        </text>

        {/* travelling pulse */}
        {!reduce && (
          <motion.circle
            r="2"
            fill="#7fe7d0"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0] }}
            transition={{ duration: 2, repeat: Infinity, repeatDelay: 1 }}
          >
            <animateMotion
              dur="2s"
              repeatCount="indefinite"
              path={`M ${root.x} ${root.y} C 110 ${root.y}, 120 105, 190 105`}
            />
          </motion.circle>
        )}
      </svg>

      <p className="mt-2 text-center font-mono text-[0.68rem] tracking-wide text-faint">
        one orchestrator · one agent per check · one agent per site
      </p>
    </div>
  );
}
