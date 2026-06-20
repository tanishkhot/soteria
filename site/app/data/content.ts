/* Content drawn from the project's own source material:
   REDDIT.md (the four real, anonymized breaches) and
   harness/registry.json (the check categories). */

export type Breach = {
  id: string;
  subject: string;
  finding: string;
  detail: string;
  severity: "CRITICAL" | "HIGH";
  confidence: number;
};

export const BREACHES: Breach[] = [
  {
    id: "001",
    subject: "VC-backed crypto exchange",
    finding: "Any user could promote themselves to administrator",
    detail:
      "Misconfigured middleware and API routes let anyone grant themselves admin — then reconfigure the hot-wallet addresses that payments are received to. Holding KYC documents and transaction history all the while.",
    severity: "CRITICAL",
    confidence: 10,
  },
  {
    id: "002",
    subject: "Streamer-promoted casino",
    finding: "A single malformed input took the entire site down",
    detail:
      "A vibe-coded logic flaw in a core networking service — one everything else was tightly coupled to. Certain malformed inputs triggered an internal DoS that dropped the whole stack until a manual restart. Repeated downtime, direct financial loss.",
    severity: "HIGH",
    confidence: 9,
  },
  {
    id: "003",
    subject: "Revenue-generating SaaS",
    finding: "$5,000 subscription tiers, granted for free",
    detail:
      "Overly permissive Supabase access controls allowed privilege escalation into paid tiers with no payment, alert, or detection. Storage rules also failed to isolate private uploads — face photos and sensitive content were publicly reachable.",
    severity: "CRITICAL",
    confidence: 10,
  },
  {
    id: "004",
    subject: "Mental-health therapy platform",
    finding: "Auth logic shipped to the browser — any user impersonated",
    detail:
      "An HMAC signing key and the signing logic itself lived client-side. The backend blindly trusted payloads the frontend generated. Recreating the flow made it possible to impersonate arbitrary users and read their private support tickets.",
    severity: "CRITICAL",
    confidence: 9,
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
    blurb: "DPDP (India) and US privacy gaps. Drafts notices — never certifies.",
    fanout: "your jurisdiction only",
  },
];

export const GITHUB_URL = "https://github.com/tanishkhot/soteria";
