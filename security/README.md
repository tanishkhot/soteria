# Soteria Security Knowledge Base

The grounding for every security sub-agent. Parallel to `legalities/`. Each file
is a domain checklist a senior engineer would run, distilled from real audit
methodology (OWASP Top 10, STRIDE, the gstack security and red-team review
specialists, the CSO audit phases, and a concrete sink/pattern catalog).

These are not regexes. They are what to look for and how to trace it, so an
LLM sub-agent reasons about the specific code instead of grepping blindly.

## How the agent uses this

A check in `harness/registry.json` names a `grounding` file here. The sub-agent
reads that file, runs its checklist against the slice it was handed (a file, a
route, a query), and returns findings in `harness/finding.schema.json` shape with
honest confidence. Every domain file ends with a "false positive guard" section,
because the honesty rule means ruling out the obvious wrong answer before reporting.

## Domains

| File | Covers |
|---|---|
| [access-control.md](access-control.md) | IDOR, missing auth, privilege escalation, the route + ownership map |
| [injection.md](injection.md) | SQL/NoSQL (incl. subtle), command, template, path, XSS, deserialization |
| [secrets-and-crypto.md](secrets-and-crypto.md) | exposed secrets, frontend trust-boundary leaks, crypto misuse |
| [auth-and-config.md](auth-and-config.md) | sessions/JWT, CORS/TLS/debug, SSRF, LLM/AI, supply-chain/CI/infra |

## Source lineage

Distilled from: OWASP Top 10 (A01-A10), STRIDE, the gstack `review` security and
red-team specialists, the gstack `cso` audit phases (secrets archaeology,
dependency supply chain, CI/CD, infra, webhooks, LLM/AI, data classification),
and the Claude security-guidance sink catalog. Soteria packages the senior
engineer who runs all of this.

NOT a guarantee of completeness. Security is open-ended; the adversarial sweep
(`redteam.sweep`) exists precisely because no checklist is total. Soteria reports
what it found and is honest about what it did not look at.
