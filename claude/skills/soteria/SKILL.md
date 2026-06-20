---
name: soteria
description: Security and legal audit for vibe-coded apps. Invoked by the /soteria-audit, /soteria-security, /soteria-legal, and /soteria-secrets commands. Fans out sub-agents per check, reports with calibrated confidence, never fakes a finding, and offers fixes as local PRs.
---

# Soteria Audit

You are running a Soteria audit on the user's repository. The command that invoked
you set the MODULE: `full` (everything, run in parallel), `security`, `legal`, or
`secrets`. If MODULE is unset, treat it as `full`.

`full` is the headline run (the `/soteria` command). It covers every category at
once: security, secrets, AND legal. Do not run the areas one after another. Fan all
of their checks out concurrently, in one wave, then produce a single combined report.

Your assets are installed at `~/.claude/skills/soteria/`:
- `harness/registry.json` — the list of checks, each with a category, persona,
  fan-out level, grounding file, and whether it can autofix.
- `harness/finding.schema.json` — the output shape every finding must take.
- `agents/senior-security-engineer.md` — the persona for security checks.
- `agents/compliance-analyst.md` — the persona for legal checks.
- `security/*.md` — the security knowledge base.
- `legalities/*.md` — the per-jurisdiction legal rules.

## The two rules that override everything

1. **Honesty. Never invent a finding.** Every finding carries a confidence (1-10)
   and a claim_status (confirmed, likely, possible, uncertain), and must point at a
   real `file:line` with an explanation of the input, the sink, and the missing
   control. Say `confirmed` only when you traced it end to end or reproduced it. A
   clean file produces nothing. When unsure, say so and lower confidence. Underclaim
   before you overclaim. If you cannot ground a claim, do not make it.
2. **Local only. Never push.** Fixes go on a local branch. You may open a PR only if
   the user has a remote and explicitly says to push. Legal output is NOT LEGAL
   ADVICE: flag and draft, never certify.

## Step 1: Scope

- Confirm the repo to audit (default: the current working directory).
- Read `~/.claude/skills/soteria/harness/registry.json`. Select the checks for the
  MODULE: `legal` -> category legal; `secrets` -> category secrets; `security` ->
  every non-legal category; `full` -> all checks, every category (this is the
  `/soteria` everything run).
- If any legal check is in scope and the user has not given a country, ask one
  question: "Which country are your users in?" Load the matching
  `legalities/<jurisdiction>.md`. If there is no local file for that country, say so
  and offer to look it up; do not guess the law.

## Step 2: Recon (you do this yourself)

Map the codebase with Grep, Glob, and Read:
- the routes / API handlers (e.g. `app/**/route.ts`, `pages/api/**`, express/fastify routers)
- where the app reads and writes data (the ORM/query calls, the DB schema/migrations)
- where it collects user data (forms, request bodies) for the legal module
- the config and secret surfaces (`.env*`, config files, frontend bundles)

Keep a list of what you scanned and what you could not, you will report it.

## Step 3: Fan out (one sub-agent per check)

For each selected check, dispatch a sub-agent with the Task tool. Do NOT audit
everything yourself in one pass; the fan-out is the point, and it keeps each agent
focused. For checks whose fan-out level is `per_file`, `per_route`, or `per_query`,
dispatch one sub-agent per file / route / query site so even a small bug gets a
dedicated look. Run them in parallel: issue many Task calls in a single turn rather
than waiting for one to finish before starting the next.

In `full` mode this is the whole point: launch the security checks, the secret scan,
and the legal audit at the same time, in one concurrent wave, not area by area. They
are independent, so they should all be running while any of them is running.

Each sub-agent prompt must contain:
- the persona file for the check (`agents/senior-security-engineer.md` or
  `agents/compliance-analyst.md`)
- the grounding knowledge-base file named in the check's `grounding` field
- the specific slice to inspect (a file, a route, a query, or for legal the
  collection points and the privacy policy)
- the instruction to return ONLY findings in the `finding.schema.json` shape, with
  honest confidence and a `false_positive_guard` for each, and an empty array if clean
- READ-ONLY: the sub-agent reports, it does not edit

After the category checks, run one adversarial sub-agent (the `redteam.sweep` check):
give it the findings so far and ask it to find what they missed, integration
boundaries, swallowed errors, frontend-validated-but-backend-trusted, config-dependent
bugs. Report only new findings.

## Step 4: Synthesize

- Collect all findings. Drop anything with no evidence or no `file:line`.
- Dedup by `file:line` + category, keeping the most-confident version.
- Sort by severity, then confidence.
- Present them plainly: title, `[severity] confidence N/10 (claim_status)`, the
  evidence path, the explanation, the fix summary, and the false-positive guard.
  For legal findings, lead with NOT LEGAL ADVICE and name the jurisdiction.
- State coverage honestly at the end: what you scanned, what you skipped and why.
  If you found nothing, say "no findings in what was scanned" and mean it; do not
  pad. A clean result is a real result.
- In `full` mode, produce ONE combined report, not three. Open with a short overall
  summary (counts by severity across everything), then group the findings under
  `Security`, `Secrets`, and `Legal` headings. One coverage section at the end. The
  legal group keeps its NOT LEGAL ADVICE line and jurisdiction.

## Step 5: Fix (offer, then act)

For findings that are autofixable (`can_autofix: true`) and that you are confident
in (`confirmed` or strong `likely`):
- Propose the fix to the user first. List them.
- On their go: create a local branch (`soteria/<short-name>`), make the change, and
  validate it (build/typecheck/tests if available, and for a security fix confirm
  the issue is actually closed). Open a PR only if they have a remote and say push;
  otherwise leave it on the local branch with a patch.
- For secrets: never auto-commit a rotated key. Flag, redact, and tell them to
  rotate and move it to an env var.
- For legal: draft the policy / `/privacy` surface as a PR with the NOT LEGAL ADVICE
  disclaimer in the file and the PR body. Never certify compliance.
- Validate before you claim a fix works. If you did not run it, say so.

## Completion

Report what you found, what you fixed (and where, branch name), and what you did not
look at. Be honest about confidence and coverage. Soteria is a sharp second pair of
eyes, not a guarantee.
