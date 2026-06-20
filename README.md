# Soteria

An open-source security and legal audit harness for vibe-coded apps.

You shipped fast. Soteria is the experienced engineer reading your code for the
holes you did not think about: the broken access control, the leaked key, the SQL
injection, the privacy policy your country's law actually requires. It runs AI
sub-agents, one per check, fans them out across your repo, and reports what it
finds with calibrated confidence.

```
npx soteria security
npx soteria legal --country IN
npx soteria secrets
```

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
- **Detection breadth is still being proven.** It has been validated by hand on a
  real Next.js + Supabase app. The more repos it runs on, the better it gets. Early
  users are part of that. We would rather ship and improve in the open than sit on it.

## Modules

| Command | What it does |
|---|---|
| `soteria security` | Full security audit: access control / IDOR, SQL injection, secrets, auth, config, RLS, SSRF, XSS, deserialization, supply chain, plus an adversarial sweep |
| `soteria legal` | Jurisdiction-aware privacy audit (India DPDP, US CCPA/CPRA today) and policy drafting |
| `soteria secrets` | Fast standalone scan for leaked keys in code and frontend bundles |
| `soteria audit` | Run every module |

## Setup

Soteria runs the audit agents through the Anthropic API, so it needs a key, and
each run spends tokens.

```
export ANTHROPIC_API_KEY=sk-ant-...
npx soteria security --path ./my-app
```

Options: `--path <dir>`, `--country <IN|US>`, `--depth shallow|default|deep`,
`--ci` (exit non-zero on findings), `--json` (write `soteria-report.json`).

## How it works

```
soteria <module>
  scan the repo (deterministic: files, routes, query sites)
  fan out one AI sub-agent per check, grounded in a senior-engineer persona
    and a knowledge base (OWASP, STRIDE, real audit methodology)
  each agent returns findings with mandatory confidence + evidence
  dedup, sort by severity, report; coverage footer says what was skipped
```

The persona prompts live in `agents/`, the check registry in `harness/`, the
security knowledge base in `security/`, and the per-jurisdiction legal rules in
`legalities/`. Adding a check is one entry in `harness/registry.json`.

## Status

Early. The harness, knowledge base, and three modules are here. Detection has been
proven by hand, not yet across a large corpus. Issues and findings-that-were-wrong
reports are welcome; that is how the calibration improves.

## License

MIT. See LICENSE.
