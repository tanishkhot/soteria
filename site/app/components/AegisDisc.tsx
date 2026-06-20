"use client";

import { motion, useReducedMotion } from "motion/react";

/* ───────────────────────────────────────────────────────────
   The Aegis — Soteria's shield, rendered as an astrolabe.
   Six check categories ring the disc. Most pass (verdigris);
   two catch a finding (oxblood). The reticle turns; a sweep
   passes. A broken-looking instrument resolving into a whole
   shield — the fear→relief arc, made physical.
   ─────────────────────────────────────────────────────────── */

const C = 200; // center
const TAU = Math.PI * 2;

type Seg = { label: string; status: "pass" | "finding" };
const SEGMENTS: Seg[] = [
  { label: "ACCESS", status: "pass" },
  { label: "INJECTION", status: "finding" },
  { label: "SECRETS", status: "finding" },
  { label: "CRYPTO", status: "pass" },
  { label: "AUTH", status: "pass" },
  { label: "LEGAL", status: "pass" },
];

// round to 3dp so server and client emit byte-identical SVG (no hydration drift)
const r3 = (n: number) => Math.round(n * 1000) / 1000;

function polar(r: number, angleDeg: number) {
  const a = ((angleDeg - 90) * Math.PI) / 180;
  return { x: r3(C + r * Math.cos(a)), y: r3(C + r * Math.sin(a)) };
}

/** annular arc segment path between two radii and two angles */
function arc(rIn: number, rOut: number, a0: number, a1: number) {
  const p1 = polar(rOut, a0);
  const p2 = polar(rOut, a1);
  const p3 = polar(rIn, a1);
  const p4 = polar(rIn, a0);
  const large = a1 - a0 > 180 ? 1 : 0;
  return [
    `M ${p1.x} ${p1.y}`,
    `A ${rOut} ${rOut} 0 ${large} 1 ${p2.x} ${p2.y}`,
    `L ${p3.x} ${p3.y}`,
    `A ${rIn} ${rIn} 0 ${large} 0 ${p4.x} ${p4.y}`,
    "Z",
  ].join(" ");
}

