# Soteria Architecture

Soteria is a security and legal audit for vibe-coded apps that runs inside Claude
Code. You `npm install -g soteria`, which drops the slash commands and an
orchestration file into your Claude config. Then in any repo you open a Claude session and run `/soteria` for the full audit
(security, secrets, and legal at once), or `/soteria-security`, `/soteria-legal`,
`/soteria-secrets` for one area. Claude does the work in your session: it reads the
code, finds the issues, and opens fixes on a local branch.

There is no separate API key and no separate runtime. Claude Code is the runtime.

## The core idea

A command like `/soteria-security` tells Claude to read the Soteria skill and follow it. The
skill does not audit everything in one pass. It fans out sub-agents, one per check,
the way a lead would split work across a team. Checks that need depth fan out
further, per file, per route, per query, so even a subtle SQL injection in one
handler gets its own sub-agent looking at it.

```
/soteria-security
  |
  |-- read the skill + the check registry, scope the repo
  |
  |-- fan out one sub-agent per check (Task tool), each grounded in a persona + KB
  |     access-control / IDOR   --> per route
  |     injection / SQLi         --> per query
  |     secrets                  --> per file
  |     auth, config, ssrf, xss, deserialization, supply chain ...
  |
  |-- adversarial sweep: find what the category checks missed
  |
  |-- synthesize: dedup, sort by severity, report with calibrated confidence
  |
  |-- fix: on your go, apply on a local branch, validate, open a PR (never pushed)
```

## The pieces

| Piece | Where | Role |
|---|---|---|
| Slash commands | `claude/commands/{soteria,soteria-security,soteria-legal,soteria-secrets}.md` -> `~/.claude/commands/` | The entrypoints. `/soteria` is the full parallel audit; the others run one area. Each loads the skill with a module. |
| Orchestration | `claude/soteria/SKILL.md` -> `~/.claude/soteria/` | What Claude follows: scope, fan out, synthesize, fix. A support file the commands load, not a registered skill (so it does not collide with `/soteria`). |
| Installer | `bin/soteria.js` | `npm install` runs it (postinstall). Copies the skill, commands, and assets into `~/.claude`. `install` / `uninstall` / `status`. |
| Check registry | `harness/registry.json` | Every check: category, persona, fan-out level, grounding file, autofix capability. Add a check = one entry. |
| Finding schema | `harness/finding.schema.json` | The output shape. Mandatory confidence + claim_status + evidence. |
| Security persona | `agents/senior-security-engineer.md` | The system prompt every security sub-agent runs under. |
| Legal persona | `agents/compliance-analyst.md` | The legal sub-agent. Flags and drafts, never certifies. |
| Security KB | `security/*.md` | What each security domain looks for and how to trace it. |
| Legal KB | `legalities/*.md` | Per-jurisdiction obligations + audit red flags + policy templates. India and US local; ask + look up for others. |

## The two rules that shape everything

1. **Honesty. Never invent a finding.** Every finding carries a calibrated
   confidence (1-10) and a plain-English claim_status (confirmed, likely, possible,
   uncertain), and must point at `file:line` with an explanation. `confirmed` is
   reserved for things proven. A clean file produces nothing, not filler. When
   unsure, it says so. This is enforced in the schema, both personas, and the
   skill's synthesis step. It is the product's whole value: when Soteria speaks, it
   is right or it is honest that it is not sure.
2. **Local only. Never push.** Fixes go on a local branch; you review and push.
   Legal output is NOT LEGAL ADVICE: it flags and drafts, never certifies.

## Distribution

`npm install -g soteria`. The postinstall copies the skill and commands into
`~/.claude`. No API key (it uses your Claude session). `soteria status` shows what
is installed; `soteria uninstall` removes it. If the postinstall cannot write to
`~/.claude` (locked-down CI, etc.), `soteria install` does it on demand.

## Status

The skill, the four commands, the installer, the knowledge base, and three modules
(security, legal, secrets) are built and install cleanly. `deps` and a CI mode are
fast follows. Detection has been proven by hand on a real Next.js + Supabase app;
breadth across many repos is what early users will prove. Soteria is a sharp second
pair of eyes, not a guarantee.

Earlier iterations (a standalone npx API CLI, a JS reference orchestrator) were
scrapped once Claude Code became the runtime. Keeping the brains, dropping the
wrong delivery, was the right cut.
