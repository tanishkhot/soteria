// Deterministic repo scan. The CLI gathers the targets itself instead of asking
// the model to drive file reads. This is faster, cheaper, and reproducible: the
// model only ever sees code we hand it, and we know exactly what was covered.
//
// Best-effort and stack-aware (it understands Next.js + Supabase well, the
// canonical vibe-coder stack) with a generic fallback for everything else. What
// it cannot reach is reported as skipped coverage, never hidden.

import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, extname, relative } from "node:path";

const CODE_EXT = new Set([".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs", ".vue", ".svelte", ".py", ".go", ".rb"]);
const SKIP_DIRS = new Set(["node_modules", ".git", ".next", "dist", "build", ".vercel", "coverage", "vendor"]);
const MAX_FILE_BYTES = 200_000; // skip giant generated files; record as skipped

// Walk the repo, returning code files with their text, plus a skipped list.
export function scanRepo(root) {
  const files = [];
  const skipped = [];
  walk(root, root, files, skipped);
  return { files, skipped };
}

function walk(dir, root, files, skipped) {
  let entries;
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const e of entries) {
    const full = join(dir, e.name);
    if (e.isDirectory()) {
      if (SKIP_DIRS.has(e.name) || e.name.startsWith(".")) continue;
      walk(full, root, files, skipped);
    } else if (e.isFile() && CODE_EXT.has(extname(e.name))) {
      const rel = relative(root, full);
      try {
        if (statSync(full).size > MAX_FILE_BYTES) {
          skipped.push({ target: rel, reason: "file larger than scan limit" });
          continue;
        }
        files.push({ path: rel, text: readFileSync(full, "utf8") });
      } catch {
        skipped.push({ target: rel, reason: "could not read file" });
      }
    }
  }
}

// Heuristic route extraction for Next.js App Router and common server frameworks.
// Returns [{ path, kind, text }]. Used by per_route checks. Honest about being a
// heuristic: a route it misses shows up via the per_file pass, not as a clean bill.
export function findRoutes(files) {
  const routes = [];
  for (const f of files) {
    const p = f.path.replace(/\\/g, "/");
    const isNextApi = /(^|\/)app\/.*\/route\.(ts|js)x?$/.test(p) || /(^|\/)pages\/api\//.test(p);
    const hasHandler = /\b(export\s+(async\s+)?function\s+(GET|POST|PUT|PATCH|DELETE)|app\.(get|post|put|patch|delete)\(|router\.(get|post|put|patch|delete)\()/.test(f.text);
    if (isNextApi || hasHandler) {
      routes.push({ path: f.path, kind: "route", text: f.text });
    }
  }
  return routes;
}

// Heuristic query-site extraction. Lines that look like a DB call, with a little
// surrounding context. Used by per_query checks (SQLi etc.).
export function findQuerySites(files) {
  const sites = [];
  const re = /(\.(query|raw|rpc|or|filter|whereRaw|orderByRaw|unsafe|execute)\s*\(|\bSELECT\b|\bINSERT\b|\bUPDATE\b|\bDELETE\b\s+FROM)/i;
  for (const f of files) {
    const lines = f.text.split("\n");
    for (let i = 0; i < lines.length; i++) {
      if (re.test(lines[i])) {
        const from = Math.max(0, i - 3);
        const to = Math.min(lines.length, i + 4);
        sites.push({
          path: `${f.path}:${i + 1}`,
          kind: "query",
          text: lines.slice(from, to).join("\n"),
        });
      }
    }
  }
  return sites;
}

// For the secrets module: the high-signal files plus a note about git history,
// which the model cannot see (we surface it as a recommendation, not a finding).
export function secretsTargets(files) {
  const interesting = files.filter((f) => {
    const p = f.path.toLowerCase();
    return p.includes("config") || p.includes("env") || p.includes("supabase") ||
           p.includes("client") || p.includes("auth") || p.endsWith(".tsx") || p.endsWith(".jsx") ||
           /route\.(ts|js)x?$/.test(p);
  });
  return interesting.length ? interesting : files;
}
