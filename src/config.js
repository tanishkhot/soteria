// Static config: where the harness assets live and which registry checks each
// module runs. The assets (registry, schema, personas, knowledge base) are the
// same ones the project ships; the CLI just loads them.

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
export const ROOT = join(__dirname, "..");

export function loadRegistry() {
  return JSON.parse(readFileSync(join(ROOT, "harness", "registry.json"), "utf8"));
}

export function loadFindingSchema() {
  return JSON.parse(readFileSync(join(ROOT, "harness", "finding.schema.json"), "utf8"));
}

// Read an asset (persona prompt, knowledge-base file) by its repo-relative path,
// the same path strings used inside registry.json (e.g. "security/injection.md").
export function loadAsset(relPath) {
  return readFileSync(join(ROOT, relPath), "utf8");
}

// Which registry checks belong to each CLI module. 'audit' runs everything.
// Categories come straight from the registry so this never drifts out of sync.
export function checksForModule(registry, module) {
  const all = registry.checks;
  if (module === "audit") return all;
  if (module === "legal") return all.filter((c) => c.category === "legal");
  if (module === "secrets") return all.filter((c) => c.category === "secrets");
  if (module === "security") {
    // Everything that is not legal. Secrets is part of a full security pass.
    return all.filter((c) => c.category !== "legal");
  }
  return [];
}
