import type { Metadata } from "next";
import Nav from "../components/Nav";
import Footer from "../components/Footer";
import CopyCommand from "../components/CopyCommand";
import { CHECKS, GITHUB_URL } from "../data/content";

export const metadata: Metadata = {
  title: "Docs — Soteria",
  description: "Install Soteria, run an audit, and read what each check looks for.",
};

const NAV = [
  { id: "install", label: "Install" },
  { id: "usage", label: "Run an audit" },
  { id: "commands", label: "Commands" },
  { id: "checks", label: "Checks reference" },
  { id: "depth", label: "Configuring depth" },
  { id: "oath", label: "The oath" },
];

export default function Docs() {
  return (
    <div className="grain">
      <Nav />
      <div className="mx-auto max-w-6xl px-6 pt-32 pb-24">
        <div className="grid gap-12 lg:grid-cols-[200px_1fr]">
          {/* sidebar */}
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <p className="eyebrow mb-5">documentation</p>
            <nav className="space-y-1 border-l border-bronze/15">
              {NAV.map((n) => (
                <a
                  key={n.id}
                  href={`#${n.id}`}
                  className="block border-l border-transparent -ml-px py-1.5 pl-4 font-mono text-[0.8rem] text-parchment-dim transition-colors hover:border-bronze hover:text-bronze"
                >
                  {n.label}
                </a>
              ))}
            </nav>
            <div className="mt-8 hidden lg:block">
              <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="btn-ghost text-xs !px-3 !py-2">
                View source →
              </a>
            </div>
          </aside>

          {/* content */}
          <article className="max-w-2xl">
            <h1 className="display-xl text-4xl text-parchment sm:text-5xl">
              Documentation
            </h1>
            <p className="mt-4 text-parchment-dim">
              Soteria is a locally-installed audit agent. Install it, run{" "}
              <code className="rounded bg-obsidian-3 px-1.5 py-0.5 font-mono text-sm text-bronze">
                /audit
              </code>
              , answer a couple of questions, and review the findings and fixes
              on your machine.
            </p>

            <Banner>
              These docs are a living shell — the canonical reference is the
              knowledge base in the repo (<code>security/*.md</code>,{" "}
              <code>legalities/*.md</code>). We&apos;ll generate the full pages
              from those next.
            </Banner>

            <Section id="install" title="Install">
              <p>Soteria runs where your code is. Install it once:</p>
              <div className="my-5">
                <CopyCommand command="npx soteria audit" />
              </div>
              <p className="text-muted">
                It reads your repo locally and writes nothing to any remote.
                Node 18+ recommended.
              </p>
            </Section>

            <Section id="usage" title="Run an audit">
              <p>
                From the root of your project, run the audit. Soteria maps your
                routes and data ownership, then fans out a sub-agent per check —
                and deeper, per route, per query, per file.
              </p>
              <CodeBlock>{`$ npx soteria audit

  ? Which jurisdiction(s) apply?  › India (DPDP), United States
  ? Audit depth?                  › deep  (per-route, per-query)

  mapping routes + data ownership … done
  fanning out · 6 checks · depth=deep
  …`}</CodeBlock>
              <p className="text-muted">
                Findings land with a calibrated confidence and a{" "}
                <code>file:line</code>. Validated, autofixable issues are staged
                as a local branch + patch you review with{" "}
                <code>git diff</code>. Nothing is pushed.
              </p>
            </Section>

            <Section id="commands" title="Commands">
              <ul className="space-y-3">
                <Cmd name="/audit" desc="Full audit — security + legal — with fixes as local PRs." />
                <Cmd name="/security" desc="Security only: access control, injection, secrets, auth, config." />
                <Cmd name="/legal" desc="Jurisdiction-aware privacy audit; drafts policy fixes." />
                <Cmd name="/secrets" desc="Fast scan for leaked keys in code, bundles, and config." />
              </ul>
            </Section>

            <Section id="checks" title="Checks reference">
              <p>Six categories, each grounded in a knowledge base the agents read first:</p>
              <div className="mt-6 space-y-px overflow-hidden rounded-[3px] border border-bronze/15 bg-bronze/15">
                {CHECKS.map((c) => (
                  <div key={c.category} className="bg-obsidian-2 p-5">
                    <div className="flex items-baseline justify-between gap-4">
                      <h3 className="font-display text-lg text-parchment">
                        <span className="mr-3 text-bronze">{c.glyph}</span>
                        {c.category}
                      </h3>
                      <span className="font-mono text-[0.62rem] text-faint">
                        {c.fanout}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-muted">{c.blurb}</p>
                  </div>
                ))}
              </div>
            </Section>

            <Section id="depth" title="Configuring depth">
              <p>
                Nested fan-out is thorough but costs tokens.{" "}
                <code>DEPTH</code> caps how far it goes:
              </p>
              <ul className="mt-4 space-y-2">
                <li>
                  <code className="text-bronze">shallow</code> — one agent per
                  check. A fast pass.
                </li>
                <li>
                  <code className="text-bronze">default</code> — balanced.
                </li>
                <li>
                  <code className="text-bronze">deep</code> — fans down to
                  per-route and per-query. The default.
                </li>
              </ul>
            </Section>

            <Section id="oath" title="The oath">
              <p>Two rules, enforced in the schema and the agents — not just promised:</p>
              <ol className="mt-4 space-y-3">
                <li>
                  <strong className="text-parchment">It will not lie.</strong>{" "}
                  No fabricated findings. Calibrated confidence + evidence on
                  every flag. A clean slice returns nothing.
                </li>
                <li>
                  <strong className="text-parchment">
                    It will not leave your machine.
                  </strong>{" "}
                  Local-only. Never pushes, never phones home, never certifies
                  legal compliance.
                </li>
              </ol>
            </Section>
          </article>
        </div>
      </div>
      <Footer />
    </div>
  );
}

function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-28 border-t border-parchment/8 pt-10 mt-12 first:border-0 first:mt-10">
      <h2 className="font-display text-2xl text-parchment">{title}</h2>
      <div className="mt-4 space-y-4 leading-relaxed text-parchment-dim [&_code]:rounded [&_code]:bg-obsidian-3 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.85em] [&_code]:text-bronze">
        {children}
      </div>
    </section>
  );
}

function Banner({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-8 rounded-[3px] border border-verdigris/25 bg-verdigris/5 p-4 text-sm text-parchment-dim">
      <span className="mr-2 font-mono text-xs text-verdigris">NOTE</span>
      {children}
    </div>
  );
}

function CodeBlock({ children }: { children: string }) {
  return (
    <pre className="my-5 overflow-x-auto rounded-[3px] border border-parchment/8 bg-obsidian-3/60 p-5 font-mono text-[0.78rem] leading-relaxed text-parchment-dim">
      {children}
    </pre>
  );
}

function Cmd({ name, desc }: { name: string; desc: string }) {
  return (
    <li className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-4">
      <code className="shrink-0 font-mono text-sm text-bronze">{name}</code>
      <span className="text-sm text-muted">{desc}</span>
    </li>
  );
}
