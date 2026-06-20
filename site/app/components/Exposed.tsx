import Reveal from "./Reveal";
import { BREACHES } from "../data/content";

export default function Exposed() {
  return (
    <section id="exposed" className="relative py-28">
      <div className="mx-auto max-w-6xl px-6">
        <Reveal>
          <p className="eyebrow mb-5" style={{ color: "var(--color-oxblood-bright)" }}>
            ✕ disclosed · anonymized · real
          </p>
          <h2 className="display-xl max-w-3xl text-4xl text-parchment sm:text-5xl">
            What the unguarded leave{" "}
            <span className="italic" style={{ color: "var(--color-oxblood-bright)" }}>
              exposed
            </span>
            .
          </h2>
          <p className="mt-5 max-w-2xl text-parchment-dim">
            Four production apps. Hundreds of thousands of real users. Every one
            of these was found by looking a single layer deeper than “it works.”
          </p>
        </Reveal>

        <div className="mt-14 grid gap-5 md:grid-cols-2">
          {BREACHES.map((b, i) => (
            <Reveal key={b.id} delay={i * 0.08}>
              <article className="plate group h-full p-7">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs tracking-[0.2em] text-muted">
                    DISCLOSURE // {b.id}
                  </span>
                  <span
                    className="chip"
                    style={{
                      color:
                        b.severity === "CRITICAL"
                          ? "var(--color-oxblood-bright)"
                          : "var(--color-bronze)",
                    }}
                  >
                    {b.severity}
                  </span>
                </div>

                <p className="mt-5 font-mono text-sm text-parchment-dim">
                  subject:{" "}
                  <span className="text-parchment">{b.subject}</span>
                </p>

                <h3 className="mt-3 font-display text-2xl leading-snug text-parchment">
                  {b.finding}
                </h3>

                <p className="mt-4 text-sm leading-relaxed text-muted">
                  {b.detail}
                </p>

                <div className="rule-glint mt-6 opacity-40" />
                <div className="mt-4 flex items-center justify-between font-mono text-[0.7rem] tracking-wide text-faint">
                  <span>caught by soteria</span>
                  <span>
                    confidence{" "}
                    <span style={{ color: "var(--color-bronze-bright)" }}>
                      {b.confidence}/10
                    </span>
                  </span>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
