import Reveal from "./Reveal";
import CopyCommand from "./CopyCommand";
import { GITHUB_URL } from "../data/content";

export default function CTA() {
  return (
    <section className="relative py-32">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(70% 90% at 50% 100%, rgba(200,164,92,0.14), transparent 70%)",
        }}
      />
      <div className="mx-auto max-w-3xl px-6 text-center">
        <Reveal>
          <p className="eyebrow mb-6">take up the aegis</p>
          <h2 className="display-xl text-4xl text-parchment sm:text-6xl">
            Find it before
            <br />
            <span className="italic text-bronze-bright">they do</span>.
          </h2>
          <p className="mx-auto mt-6 max-w-lg text-parchment-dim">
            Open source. Runs on your machine. One command between you and the
            holes you can't see.
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <CopyCommand />
            <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="btn-bronze">
              Star on GitHub
              <span aria-hidden>★</span>
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
