# Soteria

**[soteria.dev](https://soteria.dev)** · _website placeholder — goes live once deployed to Vercel ([source in `site/`](site/))_

Security and legal audit for vibe-coded apps, run from inside Claude Code.

You shipped fast. Soteria is the experienced engineer reading your code for the
holes you did not think about: the broken access control, the leaked key, the SQL
injection, the privacy policy your country's law actually requires. You set it up
once, open a Claude session in your repo, and run one command. It fans out
sub-agents across your code, reports what it finds with calibrated confidence, and
fixes things on a local branch.

**The simplest way to use it: paste one prompt into Claude Code.** Open a session in
the repo you want to audit and paste this:

```
Install Soteria and run a full audit on this repository.
1. git clone --depth 1 https://github.com/tanishkhot/soteria /tmp/soteria
2. cd /tmp/soteria && ./setup
3. Then read ~/.claude/soteria/SKILL.md and follow it with MODULE=full to audit my repo.
```

That clones Soteria, installs the `/soteria` commands for next time, and runs the
full audit now. No npm, no API key, nothing to sign up for. After this, in any Claude
session you just type:

```
/soteria             full audit: security, secrets, and legal, all at once
/soteria-security    security only
/soteria-legal       jurisdiction-aware privacy audit and policy drafting
/soteria-secrets     fast scan for leaked keys
```

`/soteria` is the one to reach for. It fans out the security checks, the secret scan,
and the legal audit in parallel and gives you a single combined report. The other
three are there when you want just one area.

No API key. No separate tool to learn. Soteria runs in your Claude Code session and
uses it to read the code, find the issues, and open fixes.

---

## Why this exists

There is a wave of production apps built fast with AI, collecting real user data,
shipped by people who are good at building features and have never had to think like
an attacker or read a privacy law. The defaults get trusted. Auth logic ends up in
the frontend. Row-level security gets left off. A form quietly collects health data
with no consent.

This is not hypothetical. A security researcher who audited four real vibe-coded
production apps found, in each one, a company-killing flaw:

- a VC-backed crypto exchange where anyone could promote themselves to admin and
  control the wallets that received payments
- a revenue-generating SaaS on Supabase where misconfigured access controls let an
  attacker grant themselves a paid tier worth thousands and read other users' private
  uploads, including face photos
- a mental-health platform with API keys and signing logic shipped in the frontend,
  so anyone could impersonate any user and read their private support tickets
- a casino whose vibe-coded networking layer could be taken fully offline with a
  malformed input

Every one of these is the kind of thing an experienced engineer checks for by reflex
and a vibe coder does not know exists. Soteria packages that engineer.

---

## What it checks

### Security

Sixteen checks across the categories that actually break in these apps, grounded in
OWASP Top 10, STRIDE, and real audit methodology:

- **Access control and IDOR**: routes that return a resource without binding it to
  the authenticated user; the change-the-id-and-read-someone-else's-data class.
- **Privilege escalation**: a user who can write their own role or tier; self-promote
  to admin.
- **Injection**: SQL and NoSQL down to the subtle ORM-escape cases, command
  injection, template injection, path traversal, LDAP.
- **Secrets**: keys in source, in git history, in frontend bundles, in logs and error
  responses. Plus the trust-boundary failure where signing keys or auth logic live
  client-side.
- **Crypto misuse**: weak hashing, predictable randomness for tokens, non-constant-time
  comparisons, AES-ECB, hardcoded keys.
- **Auth**: session and JWT handling, missing server-side checks, client-trusted auth,
  missing rate limiting and lockout.
- **Config and misconfiguration**: wildcard CORS, TLS verification disabled, debug
  mode on, permissive storage or RLS policies.
- **SSRF, XSS, unsafe deserialization, LLM and AI security, supply chain, CI/CD, and
  infrastructure.**
- **An adversarial sweep** that runs last and looks for what the category checks
  missed: integration boundaries, swallowed errors, frontend-validated but
  backend-trusted, config-dependent bugs.

### Legal

A jurisdiction-aware privacy and compliance audit. It asks which country your users
are in, loads the rules for that jurisdiction, and checks whether you are collecting
personal data without the consent, notice, and policy the law requires. Then it
drafts the fix.

Shipped jurisdictions today:

- **India**: Digital Personal Data Protection Act 2023 and the DPDP Rules 2025
  (notified Nov 2025, hard compliance deadline May 2027). Notice contents, consent,
  data-principal rights, grievance and Data Protection Board routes, children's data.
- **United States**: CCPA and CPRA plus the wider state patchwork, and the federal
  sectoral laws (HIPAA for health, COPPA for kids, GLBA for finance).

For any other country, it tells you it does not have local rules and offers to look
them up rather than guessing the law.

---

## The honesty contract

This is the part that makes a security tool worth trusting, and it is enforced in the
schema, the agent personas, and the synthesis step, not just promised in a README.

- **It never invents a finding.** A clean scan returns nothing. If a file is fine,
  Soteria says so. It does not pad the report to look busy.
- **Every finding is calibrated.** Each one carries a confidence from 1 to 10 and a
  plain-English status: confirmed, likely, possible, or uncertain. `confirmed` is
  reserved for things it traced end to end or reproduced. When it is not sure, it says
  so and tells you why.
- **Every finding has evidence.** A real `file:line`, the offending code, and an
  explanation of the input, the sink, and the missing control. A claim with no
  evidence is not allowed to be a finding.
- **It is honest about coverage.** The report ends with what was scanned and what was
  skipped and why. It never implies it looked everywhere when it did not.
- **It flags, it does not certify.** Legal output always carries a NOT LEGAL ADVICE
  notice and tells you to have a lawyer review. It drafts starter policies; it never
  tells you that you are compliant.
- **It is a second pair of eyes, not a guarantee.** A false sense of security is worse
  than none. Soteria is built to underclaim before it overclaims.

---

## How it works

A command tells Claude to read the Soteria skill and follow it. The skill does not
audit everything in one pass. It fans out sub-agents, one per check, the way a lead
splits work across a team. Checks that need depth fan out further, per file, per
route, per query, so even a subtle SQL injection in one handler gets its own
sub-agent.

```
/soteria-security
  |
  |-- read the skill and the check registry, scope the repo
  |
  |-- fan out one sub-agent per check, each grounded in a persona and knowledge base
  |     access control / IDOR   --> one sub-agent per route
  |     injection / SQLi         --> one sub-agent per query site
  |     secrets                  --> one sub-agent per file
  |     auth, config, ssrf, xss, deserialization, supply chain ...
  |
  |-- adversarial sweep: find what the category checks missed
  |
  |-- synthesize: dedup, sort by severity, report with calibrated confidence
  |
  |-- fix: on your go, apply on a local branch, validate, never pushed
```

Each sub-agent runs as a senior security engineer (or a privacy analyst for the legal
checks), reads the relevant knowledge-base file, inspects only the slice it was
handed, and returns findings in a fixed schema with honest confidence. The
orchestrator dedups them, sorts by severity, and reports.

---

## Fixing things

For findings it is confident in and that are safely autofixable, Soteria proposes the
fix, and on your go it applies the change on a local branch and validates it (build,
typecheck, tests where available, and for a security fix it confirms the issue is
actually closed). It never pushes. You review and push.

Two deliberate exceptions:

- **Secrets are never auto-committed.** If a key is leaked, Soteria flags it, redacts
  it in the report, and tells you to rotate it and move it to an environment variable.
  It will not invent a replacement and commit it.
- **Legal fixes are drafts.** It writes the privacy policy, the `/privacy` page, and
  the link from your signup flow, as a local branch, with the NOT LEGAL ADVICE
  disclaimer in the file and the commit. A lawyer signs off, not the tool.

---

## Install and use

Soteria is one repo. There is nothing to publish, install from a registry, or sign
up for. The quickstart prompt above does all of this for you; here is the same thing
by hand if you would rather:

```
git clone --depth 1 https://github.com/tanishkhot/soteria
cd soteria && ./setup
```

`./setup` copies the orchestration and the four commands into your Claude Code config
(`~/.claude/soteria/` and `~/.claude/commands/`). After that, every Claude session has
the commands:

```
/soteria             the full audit, everything in parallel
/soteria-security
/soteria-legal
/soteria-secrets
```

Your users already have Claude Code, so there is nothing else to set up. Managing the
install:

```
node bin/soteria.js status      # show what is installed
node bin/soteria.js uninstall   # remove it all
```

Options you can give the commands in the session: which country your users are in
(for the legal module), and how deep to fan out (a shallow pass for speed, or a deep
pass that spawns a sub-agent per route and per query).

---

## Project layout

| Path | Role |
|---|---|
| `claude/soteria/SKILL.md` | The orchestration Claude follows: scope, fan out, synthesize, fix. |
| `claude/commands/soteria-*.md` | The four slash-command entrypoints. |
| `bin/soteria.js` | The installer. Copies the skill, commands, and knowledge base into `~/.claude`. |
| `harness/registry.json` | Every check: category, persona, fan-out level, grounding file, autofix capability. Adding a check is one entry here. |
| `harness/finding.schema.json` | The output shape every finding takes. The honesty contract lives here. |
| `agents/senior-security-engineer.md` | The system prompt every security sub-agent runs under. |
| `agents/compliance-analyst.md` | The legal sub-agent. Flags and drafts, never certifies. |
| `security/*.md` | The security knowledge base: what each domain looks for and how to trace it. |
| `legalities/*.md` | Per-jurisdiction obligations, audit red flags, and policy templates. |

The knowledge base is the real work. It is distilled from OWASP Top 10, STRIDE, and
established security-review methodology so the sub-agents reason about your specific
code instead of running blind pattern matches.

---

## Privacy and safety

- **It runs locally.** The audit happens in your Claude Code session against your own
  code. There is no separate service and no upload of your repo to a Soteria server.
- **It never pushes to git.** Fixes land on a local branch. You decide what ships.
- **It redacts secrets** in everything it writes, so a report or a fix branch does not
  leak the key it just found.
- **Legal output is not legal advice.**

---

## Stack support

Soteria is developed and proven against Next.js and Supabase, the canonical
vibe-coder stack, and that is where it is strongest today. It is not locked to that
stack: because a sub-agent reads your specific code rather than running a fixed
ruleset, it reasons about whatever framework it finds. Other stacks are supported but
less battle-tested. Coverage improves with every repo it runs on.

---

## Honest status

This is an early release. The skill, the four commands, the installer, the knowledge
base, and three modules (security, legal, secrets) are built and install cleanly.

Detection has been validated by hand on a real Next.js and Supabase application, where
it correctly found a high-severity privacy gap (health and financial data collected
with no consent) and reported the security posture honestly, including saying "clean"
where the code was actually clean. Breadth across many different repos is what early
users will prove. We would rather ship and improve in the open than sit on it.

If Soteria reports something that turns out to be wrong, that is a bug worth filing.
Wrong findings are how the calibration gets better.

### Roadmap

- `deps`: a supply-chain module (known CVEs, install scripts, lockfile integrity).
- A CI mode that runs the audit on a pull request and fails the build on findings.
- More jurisdictions in the legal knowledge base.
- A continuous mode that re-audits only what changed as you keep building.

---

## Extending it

Adding a new check is one entry in `harness/registry.json`: give it a category, point
it at a persona and a knowledge-base file, set its fan-out level, and say whether it
can autofix. Adding a jurisdiction is one file in `legalities/` following the existing
shape (applicability, required notice contents, consent rules, rights, an audit
red-flags checklist). No orchestrator changes either way.

---

## Contributing

Issues and pull requests are welcome, especially:

- repos where Soteria missed something it should have caught
- findings it reported that were wrong (with the file, so the calibration improves)
- new jurisdiction files for the legal module
- new checks for the security registry

---

## License

MIT. See [LICENSE](LICENSE).
