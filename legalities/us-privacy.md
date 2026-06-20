# United States — Privacy Law Landscape (2026)

**NOT LEGAL ADVICE.** Informed checklist for drafting/flagging only. Have a lawyer review.

Last reviewed: 2026-06-20

## What this regime is

There is **no single federal comprehensive privacy law**. The US is a patchwork:

1. **State comprehensive laws** — **20 states** have comprehensive privacy laws in
   effect in 2026 (new in 2026: **Indiana, Kentucky, Rhode Island**, effective Jan 1,
   2026). The strictest and most cited is **California (CCPA, as amended by CPRA)**.
2. **Federal sectoral laws** — apply by data type, regardless of state:
   - **HIPAA** — health / medical data.
   - **COPPA** — personal data of children **under 13** (online services).
   - **GLBA** — financial institutions' consumer financial data.
   - **FTC Act §5** — "unfair or deceptive" practices (a privacy policy that lies is a
     deceptive practice; the FTC enforces broadly).

For a vibe-coded app, treat **CCPA/CPRA as the baseline** (most demanding, and most
likely to apply to a US-facing consumer product), plus the relevant sectoral law if
the app touches health / kids / finance.

## Does it apply? (CCPA/CPRA thresholds)

CCPA/CPRA applies to for-profit businesses doing business in California that meet **any**:

- Annual gross revenue **> ~$26.6M** (2025–2026 inflation-adjusted), OR
- Buy/sell/share personal data of **100,000+** California consumers or households/yr, OR
- Derive **50%+ of annual revenue** from **selling or sharing** personal information.

Smaller startups may fall below thresholds — but **other state laws have lower/no
revenue thresholds**, and the FTC Act applies regardless. Many apps adopt a CCPA-style
policy as the safe baseline even when not strictly covered.

## Required privacy-policy contents (CCPA/CPRA drafting template)

A compliant privacy policy must disclose:

1. **Categories of personal information** collected (and **sensitive PI** separately).
2. **Sources** of the PI.
3. **Business/commercial purposes** for collecting/using each category.
4. **Categories of PI sold or shared**, and the categories of **third parties**.
5. **Consumer rights**: know/access, delete, correct, **opt out of sale/sharing**,
   **limit use of sensitive PI**, non-discrimination for exercising rights.
6. **How to exercise rights** (method + a toll-free or online request channel).
7. **Retention** periods (or criteria) per category.
8. A **"Do Not Sell or Share My Personal Information"** link and a **"Limit the Use of
   My Sensitive Personal Information"** link where applicable.
9. **Contact** info and the policy's **last-updated date** (review at least every 12 months).

## Consent & opt-out model

- US comprehensive laws are largely **opt-out** (not opt-in like GDPR/DPDP) for general
  PI — but **opt-in for sensitive data** in several states, and **opt-in for minors**.
- **Universal opt-out / Global Privacy Control (GPC):** **12 states** require honoring
  GPC as a universal opt-out signal. If the app sells/shares data, it must respect GPC.
- New CCPA/CPRA regulations effective **Jan 1, 2026** expand **cybersecurity audit,
  risk assessment, and automated-decision-making (ADMT) disclosure** requirements.

## Children

- **COPPA**: under-13 ⇒ verifiable parental consent + a COPPA-specific notice.
- Several state laws add protections for **13–17** (e.g., opt-in for sale/targeted ads).

## Enforcement

- **Only California** grants a **private right of action** (limited, mainly for breaches
  of unencrypted PI). Other states enforce via the **state Attorney General**.
- The **FTC** enforces deceptive-practice and sectoral violations nationwide.

## Audit red flags (what Soteria looks for in the codebase)

- Collects PII from US users but **no privacy policy** file/route exists.
- Policy exists but **omits required disclosures** (categories, rights, retention,
  opt-out link).
- App **sells/shares data or runs ad/analytics SDKs** but has **no "Do Not Sell or
  Share" link** and **no GPC handling**.
- Collects **sensitive data** (precise geolocation, health, SSN, biometrics) with no
  "limit use of sensitive PI" mechanism.
- Health data (HIPAA), under-13 users (COPPA), or financial data (GLBA) handled with
  no sector-specific notice.
- **No DSAR flow** (delete / access / correct) anywhere in the app.
- Privacy policy makes claims the code contradicts (FTC deceptive-practice risk).

## Sources

- US privacy laws 2026 landscape (Osano): https://www.osano.com/us-data-privacy-laws
- 20 state privacy laws in effect 2026 (MultiState): https://www.multistate.us/insider/2026/2/4/all-of-the-comprehensive-privacy-laws-that-take-effect-in-2026
- New 2026 state requirements (IAPP): https://iapp.org/news/a/new-year-new-rules-us-state-privacy-requirements-coming-online-as-2026-begins
- Data privacy laws: what to expect for 2026 (Ketch): https://www.ketch.com/blog/posts/us-privacy-laws-2026
