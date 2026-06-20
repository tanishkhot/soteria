import Reveal from "./Reveal";

/* The pivot: oxblood fear gives way to bronze resolve.
   The visual hinge where danger becomes safety. */
export default function Invocation() {
  return (
    <section className="relative py-28">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(60% 60% at 50% 50%, rgba(200,164,92,0.10), transparent 70%)",
        }}
      />
      <div className="mx-auto max-w-3xl px-6 text-center">
        <Reveal>
          <p className="eyebrow mb-6">the invocation</p>
          <p className="font-display text-3xl leading-tight text-parchment sm:text-4xl">
            You don’t need a decade in the dark.
            <br />
            <span className="italic text-bronze-bright">
              You need one command.
            </span>
          </p>
          <p className="mx-auto mt-7 max-w-xl text-parchment-dim">
            Soteria carries the senior security engineer’s instincts and the
            privacy analyst’s checklist — and runs them across your repo while
            you keep building.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
