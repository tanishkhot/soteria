// The harness. Loads the registry, scans the repo, fans out one model call per
// check (and per file / route / query for checks that ask for that depth), then
// dedups and reports. This is the audit.workflow.js design realized against the
// Anthropic API. Same fan-out we proved by hand; deterministic gathering, honest
// coverage, calibrated findings.

import { writeFileSync } from "node:fs";
import { createInterface } from "node:readline/promises";
import { loadRegistry, loadAsset, checksForModule } from "./config.js";
import { scanRepo, findRoutes, findQuerySites, secretsTargets } from "./gather.js";
import { runAgent, MODEL } from "./anthropic.js";
import { renderReport } from "./report.js";

const CONCURRENCY = 6;

// How many slices a single fan-out check will spend agents on, per depth. Keeps
// token cost bounded; anything beyond the cap is reported as skipped, not hidden.
const DEPTH_CAPS = { shallow: 1, default: 12, deep: 40 };

export async function runAudit(opts) {
  const registry = loadRegistry();
  const checks = checksForModule(registry, opts.module).filter((c) => c.kind !== "map");
  const cap = DEPTH_CAPS[opts.depth] ?? DEPTH_CAPS.default;

  // Legal needs a jurisdiction. Ask once if not supplied and we can.
  let country = opts.country;
  const needsLegal = checks.some((c) => c.category === "legal");
  if (needsLegal && !country) country = await askCountry(opts.ci);

  const scan = scanRepo(opts.path);
  if (scan.files.length === 0) {
    console.error(`No source files found under ${opts.path}.`);
    return { findings: [], coverage: { scanned: [], skipped: [] } };
  }

  const routes = findRoutes(scan.files);
  const queries = findQuerySites(scan.files);

  console.error(
    `soteria: ${opts.module} audit of ${opts.path}\n` +
    `model ${MODEL} | ${scan.files.length} files | ${routes.length} routes | ` +
    `${queries.length} query sites | depth ${opts.depth}\n`
  );

  // Build the per-check fan-out: a flat list of agent tasks.
  const tasks = [];
  const skippedCoverage = [...scan.skipped];
  for (const check of checks) {
    if (check.category === "legal" && check.jurisdiction && country &&
        check.jurisdiction !== country) continue; // only the user's jurisdiction
    const slices = slicesFor(check, { scan, routes, queries, country });
    const used = slices.slice(0, cap);
    if (slices.length > used.length) {
      skippedCoverage.push({
        target: `${check.id} (${slices.length - used.length} more slices)`,
        reason: `depth cap '${opts.depth}' reached; raise with --depth deep`,
      });
    }
    for (const slice of used) {
      tasks.push({ check, slice });
    }
  }

  // Fan out with a small concurrency pool.
  const results = await pool(tasks, CONCURRENCY, async ({ check, slice }) => {
    const system = buildSystem(check);
    const prompt = buildPrompt(check, slice);
    const res = await runAgent({ system, prompt });
    if (!res) {
      skippedCoverage.push({ target: `${check.id} @ ${slice.label}`, reason: "agent returned no valid result" });
      return [];
    }
    const found = Array.isArray(res.findings) ? res.findings : [];
    return found.map((f) => ({ ...f, check_id: check.id }));
  });

  const findings = dedup(results.flat().filter(reportable));
  const out = {
    module: opts.module,
    path: opts.path,
    country: country || null,
    model: MODEL,
    findings,
    coverage: {
      scanned: scan.files.map((f) => f.path),
      skipped: skippedCoverage,
    },
  };

  renderReport(out);
  if (opts.json) {
    writeFileSync("soteria-report.json", JSON.stringify(out, null, 2));
    console.error("\nFull findings written to soteria-report.json");
  }
  return out;
}

