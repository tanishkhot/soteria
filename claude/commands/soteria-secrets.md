---
description: Soteria fast secret scan of this repo (leaked keys in code, frontend bundles, config)
---

Run a Soteria audit on this repository with MODULE=secrets.

Read `~/.claude/skills/soteria/SKILL.md` and follow it exactly, start to finish.
This is the fast scan: focus on leaked keys and secrets in source, config, and
frontend bundles. Honor the hard rules: never invent a finding, redact any real
secret you find, and never push to git. For a leaked secret, tell the user to
rotate it and move it to an env var, never auto-commit a replacement.
