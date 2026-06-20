import Reveal from "./Reveal";
import { CHECKS } from "../data/content";

export default function Guards() {
  return (
    <section className="relative py-28">
      <div className="engrave-grid pointer-events-none absolute inset-0 -z-10 opacity-60" />
      <div className="mx-auto max-w-6xl px-6">
        <Reveal>
          <p className="eyebrow mb-5">what it guards</p>
          <h2 className="display-xl max-w-3xl text-4xl text-parchment sm:text-5xl">
            Six fronts. One shield.
          </h2>
          <p className="mt-5 max-w-2xl text-parchment-dim">
            Each category is grounded in a knowledge base the agents read before
            they look — and each fans out as deep as the risk demands.
          </p>
        </Reveal>

        <div className="mt-14 grid gap-px overflow-hidden rounded-[3px] border border-bronze/15 bg-bronze/15 sm:grid-cols-2 lg:grid-cols-3">
          {CHECKS.map((c, i) => (
            <Reveal key={c.category} delay={(i % 3) * 0.06}>
              <div className="group h-full bg-obsidian-2 p-7 transition-colors hover:bg-obsidian-3">
                <div className="flex items-start justify-between">
                  <span className="font-display text-3xl text-bronze transition-colors group-hover:text-bronze-bright">
                    {c.glyph}
                  </span>
                  <span className="font-mono text-[0.62rem] tracking-wide text-faint">
                    {c.fanout}
                  </span>
                </div>
                <h3 className="mt-6 font-display text-xl text-parchment">
                  {c.category}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {c.blurb}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
