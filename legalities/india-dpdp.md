# India — Digital Personal Data Protection Act, 2023 (DPDP)

**NOT LEGAL ADVICE.** Informed checklist for drafting/flagging only. Have a lawyer review.

Last reviewed: 2026-06-20

## What this regime is

- **Statute:** Digital Personal Data Protection Act, 2023 (DPDP Act).
- **Rules:** Digital Personal Data Protection Rules, 2025, notified **14 Nov 2025** by
  MeitY, operationalizing the Act (consent, retention, breach notice, cross-border,
  significant data fiduciaries, Data Protection Board procedures).
- **Enforcement timeline:** phased. Procedural provisions live from 14 Nov 2025; the
  **hard compliance deadline is 13 May 2027** (18 months after the Rules).
- **Regulator:** Data Protection Board of India.
- **Key terms:** *Data Fiduciary* (the app/company deciding purpose+means — your user),
  *Data Principal* (the individual), *Significant Data Fiduciary* (higher-risk, extra duties).

## Does it apply? (triggers Soteria asks/infers)

- Processes **digital personal data** of individuals **in India**, OR
- Processes data **outside India** in connection with offering goods/services to
  individuals **in India**.
- Personal data = any data about an identifiable individual. Collecting email, phone,
  name, address, IDs, photos, location ⇒ in scope.

## Required privacy-notice contents (drafting template)

The notice given to the Data Principal must include, in clear plain language and be
available in English and the 22 Eighth-Schedule languages on request:

1. **Itemized list of the personal data** being collected.
2. **The specific purpose** of processing (purpose limitation — no vague "to improve
   services" catch-alls).
3. **How to exercise rights**, including how to **withdraw consent** (as easy as giving it).
4. **How to lodge a grievance** with the Data Fiduciary.
5. **How to complain to the Data Protection Board.**
6. Contact details of the Data Fiduciary / Data Protection Officer where applicable.

## Consent rules

- Consent must be **free, specific, informed, unconditional, unambiguous**, with a
  **clear affirmative action**. No pre-ticked boxes, no bundled consent.
- Withdrawal must be **as easy as giving** consent; processing stops on withdrawal.
- Consent requests must be presented (or available) in English + scheduled languages.
- A **Consent Manager** mechanism is contemplated by the Rules.

## Data Principal rights (your user's users get these)

- Right to **access** a summary of their data and processing.
- Right to **correction, completion, updating, and erasure**.
- Right to **grievance redressal**.
- Right to **nominate** another person to exercise rights (e.g., on death/incapacity).

## Children's data

- **Verifiable parental/guardian consent** required before processing a child's data
  (child = under 18).
- **No tracking, behavioural monitoring, or targeted advertising** directed at children.

## Security & breach

- Reasonable **security safeguards** required — Rules name **encryption and masking**
  and access controls for personal data in your possession/control.
- **Personal data breach** ⇒ notify the **Data Protection Board** and **affected Data
  Principals** (intimation requirements per the Rules).
- **Retention limitation:** delete personal data when the purpose is served / consent
  withdrawn (specific erasure timelines for certain large fiduciaries in the Rules).

## Cross-border

- Transfers permitted except to countries restricted by the Central Government
  (blacklist model). Note any data-localization expectations for Significant Data
  Fiduciaries.

## Audit red flags (what Soteria looks for in the codebase)

- Collects PII (signup form, profile, KYC upload, contact form) but **no privacy
  notice / policy** file or route exists.
- Notice exists but is a generic template with **no itemized data list or specific
  purpose**.
- **No consent capture** at the point of collection (e.g., signup writes to DB with no
  consent flag / no checkbox), or a **pre-checked** consent box.
- **No way to withdraw consent / delete account / export data** in the app.
- Collects data from users who appear to be **minors** with no parental-consent gate.
- Stores sensitive data (KYC, health, photos) with **no encryption/masking** evident.
- No breach-handling or grievance/DPO contact surfaced anywhere.

## Sources

- DPDP Rules 2025 — key highlights (SCC Online): https://www.scconline.com/blog/post/2025/12/26/digital-personal-data-protection-rules-2025-key-highlights/
- India's DPDPA 2023 activates with 2025 Rules (Rödl & Partner): https://www.roedl.com/en/insights/indias-dpdpa-2023-activates-with-2025-rules-revolutionizing-data-privacy-enforcement/
- DPDP Rules 2025 (Wikipedia overview): https://en.wikipedia.org/wiki/Digital_Personal_Data_Protection_Rules,_2025
- India's DPDP regime takes effect (Lexology): https://www.lexology.com/library/detail.aspx?g=2073ac40-628f-4112-81f3-fffdfd4b8858
