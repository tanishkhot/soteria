"use client";

import Link from "next/link";
import { GITHUB_URL } from "../data/content";

export default function Nav() {
  return (
    <header className="fixed inset-x-0 top-0 z-40">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2.5 group">
            <Sigil />
            <span className="font-display text-lg tracking-tight text-parchment">
              Soteria
            </span>
          </Link>
        </div>

        <nav className="hidden items-center gap-8 font-mono text-[0.8rem] text-parchment-dim md:flex">
          <a href="#exposed" className="transition-colors hover:text-bronze">
            the exposed
          </a>
          <a href="#how" className="transition-colors hover:text-bronze">
            how it works
          </a>
          <a href="#oath" className="transition-colors hover:text-bronze">
            the oath
          </a>
          <Link href="/docs" className="transition-colors hover:text-bronze">
            docs
          </Link>
        </nav>

        <a
          href={GITHUB_URL}
          target="_blank"
          rel="noreferrer"
          className="btn-ghost !py-2 !px-3 text-xs"
        >
          <GitHubMark />
          <span className="hidden sm:inline">GitHub</span>
        </a>
      </div>
      <div className="rule-glint opacity-60" />
    </header>
  );
}

function Sigil() {
  return (
    <svg width="22" height="24" viewBox="0 0 22 24" className="text-bronze">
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
  );
}

function GitHubMark() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor" aria-hidden>
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0016 8c0-4.42-3.58-8-8-8z" />
    </svg>
  );
}