export default function AegisDisc({ className = "" }: { className?: string }) {
  const reduce = useReducedMotion();
  const ticks = Array.from({ length: 120 });
  const spokes = Array.from({ length: 12 });
  const segGap = 3; // degrees between category arcs
  const segSize = 360 / SEGMENTS.length;

  return (
    <div className={`relative ${className}`}>
      {/* ambient glow behind the disc */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 blur-3xl"
        style={{
          background:
            "radial-gradient(circle at 50% 50%, rgba(200,164,92,0.18), rgba(95,184,160,0.06) 45%, transparent 70%)",
        }}
      />

      <svg
        viewBox="0 0 400 400"
        className="h-full w-full overflow-visible"
        role="img"
        aria-label="The Aegis: a security audit shield with six check categories, two findings caught"
      >
        <defs>
          <radialGradient id="omph" cx="50%" cy="42%" r="65%">
            <stop offset="0%" stopColor="#1c1e26" />
            <stop offset="70%" stopColor="#121318" />
            <stop offset="100%" stopColor="#0a0b0e" />
          </radialGradient>
          <linearGradient id="bronzeStroke" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#e6c987" />
            <stop offset="100%" stopColor="#8a743f" />
          </linearGradient>
          <filter id="soft" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="2.2" />
          </filter>
        </defs>

        {/* engraved bezel ticks */}
        <g opacity="0.55">
          {ticks.map((_, i) => {
            const ang = (i / ticks.length) * 360;
            const major = i % 10 === 0;
            const a = polar(190, ang);
            const b = polar(major ? 178 : 184, ang);
            return (
              <line
                key={i}
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke="#c8a45c"
                strokeWidth={major ? 1.1 : 0.5}
                opacity={major ? 0.8 : 0.4}
              />
            );
          })}
        </g>

        {/* outer rings */}
        <circle cx={C} cy={C} r={192} fill="none" stroke="#3a3424" strokeWidth="1" />
        <circle cx={C} cy={C} r={172} fill="none" stroke="url(#bronzeStroke)" strokeWidth="1" opacity="0.5" />

        {/* category segments */}
        <g>
          {SEGMENTS.map((seg, i) => {
            const a0 = i * segSize + segGap / 2;
            const a1 = (i + 1) * segSize - segGap / 2;
            const mid = (a0 + a1) / 2;
            const isFinding = seg.status === "finding";
            const col = isFinding ? "#e5484d" : "#5fb8a0";
            const labelPt = polar(155, mid);
            return (
              <g key={seg.label}>
                <motion.path
                  d={arc(140, 168, a0, a1)}
                  fill={col}
                  stroke={col}
                  strokeWidth="0.5"
                  initial={{ opacity: 0.08 }}
                  animate={
                    reduce
                      ? { opacity: isFinding ? 0.28 : 0.18 }
                      : {
                          opacity: isFinding
                            ? [0.12, 0.4, 0.12]
                            : [0.1, 0.22, 0.1],
                        }
                  }
                  transition={{
                    duration: isFinding ? 2.2 : 4,
                    repeat: Infinity,
                    delay: i * 0.25,
                    ease: "easeInOut",
                  }}
                  style={{ fillOpacity: 0.5 }}
                />
                <text
                  x={labelPt.x}
                  y={labelPt.y}
                  fill={col}
                  fontSize="7.5"
                  fontFamily="var(--font-mono)"
                  letterSpacing="1"
                  textAnchor="middle"
                  dominantBaseline="middle"
                  opacity="0.92"
                  transform={`rotate(${mid > 180 ? mid + 90 : mid - 90} ${labelPt.x} ${labelPt.y})`}
                >
                  {seg.label}
                </text>
              </g>
            );
          })}
        </g>

        {/* rotating reticle — two counter-turning rings with spokes */}
        <motion.g
          style={{ originX: "200px", originY: "200px" }}
          animate={reduce ? {} : { rotate: 360 }}
          transition={{ duration: 90, repeat: Infinity, ease: "linear" }}
        >
          <circle cx={C} cy={C} r={120} fill="none" stroke="#c8a45c" strokeWidth="0.6" opacity="0.4" strokeDasharray="2 6" />
          {spokes.map((_, i) => {
            const ang = (i / spokes.length) * 360;
            const a = polar(120, ang);
            const b = polar(104, ang);
            return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#8a743f" strokeWidth="0.6" opacity="0.5" />;
          })}
        </motion.g>
        <motion.g
          style={{ originX: "200px", originY: "200px" }}
          animate={reduce ? {} : { rotate: -360 }}
          transition={{ duration: 120, repeat: Infinity, ease: "linear" }}
        >
          <circle cx={C} cy={C} r={104} fill="none" stroke="#5fb8a0" strokeWidth="0.6" opacity="0.3" strokeDasharray="1 9" />
        </motion.g>

        {/* radar sweep */}
        {!reduce && (
          <motion.g
            style={{ originX: "200px", originY: "200px" }}
            animate={{ rotate: 360 }}
            transition={{ duration: 7, repeat: Infinity, ease: "linear" }}
          >
            <defs>
              <linearGradient id="sweep" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#7fe7d0" stopOpacity="0" />
                <stop offset="100%" stopColor="#7fe7d0" stopOpacity="0.5" />
              </linearGradient>
            </defs>
            <path d={`M ${C} ${C} L ${polar(168, -8).x} ${polar(168, -8).y} A 168 168 0 0 1 ${polar(168, 8).x} ${polar(168, 8).y} Z`} fill="url(#sweep)" opacity="0.4" />
            <line x1={C} y1={C} x2={polar(168, 0).x} y2={polar(168, 0).y} stroke="#7fe7d0" strokeWidth="1" opacity="0.7" />
          </motion.g>
        )}

        {/* omphalos — the central boss / sigil */}
        <circle cx={C} cy={C} r={92} fill="url(#omph)" stroke="url(#bronzeStroke)" strokeWidth="1.2" />
        <circle cx={C} cy={C} r={84} fill="none" stroke="#c8a45c" strokeWidth="0.4" opacity="0.3" />

        {/* the sigil: an aegis glyph — shield outline cradling a sigma */}
        <g>
          <motion.path
            d="M200 152 L236 168 L236 206 Q236 238 200 256 Q164 238 164 206 L164 168 Z"
            fill="none"
            stroke="url(#bronzeStroke)"
            strokeWidth="1.6"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 1.6, ease: "easeInOut", delay: 0.3 }}
          />
          <motion.path
            d="M214 180 L188 180 L202 200 L188 222 L216 222"
            fill="none"
            stroke="#e6c987"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.2, ease: "easeInOut", delay: 1.1 }}
          />
        </g>

        {/* finding pings on the two oxblood segments */}
        {!reduce &&
          SEGMENTS.map((seg, i) =>
            seg.status === "finding" ? (
              <motion.circle
                key={`ping-${i}`}
                cx={polar(154, i * segSize + segSize / 2).x}
                cy={polar(154, i * segSize + segSize / 2).y}
                r={3}
                fill="#e5484d"
                filter="url(#soft)"
                animate={{ opacity: [0.3, 1, 0.3], scale: [1, 1.8, 1] }}
                transition={{ duration: 1.8, repeat: Infinity, delay: i * 0.4 }}
              />
            ) : null,
          )}
      </svg>
    </div>
  );
}
