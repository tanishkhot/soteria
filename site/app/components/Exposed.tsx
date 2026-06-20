import Reveal from "./Reveal";
import { BREACHES } from "../data/content";

export default function Exposed() {
  return (
    <section id="exposed" className="relative py-28">
      <div className="mx-auto max-w-6xl px-6">
        <Reveal>
          <p className="eyebrow mb-5" style={{ color: "var(--color-oxblood-bright)" }}>
            ✕ real breaches · public &amp; privately disclosed
          </p>
          <h2 className="display-xl max-w-3xl text-4xl text-parchment sm:text-5xl">
            What the unguarded leave{" "}
            <span className="italic" style={{ color: "var(--color-oxblood-bright)" }}>
              exposed
            </span>
            .
          </h2>
          <p className="mt-5 max-w-2xl text-parchment-dim">
            Real production apps. Real users in the hundreds of thousands. Every
            one was a single overlooked detail away from disaster.
          </p>
        </Reveal>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {BREACHES.map((b, i) => (
            <Reveal key={b.id} delay={i * 0.08}>
              <article className="plate group h-full p-7">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs tracking-[0.2em] text-muted">
                    {b.kind === "public"
                      ? `KNOWN BREACH // ${b.year}`
                      : `DISCLOSURE // ${b.id}`}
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
                <p className="mt-4 font-mono text-[0.7rem] tracking-wide text-faint">
                  {b.kind === "public"
                    ? `public record · ${b.year}`
                    : "privately disclosed to the company"}
                </p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
