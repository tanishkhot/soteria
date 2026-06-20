import Reveal from "./Reveal";

const RULES = [
  {
    numeral: "I",
    title: "It will not lie to you",
    body: "No fabricated findings, ever. Every flag carries a calibrated confidence and points at a file:line with an explanation. “Confirmed” is reserved for what's been proven. A clean slice returns nothing — not filler. When Soteria speaks, it's right, or it's honest that it isn't sure.",
  },
  {
    numeral: "II",
    title: "It will not leave your machine",
    body: "The audit runs locally. Remediation writes a local branch and patch you review. Soteria never pushes to a remote, never phones home, and never certifies legal compliance. Your code, and its weaknesses, stay yours.",
  },
];

export default function Oath() {
  return (
    <section id="oath" className="relative py-28">
      <div className="mx-auto max-w-5xl px-6">
        <Reveal>
          <div className="text-center">
            <p className="eyebrow mb-5">the oath</p>
            <h2 className="display-xl text-4xl text-parchment sm:text-5xl">
              Two rules,{" "}
              <span className="italic text-bronze-bright">sworn</span>.
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-parchment-dim">
              A security tool you can't trust is worse than none. These two are
              enforced in the schema, the agents, and the synthesis — not just
              promised here.
            </p>
          </div>
        </Reveal>

        <div className="mt-16 grid gap-6 md:grid-cols-2">
          {RULES.map((r, i) => (
            <Reveal key={r.numeral} delay={i * 0.1}>
              <div className="plate h-full p-9">
                <span className="font-display text-5xl text-bronze/40">
                  {r.numeral}
                </span>
                <h3 className="mt-4 font-display text-2xl text-parchment">
                  {r.title}
                </h3>
                <p className="mt-4 text-sm leading-relaxed text-parchment-dim">
                  {r.body}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
