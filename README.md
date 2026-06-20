# Soteria

Security and legal audit for vibe-coded apps, run from inside Claude Code.

You shipped fast. Soteria is the experienced engineer reading your code for the
holes you did not think about: the broken access control, the leaked key, the SQL
injection, the privacy policy your country's law actually requires. It runs as a
set of Claude Code commands, fans out sub-agents across your repo, and reports what
it finds with calibrated confidence, then fixes things on a local branch.

## Install and use

```
npm install -g soteria
```

That puts the commands into your Claude Code config. Then open a Claude session in
your repo and run one:

```
/soteria-audit       full security + legal audit
/soteria-security    security only (access control, injection, secrets, auth, config)
/soteria-legal       jurisdiction-aware privacy audit and policy drafting
/soteria-secrets     fast scan for leaked keys
```

No API key, no separate tool. Soteria runs in your Claude session and uses it to
read the code, find the issues, and open fixes as local branches. If `npm install`
could not write to your Claude config, run `soteria install` once by hand.

`soteria status` shows what is installed. `soteria uninstall` removes it.

## What it is, honestly

This is an early release. Read this before you rely on it.

- **It flags, it does not guarantee.** Every finding carries a confidence score
  (1-10) and a status (confirmed, likely, possible, uncertain). Soteria is a sharp
  second pair of eyes, not a certificate that your app is safe.
- **It never invents a finding.** A clean scan returns nothing. Confidence is
  calibrated, not inflated. When it is unsure, it says so, and it tells you what it
  did not look at.
- **Legal output is not legal advice.** The legal module flags likely gaps and
  drafts starter privacy policies for your jurisdiction. Have a lawyer review them.
  It never certifies compliance.
- **It does not push.** Fixes go on a local branch. You review and push.
- **Detection breadth is still being proven.** It has been validated by hand on a
  real Next.js + Supabase app. The more repos it runs on, the better it gets. Early
  users are part of that. We would rather ship and improve in the open than sit on it.

## How it works

```
/soteria-security
  Claude reads the Soteria skill and the check registry
  scans your repo (routes, queries, config, data flows)
  fans out one sub-agent per check, grounded in a senior-engineer persona
    and a knowledge base (OWASP, STRIDE, real audit methodology)
  each sub-agent returns findings with mandatory confidence + evidence
  dedups, sorts by severity, reports; says what it skipped
  offers fixes; on your go, applies them on a local branch
```

The skill lives at `~/.claude/skills/soteria/SKILL.md`. The persona prompts are in
`agents/`, the check registry in `harness/`, the security knowledge base in
`security/`, and the per-jurisdiction legal rules in `legalities/`. Adding a check
is one entry in `harness/registry.json`.

## Status

Early. The skill, commands, knowledge base, and three modules (security, legal,
secrets) are here. `deps` and a CI mode are fast follows. Detection has been proven
by hand, not yet across a large corpus. Issues and findings-that-were-wrong reports
are welcome; that is how the calibration improves.

## License

MIT. See LICENSE.
