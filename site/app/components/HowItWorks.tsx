import Reveal from "./Reveal";
import FanOut from "./FanOut";

const STEPS = [
  {
    n: "01",
    title: "Map the territory",
    body: "Before anything else, Soteria builds a route + data-ownership map of your app. Every check depends on it — you can't spot a broken ownership check without knowing who owns what.",
  },
  {
    n: "02",
    title: "Fan out the agents",
    body: "One sub-agent per check, each fanning out further — per route, per query, per file. A subtle SQL injection in one handler gets its own agent looking only at it. Depth is configurable: a fast pass or a deep, per-query sweep.",
  },
  {
    n: "03",
    title: "Red-team the gaps",
    body: "An adversarial agent goes looking for what the category checks missed — the way a real attacker chains small things into a big one.",
  },
  {
    n: "04",
    title: "Synthesize & remediate",
    body: "Findings are deduped and ranked by confidence. Validated, autofixable issues become a local fix PR — a branch and a patch. Everything else is flagged with evidence. Nothing is ever pushed.",
  },
];

export default function HowItWorks() {
  return (
    <section id="how" className="relative py-28">
      <div className="mx-auto max-w-6xl px-6">
        <Reveal>
          <p className="eyebrow mb-5 text-verdigris">how /audit works</p>
          <h2 className="display-xl max-w-3xl text-4xl text-parchment sm:text-5xl">
            Not one prompt over your repo.
            <br />
            <span className="italic text-verdigris-bright">
              A hundred specialists, each on one thing.
            </span>
          </h2>
        </Reveal>

        <div className="mt-16 grid gap-14 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
          <Reveal>
            <FanOut />
          </Reveal>

          <ol className="relative space-y-9 border-l border-bronze/15 pl-8">
            {STEPS.map((s, i) => (
              <Reveal key={s.n} delay={i * 0.07}>
                <li className="relative">
                  <span className="absolute -left-[42px] flex h-7 w-7 items-center justify-center rounded-full border border-bronze/40 bg-obsidian-2 font-mono text-[0.65rem] text-bronze">
                    {s.n}
                  </span>
                  <h3 className="font-display text-xl text-parchment">
                    {s.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-parchment-dim">
                    {s.body}
                  </p>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
