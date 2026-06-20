/* Content drawn from the project's own source material:
   REDDIT.md (the four anonymized private disclosures), the Tea breach
   (a public 2025 incident), and harness/registry.json (the check categories). */

export type Breach = {
  id: string;
  kind: "public" | "disclosed";
  year?: string;
  subject: string;
  finding: string;
  detail: string;
  severity: "CRITICAL" | "HIGH";
};

export const BREACHES: Breach[] = [
  {
    id: "TEA",
    kind: "public",
    year: "2025",
    subject: "Tea, the viral women's safety app",
    finding: "An open database leaked tens of thousands of selfies and IDs",
    detail:
      "Days after topping the App Store, Tea's image storage was found wide open, no authentication required. Selfies and government IDs that users had uploaded to prove they were real women were downloadable by anyone. Class-action lawsuits landed within the week.",
    severity: "CRITICAL",
  },
  {
    id: "001",
    kind: "disclosed",
    subject: "VC-backed crypto exchange",
    finding: "Any user could promote themselves to administrator",
    detail:
      "Misconfigured middleware and API routes let anyone grant themselves admin, then reconfigure the hot-wallet addresses that payments are received to. Holding KYC documents and transaction history all the while.",
    severity: "CRITICAL",
  },
  {
    id: "003",
    kind: "disclosed",
    subject: "Revenue-generating SaaS",
    finding: "$5,000 subscription tiers, granted for free",
    detail:
      "Overly permissive Supabase access controls allowed privilege escalation into paid tiers with no payment, alert, or detection. Storage rules also failed to isolate private uploads, so face photos and sensitive content were publicly reachable.",
    severity: "CRITICAL",
  },
];

export type Check = {
  category: string;
  glyph: string;
  blurb: string;
  fanout: string;
};

export const CHECKS: Check[] = [
  {
    category: "Access control",
    glyph: "⊘",
    blurb: "IDOR, broken ownership checks, privilege escalation paths.",
    fanout: "one sub-agent per route",
  },
  {
    category: "Injection",
    glyph: "⌁",
    blurb: "SQL / NoSQL injection, unsafe query construction, taint flow.",
    fanout: "one sub-agent per query site",
  },
  {
    category: "Exposed secrets",
    glyph: "⚿",
    blurb: "API keys, tokens, and credentials leaked into client code.",
    fanout: "one sub-agent per file",
  },
  {
    category: "Crypto & trust",
    glyph: "⟁",
    blurb: "Client-side auth logic, weak hashing, trust-boundary violations.",
    fanout: "traces signing & verification",
  },
  {
    category: "Auth & config",
    glyph: "⊞",
    blurb: "Session handling, misconfigured middleware, permissive defaults.",
    fanout: "per middleware & boundary",
  },
  {
    category: "Legal & privacy",
    glyph: "§",
    blurb: "DPDP (India) and US privacy gaps. Drafts notices, never certifies.",
    fanout: "your jurisdiction only",
  },
];

export const GITHUB_URL = "https://github.com/tanishkhot/soteria";
