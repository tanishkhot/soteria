"use client";

import { motion } from "motion/react";
import AegisDisc from "./AegisDisc";
import CopyCommand from "./CopyCommand";
import { GITHUB_URL } from "../data/content";

export default function Hero() {
  return (
    <section className="relative overflow-hidden pt-36 pb-24 sm:pt-44">
      <div className="engrave-grid pointer-events-none absolute inset-0 -z-10" />

      <div className="mx-auto grid max-w-6xl items-center gap-16 px-6 lg:grid-cols-[1.1fr_0.9fr]">
        {/* Left: the pitch */}
        <div>
          <motion.p
            className="eyebrow mb-6"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            Σ · the open-source audit agent
          </motion.p>

          <motion.h1
            className="display-xl text-5xl text-parchment sm:text-6xl lg:text-7xl"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.08 }}
          >
            Deliver your app
            <br />
            to{" "}
            <span className="font-display italic text-bronze-bright">
              safety
            </span>
            .
          </motion.h1>

          <motion.p
            className="mt-7 max-w-xl text-lg leading-relaxed text-parchment-dim"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.18 }}
          >
            A former black-hat found four startups one query away from disaster
            — open databases, free $5k subscriptions, leaked face photos.{" "}
            <span className="text-parchment">
              Soteria finds it first, on your machine, before anyone else looks.
            </span>
          </motion.p>

          <motion.div
            className="mt-9 flex flex-wrap items-center gap-4"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.28 }}
          >
            <CopyCommand />
            <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="btn-ghost">
              Read the source
              <span aria-hidden>→</span>
            </a>
          </motion.div>

          <motion.div
            className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-[0.72rem] tracking-wide text-muted"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.5 }}
          >
            <span className="flex items-center gap-2">
              <Dot c="#5fb8a0" /> runs locally
            </span>
            <span className="flex items-center gap-2">
              <Dot c="#5fb8a0" /> never pushes your code
            </span>
            <span className="flex items-center gap-2">
              <Dot c="#c8a45c" /> never fabricates findings
            </span>
          </motion.div>
        </div>

        {/* Right: the Aegis */}
        <motion.div
          className="relative mx-auto w-full max-w-md"
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.1, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
        >
          <AegisDisc className="aspect-square" />
        </motion.div>
      </div>
    </section>
  );
}

function Dot({ c }: { c: string }) {
  return (
    <span
      className="inline-block h-1.5 w-1.5 rounded-full"
      style={{ background: c, boxShadow: `0 0 8px ${c}` }}
    />
  );
}
