/* Real, cited cases. Every card links to its source.
   Honesty rule (the same one the product enforces): only Tea is tagged as
   litigation, because as of mid-2026 it's the one clear case of a vibe-coded
   app actually being sued. The others are documented breaches/studies, and
   are labelled as exactly that. The check categories come from
   harness/registry.json. */

export type Breach = {
  id: string;
  kicker: string; // honest case type: LAWSUIT / DATA BREACH / FIELD STUDY
  isLawsuit: boolean;
  subject: string;
  finding: string;
  detail: string;
  severity: "CRITICAL" | "HIGH";
  status: string; // short honest status line
  source: { label: string; url: string };
};

export const BREACHES: Breach[] = [
  {
    id: "tea",
    kicker: "LAWSUIT",
    isLawsuit: true,
    subject: "Tea, the viral women's safety app",
    finding: "An open database leaked tens of thousands of selfies and IDs",
    detail:
      "Days after topping the App Store, Tea's image storage was found wide open, no authentication required. Roughly 72,000 images leaked, including about 13,000 verification selfies and photo IDs. Ten-plus suits followed; five federal class actions are now consolidated in the Northern District of California, alongside Illinois biometric-privacy claims.",
    severity: "CRITICAL",
    status: "10+ lawsuits · 2025",
    source: {
      label: "ClassAction.org",
      url: "https://www.classaction.org/data-breach-lawsuits/tea-july-2025",
    },
  },
  {
    id: "lovable",
    kicker: "DATA BREACH",
    isLawsuit: false,
    subject: "An app built on Lovable",
    finding: "Strangers could read other users' private data",
    detail:
      "A researcher found that “the AI that vibe-coded the Supabase backend implemented it with flawed access control logic.” The auth check was inverted, blocking the right users and letting in the wrong ones, exposing 18,697 user records including full PII on 870 people. The platform calls security the user's responsibility.",
    severity: "CRITICAL",
    status: "documented breach · 2026",
    source: {
      label: "The Register",
      url: "https://www.theregister.com/2026/02/27/lovable_app_vulnerabilities/",
    },
  },
  {
    id: "redaccess",
    kicker: "FIELD STUDY",
    isLawsuit: false,
    subject: "380,000 vibe-coded apps, scanned",
    finding: "About 5,000 were leaking sensitive data",
    detail:
      "Security firm RedAccess scanned roughly 380,000 apps built on Lovable, Base44, Replit, and Netlify. Around 5,000 leaked sensitive corporate or personal data, medical records, financials, internal strategy docs, customer chat logs, often because the apps shipped publicly by default with no row-level security.",
    severity: "HIGH",
    status: "industry-wide · 2026",
    source: {
      label: "Axios",
      url: "https://www.axios.com/2026/05/07/loveable-replit-vibe-coding-privacy",
    },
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
