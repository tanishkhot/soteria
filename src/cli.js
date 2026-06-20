// Argument parsing and command dispatch. Keep this layer dumb: parse, validate,
// hand off to the orchestrator. No model calls or file scanning here.

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { runAudit } from "./orchestrator.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const pkg = JSON.parse(readFileSync(join(__dirname, "..", "package.json"), "utf8"));

const MODULES = ["security", "legal", "secrets", "audit"];

const HELP = `soteria ${pkg.version}
Open-source security and legal audit for vibe-coded apps.

Usage:
  npx soteria <command> [path] [options]

Commands:
  security    Full security audit (access control, injection, secrets, auth, config, ...)
  legal       Jurisdiction-aware privacy/compliance audit and policy drafting
  secrets     Fast standalone secret scan (leaked keys in code, git history, frontend)
  audit       Run every module
  help        Show this help

Options:
  --path <dir>        Repo to audit (default: current directory)
  --country <code>    Jurisdiction for the legal module (e.g. IN, US). Asked if omitted.
  --depth <level>     shallow | default | deep   (default: default)
  --ci                CI mode: machine-readable output, exit non-zero on findings
  --json              Write the full findings as JSON to soteria-report.json
  --version           Print version

Honesty: Soteria reports with calibrated confidence and never invents a finding.
It flags and drafts; it does not certify. It is a sharp second pair of eyes, not
a guarantee. Legal output is not legal advice. See README.

Setup: set ANTHROPIC_API_KEY in your environment. Each run spends tokens.`;

export async function run(argv) {
  const args = parse(argv);

  if (args.version) {
    console.log(pkg.version);
    return;
  }
  const command = args._[0];
  if (!command || command === "help" || args.help) {
    console.log(HELP);
    return;
  }
  if (!MODULES.includes(command)) {
    console.error(`Unknown command: ${command}\n`);
    console.log(HELP);
    process.exit(2);
  }

  const result = await runAudit({
    module: command,
    path: args.path || args._[1] || process.cwd(),
    country: args.country || null,
    depth: args.depth || "default",
    ci: !!args.ci,
    json: !!args.json,
  });

  // CI gate: any confirmed/likely finding at medium+ fails the run.
  if (args.ci) {
    const blocking = result.findings.filter(
      (f) => ["critical", "high", "medium"].includes(f.severity) &&
             ["confirmed", "likely"].includes(f.claim_status)
    );
    if (blocking.length > 0) process.exit(1);
  }
}

// Minimal flag parser. Avoids a dependency for something this small.
function parse(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--ci") out.ci = true;
    else if (a === "--json") out.json = true;
    else if (a === "--help" || a === "-h") out.help = true;
    else if (a === "--version" || a === "-v") out.version = true;
    else if (a === "--path") out.path = argv[++i];
    else if (a === "--country") out.country = (argv[++i] || "").toUpperCase();
    else if (a === "--depth") out.depth = argv[++i];
    else if (a.startsWith("--")) { /* ignore unknown flags rather than crash */ }
    else out._.push(a);
  }
  return out;
}