// Turn a check into the list of slices its fan-out level wants.
function slicesFor(check, ctx) {
  const level = check.fan_out;
  if (level === "per_route") {
    return ctx.routes.map((r) => ({ label: r.path, code: r.text, path: r.path }));
  }
  if (level === "per_query") {
    return ctx.queries.map((q) => ({ label: q.path, code: q.text, path: q.path }));
  }
  if (level === "per_file") {
    const files = check.category === "secrets" ? secretsTargets(ctx.scan.files) : ctx.scan.files;
    return files.map((f) => ({ label: f.path, code: f.text, path: f.path }));
  }
  // level === 'check' (or legal): one agent, given a compact repo digest.
  const digest = ctx.scan.files
    .slice(0, 30)
    .map((f) => `=== ${f.path} ===\n${truncate(f.text, 4000)}`)
    .join("\n\n");
  return [{ label: "repo", code: digest, path: ctx.path }];
}

function buildSystem(check) {
  const persona = loadAsset(check.persona === "legal"
    ? "agents/compliance-analyst.md"
    : "agents/senior-security-engineer.md");
  const kb = safeLoad(check.grounding);
  return `${persona}\n\n--- KNOWLEDGE BASE (${check.grounding}) ---\n${kb}`;
}

function buildPrompt(check, slice) {
  return [
    `Run this check: ${check.title} (id: ${check.id}).`,
    `Inspect ONLY the slice below. Do not assume anything you cannot see here.`,
    ``,
    `--- SLICE: ${slice.label} ---`,
    slice.code,
    `--- END SLICE ---`,
    ``,
    `Return ONLY a JSON object of this shape, nothing else:`,
    `{"findings":[{"title","category","severity","confidence"(1-10),"claim_status"(confirmed|likely|possible|uncertain),`,
    `"evidence":{"path","code","explanation"},"fix":{"summary","can_autofix"(bool)},"false_positive_guard"}],`,
    `"coverage":{"scanned":["${slice.label}"],"skipped":[]}}`,
    ``,
    `Honesty rules: calibrate confidence honestly. confirmed only if you traced it`,
    `end to end. Empty findings array if the slice is clean. Never invent a finding.`,
    `Redact any real secret. ${check.category === "legal" ? "This is NOT legal advice; flag and draft, never certify." : ""}`,
  ].join("\n");
}

function reportable(f) {
  return f && f.title && f.evidence && typeof f.confidence === "number";
}

function dedup(findings) {
  const byKey = new Map();
  for (const f of findings) {
    const key = f.fingerprint || `${f.evidence?.path || ""}:${f.category}:${(f.title || "").slice(0, 40)}`;
    const prev = byKey.get(key);
    if (!prev || (f.confidence || 0) > (prev.confidence || 0)) byKey.set(key, f);
  }
  return [...byKey.values()].sort((a, b) => sev(b) - sev(a) || (b.confidence || 0) - (a.confidence || 0));
}

function sev(f) {
  return { critical: 5, high: 4, medium: 3, low: 2, informational: 1 }[f.severity] || 0;
}

async function askCountry(ci) {
  if (ci || !process.stdin.isTTY) {
    console.error("soteria: no --country given and not interactive; skipping legal checks.");
    return null;
  }
  const rl = createInterface({ input: process.stdin, output: process.stderr });
  const ans = await rl.question("Which country are your users in? (e.g. IN, US): ");
  rl.close();
  return (ans || "").trim().toUpperCase() || null;
}

// Tiny promise pool so we never run more than `n` agents at once.
async function pool(items, n, fn) {
  const out = [];
  let i = 0;
  const workers = Array.from({ length: Math.min(n, items.length) }, async () => {
    while (i < items.length) {
      const idx = i++;
      out[idx] = await fn(items[idx]);
    }
  });
  await Promise.all(workers);
  return out;
}

function truncate(s, n) {
  return s.length > n ? s.slice(0, n) + "\n... [truncated]" : s;
}

function safeLoad(rel) {
  try {
    return loadAsset(rel);
  } catch {
    return "(knowledge base file not found: " + rel + ")";
  }
}
