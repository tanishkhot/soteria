# Soteria Architecture

Soteria is a locally-installed agent, used like gstack. You install it, run
`/audit`, answer a few questions, and it audits your vibe-coded app for security
and legal gaps, then opens fixes as local PRs. It runs on your machine; nothing is
pushed anywhere. The intelligence is an LLM agent reading your specific repo, which
is what lets it be both stack-agnostic and precise.

## The core idea

`/audit` is an orchestrator that fans out sub-agents, one per task, like Claude
Code's `/workflows`. It does not run one big prompt over your whole repo. It spawns
a senior security engineer (and a privacy analyst) per check, and the checks that
need depth spawn further sub-agents per file, per route, per query. So a subtle SQL
injection in one handler gets its own sub-agent looking only at it.

```
/audit
  |
  |-- Map: route + data-ownership map            (milestone zero, everything depends on it)
  |
  |-- Fan out checks  (one sub-agent per check, each fanning out further)
  |     access-control.idor      --> per route   --> sub-agent per route
  |     injection.sql            --> per query    --> sub-agent per query site
  |     secrets.exposed          --> per file     --> sub-agent per file
  |     ... every check in harness/registry.json
  |     legal.dpdp-notice / legal.us-privacy  (the user's jurisdiction only)
  |
  |-- Adversarial sweep: red-team agent finds what the category checks missed
  |
  |-- Synthesize + remediate
        dedup by fingerprint, keep most-confident
        autofixable + validated  --> local fix PR (branch + patch, never pushed)
        everything else          --> flagged with evidence, not patched
```

## The pieces

| Piece | File | Role |
|---|---|---|
| Orchestrator | `harness/audit.workflow.js` | The fan-out harness. Reads the registry, spawns sub-agents, nests by depth, dedups, remediates. Written in the /workflows dialect. |
| Check registry | `harness/registry.json` | Every check: category, persona, fan-out level, grounding file, autofix capability, dependencies. Add a check = one entry. |
| Finding schema | `harness/finding.schema.json` | The one output shape. Carries the honesty contract: mandatory confidence + evidence + coverage. |
| Security persona | `agents/senior-security-engineer.md` | 20-years-on-web-apps system prompt every security sub-agent runs under. |
| Legal persona | `agents/compliance-analyst.md` | Privacy analyst prompt. Flags and drafts, never certifies. |
| Security KB | `security/*.md` | What each security domain looks for and how to trace it. Grounds the agents. |
| Legal KB | `legalities/*.md` | Per-jurisdiction obligations + audit red-flags + policy templates. India and US local; browse-fallback for others. |

## The two rules that shape everything

1. **Honesty.** No fabricated findings, ever. Every finding carries a calibrated
   confidence (1-10) and a plain-English claim_status (confirmed / likely / possible
   / uncertain), and must point at `file:line` with an explanation. `confirmed` is
   reserved for things proven (a reproduction). When unsure it says so. A clean slice
   returns an empty array, not filler. This is enforced in the schema, in both
   personas, and in the synthesis step (which never invents findings). It is the
   product's whole value: when Soteria speaks, it is right or it is honest that it is
   not sure. Underclaim before overclaim.

2. **Local only.** The audit runs on your machine. Remediation writes a local branch
   and patch. Soteria never pushes to a remote and never certifies legal compliance.

## Configurable depth

Nested-everywhere is thorough but expensive. `DEPTH` (`shallow` | `default` |
`deep`) caps how far the fan-out goes. `deep` is the default and spawns down to
per-route and per-query. `shallow` runs one agent per check for a fast pass. The cap
is in `harness/registry.json` under `depth_caps`, read by the orchestrator. This is
the answer to "nested fan-out everywhere" without every run costing a fortune.

## Remediation

- **Security autofix** (IDOR ownership check, parameterize a query, swap weak crypto)
  opens a PR only after the fix is validated against a reproduction: the issue closes
  and the build/tests still pass. Below that bar, Soteria flags instead of patching.
- **Secrets** are never auto-committed; Soteria flags, redacts, and tells you to rotate.
- **Legal** drafts the policy + `/privacy` surface + signup link as a PR with a loud
  NOT LEGAL ADVICE disclaimer.
- All PRs are local branches; you review and decide. Nothing is pushed.

## Status

This is the harness skeleton: the contracts (schema, registry, personas, KB) and the
reference orchestrator are written and coherent. Next is binding the orchestrator to
the runtime (Agent SDK / Workflow tool) and proving it end to end on a deliberately
vulnerable Next.js + Supabase sample app, starting with one security check and the
DPDP legal check. See the design doc at
`~/.gstack/projects/soteria/tanishkhot-unknown-design-*.md`.
