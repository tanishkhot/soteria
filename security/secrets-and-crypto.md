# Secrets and Crypto

The therapy-platform breach in REDDIT.md was this class: API keys in the frontend,
and an HMAC signing key plus the signing logic shipped client-side, so anyone could
forge auth payloads the backend trusted. Two separate failures, both here.

## Exposed secrets

Look in, in order of how often it bites:
- **Frontend bundles.** Any key in client-side JS is public. `NEXT_PUBLIC_*`,
  `VITE_*`, `REACT_APP_*` env vars, or keys hardcoded in components. A service key,
  admin key, or signing key here is critical. A publishable/anon key is expected.
- **Source code.** Hardcoded keys, tokens, passwords, even in comments. Known
  prefixes: `AKIA` (AWS), `ghp_`/`gho_`/`github_pat_`, `sk-`/`sk-ant-` (LLM),
  `sk_live_` (Stripe), `xoxb-`/`xoxp-` (Slack), `-----BEGIN ... PRIVATE KEY-----`.
- **Git history.** A key deleted from HEAD but present in history is still leaked.
  It must be rotated, not just removed.
- **Logs and error responses.** Secrets or full PII rows returned in an error body
  or written to logs.
- **URLs.** Credentials in query params or basic-auth-in-URL.

## Frontend trust-boundary failures

This is the subtle, dangerous one. Auth or integrity logic that must run on the
server, running on the client:
- A signing key (HMAC, JWT secret) present in frontend code, so a client can mint
  valid tokens.
- Signature/auth-payload generation implemented client-side and trusted by the
  backend. The backend must verify server-side with a server-only secret.
- "Verify the price/role/entitlement on the frontend" with the backend accepting
  the client's word.

Trace: does the backend make a security decision based on a value the client
computed or signed with a key the client also has? That is the bug.

## Crypto misuse

- **Weak hashing** for security: MD5, SHA1, unsalted password hashes. Passwords need
  bcrypt/scrypt/argon2.
- **Predictable randomness** for tokens/secrets: `Math.random`, `rand()`. Use a CSPRNG.
- **Non-constant-time comparison** of secrets/tokens/digests (`==`, `===`). Use a
  constant-time compare.
- **Hardcoded keys/IVs.** Keys belong in a secret store, not the source.
- **AES-ECB** (leaks plaintext structure), `crypto.createCipher` (no IV, MD5 KDF).
  Use AES-GCM or AES-CBC+HMAC with a random IV.
- **TLS verification disabled** (`rejectUnauthorized: false`, `verify=False`,
  `InsecureSkipVerify: true`, `NODE_TLS_REJECT_UNAUTHORIZED=0`) in non-test code.

## Autofix shape

- **Secrets: never auto-commit a rotated value.** Flag, redact in the report, and
  instruct: rotate the key, move it to an env var / secret store, add to `.gitignore`.
  Soteria does not invent a new secret and PR it.
- **Crypto:** autofix is safe for mechanical swaps (MD5 to bcrypt call site, ECB to
  GCM, `==` to constant-time compare), but validate it still builds.

## False positive guard

- Publishable/anon/public keys (Stripe `pk_`, Supabase anon key, Firebase web config)
  are designed to be public. Do not flag them as critical secret leaks; know the
  difference between an anon key and a service-role key.
- Placeholders (`your_key_here`, `changeme`, `xxxx`) and `.env.example` values are not
  live secrets.
- Test fixtures with fake keys are not findings unless the same value appears in prod
  code.
- Redact any real secret you do find. Never paste it into the report or PR.
