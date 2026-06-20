---
description: Soteria full audit of this repo. Runs security, secrets, and legal in parallel and reports everything in one place, with fixes as local PRs.
---

Run the full Soteria audit on this repository with MODULE=full.

Read `~/.claude/skills/soteria/SKILL.md` and follow it exactly, start to finish.

This is the everything-at-once run. Do NOT do the areas one after another. Fan out
the security checks, the secret scan, and the legal audit concurrently, in one wave
of sub-agents, so they all run at the same time. When they all return, synthesize a
single combined report grouped by area (Security, Secrets, Legal) with one overall
summary at the top.

Honor the two hard rules: never invent a finding (calibrated confidence, evidence
required), and never push to git (fixes on a local branch). Ask which country your
users are in before the legal part judges anything, and remember legal output is NOT
LEGAL ADVICE: it flags and drafts, it never certifies.
