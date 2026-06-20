# Soteria — Legalities Store

Local knowledge base of data-protection legal requirements, by jurisdiction.

**NOT LEGAL ADVICE.** This is an informed checklist Soteria uses to flag *likely*
gaps and draft *starter* privacy policies. It does not certify compliance. Every
generated policy must be reviewed by a qualified lawyer before publishing.

## How the audit uses this

1. `/audit` asks the user **which country they operate in / who their users are**.
2. Soteria looks up that jurisdiction in this store.
   - **Hit** (India, US today) → use the local file as the grounding for detection
     and policy drafting. Fast, offline, deterministic.
   - **Miss** → fall back to browsing the internet for that jurisdiction's regime,
     then (optionally) cache a new file here for next time.
3. The matched file drives two things:
   - **Detection**: the "Audit red flags" checklist tells Soteria what to look for
     in the codebase (PII collection with no notice, no consent flow, etc.).
   - **Drafting**: the "Required privacy-notice contents" section is the template
     the drafted policy must satisfy.

## Coverage (v1)

| Jurisdiction | File | Primary regime | Status |
|---|---|---|---|
| India | [india-dpdp.md](india-dpdp.md) | DPDP Act 2023 + DPDP Rules 2025 | Local |
| United States | [us-privacy.md](us-privacy.md) | CCPA/CPRA + state patchwork + federal sectoral | Local |
| Everything else | — | — | Browse-fallback at runtime |

Last reviewed: 2026-06-20. Regimes change; re-verify before relying on dates/thresholds.
