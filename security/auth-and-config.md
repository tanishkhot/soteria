# Auth, Config, SSRF, LLM/AI, Supply Chain

The catch-all for the remaining domains. Each is a real check with its own registry
entry; grouped here because they share the "trace the trust boundary" mindset.

## Sessions and JWT

- **JWT verification:** is the signature actually verified, with the right algorithm?
  `algorithm: none` accepted, or `verify` skipped, means anyone forges a token.
- **Expiry:** tokens/API keys validated without checking expiration.
- **Client-trusted auth:** the server reading identity from a header or body field the
  client sets, instead of a verified session/claim. (Cross-reference
  secrets-and-crypto frontend trust boundary.)
- **Session lifecycle:** created securely, invalidated on logout, rotated on
  privilege change. Missing invalidation means stolen sessions live forever.
- **Insecure design:** no rate limit on login, no lockout after failed attempts,
  business rules validated only on the client.

## Config / security misconfiguration

- **CORS:** wildcard `*` origin (or reflecting the Origin header) in production,
  especially with credentials.
- **TLS verification disabled** in prod (see secrets-and-crypto).
- **Debug mode / verbose errors** in prod leaking stack traces, queries, env.
- **Permissive storage / RLS:** Supabase storage buckets public when they hold
  private uploads (the leaked-face-photos breach), RLS policies of `true`, default-open
  object ACLs.
- **Missing security headers** where they matter (CSP for an app rendering user HTML).

## SSRF

- Outbound request (`fetch`, `axios`, `requests.get`, image/webhook fetch, URL preview)
  built from user-controlled input, reaching internal services or cloud metadata
  (169.254.169.254). Fix: allowlist hosts, block internal ranges, no redirects to
  internal targets.

## LLM / AI security

- User input flowing into a **system prompt** or **tool/function schema** (not the
  user-message slot, that is normal). String interpolation near system-prompt
  construction is the smell.
- **Unsanitized LLM output** rendered as HTML (`dangerouslySetInnerHTML` on a model
  response) or passed to `eval`/`exec`.
- **Tool calls executed without validation**, or **unbounded LLM calls** a user can
  trigger (cost/DoS).

## Supply chain, CI/CD, infra (flag, do not autofix)

- **Deps:** known high/critical CVEs in direct dependencies; install scripts
  (`preinstall`/`postinstall`) in production deps; missing or untracked lockfile.
- **CI/CD:** `pull_request_target` with checkout of PR code; script injection via
  `${{ github.event.*.body }}` in `run:`; unpinned third-party actions; secrets as
  env vars that can leak in logs.
- **Infra:** prod DB connection strings with credentials in committed config; root
  containers (no `USER`); `.env` copied into images; `"*"` IAM actions; privileged
  K8s.

These get flagged with evidence and the fix, not auto-PR'd, because the right change
is environment-specific and often lives outside the app repo.

## False positive guard

- User content in the user-message position of an LLM call is not prompt injection.
- `docker-compose.yml` for local dev pointing at localhost is not a prod-credential leak.
- First-party `actions/*` unpinned is lower severity than an unpinned third-party action.
- A webhook behind a gateway that verifies signatures upstream is not unsigned; look
  for the upstream control before flagging, and if you cannot see it, say `possible`.
