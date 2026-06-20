# Soteria Website — "AEGIS" Design Spec

**Date:** 2026-06-21
**Status:** Approved, building
**Location:** `soteria/site/` (monorepo subfolder; Vercel Root Directory = `site`)

## What we're building

The marketing + docs site for Soteria — an open-source, locally-installed AI
security & legal audit agent for vibe-coded apps. Install, run `npx soteria
audit`, it fans out sub-agents across your repo, finds security holes (IDOR, SQL
injection, exposed secrets, weak crypto, broken auth) and legal gaps (DPDP / US
privacy), and opens **local** fix PRs. Two sacred rules: **honesty** (no
fabricated findings, calibrated confidence + evidence) and **local-only** (never
pushes your code anywhere).

Target user: vibe-coders / non-technical founders shipping fast and unknowingly
insecure (see `REDDIT.md` for the real breach stories that anchor the copy).

## Positioning

**Fear → relief.** Lead with the visceral reality (real apps one query from
disaster), pivot to "you need one command." Calm, premium, credible execution —
not a fear-mongering ad.

## Aesthetic direction: AEGIS

Soteria = Greek goddess of safe deliverance. The aegis = the protective shield.

**Conceptual key — one material, two states:** bronze oxidizes to verdigris.
- **Bronze / gold** (`#C8A45C`) — protection, headlines, the shield.
- **Verdigris green** (`#5FB8A0` / phosphor `#7FE7D0`) — the live/safe machine
  readout (terminal, confidence bars, "passed" states).
- **Oxblood / iron-red** (`#A63D40` / hot `#E5484D`) — danger, used sparingly,
  like blood/rust on metal. Confirmed criticals only.
- **Obsidian** (`#0C0D10`) — canvas.
- **Parchment** (`#EDE8DD`) — text; muted `#8A8578`.

**Signature object — the Aegis disc:** an engraved, segmented circular shield
rendered like an astrolabe / constellation chart. Concentric bronze linework
rings; each ring = a check category. As the audit runs, segments illuminate
verdigris when they pass and flare oxblood where a finding is caught — assembling
a broken disc into a complete aegis. Maps 1:1 onto the fan-out architecture; it
*is* the fear→relief arc made physical.

**Typography (deliberately not generic):**
- Display: **Fraunces** (antique, high-contrast, characterful)
- Body: **Hanken Grotesk** (warm, quiet, readable)
- Mono: **Spline Sans Mono** (the machine voice — terminal, `file:line`, confidence)

**Texture:** fine engraved guilloché linework, faint starfield, subtle stone
grain, warm vignette. Atmosphere over flat fills. Restrained, high-impact motion.

## Page structure (the arc)

1. **Hero** — obsidian, cracked/incomplete aegis, innocent-looking code.
   *"Deliver your app to safety."* + black-hat hook. CTA: `npx soteria audit`, GitHub.
2. **The exposed** (oxblood) — the 4 real breaches as engraved votive tablets.
3. **The invocation** (pivot) — *"You don't need a decade in the dark. You need
   one command."* Shield begins forming.
4. **How /audit works** — fan-out as the disc's rings assembling: Map → sub-agent
   per route/query/file → adversarial sweep → synthesize → local fix PRs.
5. **The oracle** (terminal demo) — verdigris mono readout: findings w/ confidence + `file:line`.
6. **What it guards** — check categories as engraved bronze sigils (from registry).
7. **The oath** (honesty contract) — two rules: never fabricates · never leaves
   your machine. Trust close.
8. **Take up the aegis** (CTA) — big command, GitHub, "open source, runs locally."
9. **Footer** — Soteria-goddess line, docs, license.

Plus a **`/docs` shell** (install · usage · checks reference · the oath) in the
same world — layout/nav real, content stubbed from the KB files for now.

## Tech

- Next.js (App Router) + TypeScript
- Tailwind CSS (design tokens for the bronze/verdigris/oxblood system)
- Framer Motion (scroll reveals, the Aegis disc, typed terminal)
- `next/font` (Fraunces, Hanken Grotesk, Spline Sans Mono)
- No CMS / DB / backend. Static. Deploy: Vercel, Root Directory = `site`.

## Build order

Hero + Aegis disc first (the centerpiece), then sections top-to-bottom, then the
`/docs` shell, then verify rendering on the dev server.
