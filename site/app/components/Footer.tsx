import Link from "next/link";
import { GITHUB_URL } from "../data/content";

export default function Footer() {
  return (
    <footer className="relative border-t border-parchment/8 py-16">
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col justify-between gap-10 md:flex-row">
          <div className="max-w-sm">
            <div className="flex items-center gap-2.5">
              <svg width="20" height="22" viewBox="0 0 22 24" className="text-bronze">
                <path
                  d="M11 1 L20 5 L20 13 Q20 20 11 23 Q2 20 2 13 L2 5 Z"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.3"
                />
                <path
                  d="M14 7 L8 7 L11.5 12 L8 17 L14.5 17"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="font-display text-lg text-parchment">Soteria</span>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              In Greek myth, Soteria was the goddess (or <em>daimona</em>) of
              safety, deliverance, and preservation from harm. Now she reads your
              code.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-12 font-mono text-sm sm:grid-cols-3">
            <FooterCol title="product">
              <FooterLink href="#how">How it works</FooterLink>
              <FooterLink href="#oath">The oath</FooterLink>
              <FooterLink href="/docs">Docs</FooterLink>
            </FooterCol>
            <FooterCol title="checks">
              <FooterLink href="/docs#checks">Security</FooterLink>
              <FooterLink href="/docs#checks">Legal & privacy</FooterLink>
              <FooterLink href="/docs#install">Install</FooterLink>
            </FooterCol>
            <FooterCol title="project">
              <FooterLink href={GITHUB_URL} external>
                GitHub
              </FooterLink>
              <FooterLink href={`${GITHUB_URL}/blob/main/LICENSE`} external>
                License
              </FooterLink>
            </FooterCol>
          </div>
        </div>

        <div className="rule-glint mt-12 opacity-40" />
        <div className="mt-6 flex flex-col items-start justify-between gap-3 font-mono text-[0.72rem] text-faint sm:flex-row sm:items-center">
          <span>© {new Date().getFullYear()} Soteria · open source</span>
          <span>runs locally · never pushes · never certifies legal compliance</span>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-4 text-[0.65rem] tracking-[0.2em] uppercase text-bronze">
        {title}
      </p>
      <ul className="space-y-2.5">{children}</ul>
    </div>
  );
}

function FooterLink({
  href,
  children,
  external,
}: {
  href: string;
  children: React.ReactNode;
  external?: boolean;
}) {
  const cls = "text-parchment-dim transition-colors hover:text-bronze";
  if (external) {
    return (
      <li>
        <a href={href} target="_blank" rel="noreferrer" className={cls}>
          {children}
        </a>
      </li>
    );
  }
  return (
    <li>
      <Link href={href} className={cls}>
        {children}
      </Link>
    </li>
  );
}
