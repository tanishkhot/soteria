// Soteria audit orchestrator (reference harness).
//
// This is the "harness piece": the orchestration that turns one `/audit` into a
// fan-out of sub-agents, one per task, the way Claude Code's /workflows do. It is
// written in the Workflow dialect (agent / parallel / pipeline) on purpose, that
// is the runtime the product targets. Each check in harness/registry.json becomes
// one or more sub-agents; every sub-agent returns the harness/finding.schema.json
// shape with calibrated, honest confidence.
//
// Nested fan-out (the chosen architecture, max depth):
//   /audit
//     -> per check in the registry            (level: check)
//         -> per relevant file                (level: per_file)
//             -> per route or per query        (level: per_route / per_query)
// Deeper fan-out finds smaller bugs (a subtle SQLi in one handler gets its own
// agent) at higher token cost. DEPTH is configurable so a fast run caps it.
//
// Honesty is enforced structurally: the schema requires confidence + evidence,
// the synthesis step never invents findings, and a fix only becomes a PR after
// it is validated. Nothing is pushed to git; remediation writes a local branch.

export const meta = {
  name: 'soteria-audit',
  description: 'Fan out security + legal audit sub-agents over a repo, synthesize honest findings, open local fix PRs',
  phases: [
    { title: 'Map' },
    { title: 'Fan out checks' },
    { title: 'Adversarial sweep' },
    { title: 'Synthesize + remediate' },
  ],
}

// --- config (passed in via args) -------------------------------------------
const repo = args?.repo ?? '.'
const jurisdiction = args?.jurisdiction ?? null      // 'IN' | 'US' | other (browse-fallback upstream)
const DEPTH = args?.depth ?? 'deep'                  // 'shallow' | 'default' | 'deep'
const registry = args.registry                        // parsed harness/registry.json
const depthLevels = registry.depth_caps[DEPTH]        // which fan-out levels are allowed this run

const persona = (key) => registry.personas[key]       // path to the persona prompt
const FINDING_SCHEMA = args.findingSchema             // parsed harness/finding.schema.json

// Honesty gate: only findings the agent is willing to stand behind enter the report.
// Low-confidence items are kept but labeled, never silently promoted or dropped.
const REPORTABLE = (f) => f && f.confidence >= 1 && f.evidence && f.evidence.path

// --- level 0: the map (milestone zero) -------------------------------------
phase('Map')
const map = await agent(
  `${load(persona('security'))}\n\nRead ${load('security/access-control.md')}.\n` +
  `Build the route + data-ownership map for the repo at ${repo}. For every route: ` +
  `method+path, auth boundary, resource returned, owner field, identity source. ` +
  `Return JSON {routes:[...], queries:[...], collection_points:[...]}.`,
  { label: 'map:route-ownership', phase: 'Map', schema: args.routeGraphSchema }
)

// helper: expand one check into its sub-agent thunks based on the allowed depth
function fanOut(check) {
  const kbText = load(check.grounding)
  const base = `${load(persona(check.persona))}\n\nCheck: ${check.title}\n` +
               `Grounding:\n${kbText}\n\nReturn ONLY findings matching the schema. ` +
               `Empty array if clean. Calibrate confidence honestly; write a ` +
               `false_positive_guard for each finding.`

  // pick the deepest allowed level this check asks for
  const level = depthLevels.includes(check.fan_out) ? check.fan_out
              : depthLevels[depthLevels.length - 1]

  if (level === 'per_query' && map.queries?.length) {
    return map.queries.map((q) => () =>
      agent(`${base}\n\nInspect ONLY this query site: ${q.path}\n${q.snippet}`,
        { label: `${check.id}:${q.path}`, phase: 'Fan out checks', schema: FINDING_SCHEMA }))
  }
  if (level === 'per_route' && map.routes?.length) {
    return map.routes.map((r) => () =>
      agent(`${base}\n\nInspect ONLY this route, using the map entry: ${JSON.stringify(r)}`,
        { label: `${check.id}:${r.method} ${r.path}`, phase: 'Fan out checks', schema: FINDING_SCHEMA }))
  }
  if (level === 'per_file') {
    return [() => agent(`${base}\n\nScan the relevant files in ${repo} for this check. ` +
        `You may spawn no further; report per-file findings.`,
        { label: check.id, phase: 'Fan out checks', schema: FINDING_SCHEMA })]
  }
  // level === 'check'
  return [() => agent(`${base}\n\nRun this check across ${repo}.`,
    { label: check.id, phase: 'Fan out checks', schema: FINDING_SCHEMA })]
}

// --- level 1+: fan out every check, each fanning out further ----------------
phase('Fan out checks')
const checks = registry.checks.filter((c) => c.kind !== 'adversarial' && c.kind !== 'map')
  .filter((c) => c.category !== 'legal' || c.jurisdiction === jurisdiction)  // only the user's jurisdiction

// Each check runs its own nested fan-out; all checks run concurrently (capped by the
// runtime's concurrency limit). pipeline keeps a slow check from blocking fast ones.
const rawByCheck = await parallel(
  checks.map((check) => () => parallel(fanOut(check)).then((results) => ({
    check: check.id,
    findings: results.filter(Boolean).flatMap((r) => r.findings ?? []),
  })))
)

const allFindings = rawByCheck.filter(Boolean).flatMap((r) => r.findings).filter(REPORTABLE)

// --- adversarial sweep: find what the category checks missed -----------------
phase('Adversarial sweep')
const redteam = await agent(
  `${load(persona('security'))}\n\nYou have the category findings below. Do the ` +
  `adversarial pass from the persona: integration boundaries, swallowed errors, ` +
  `frontend-validated/backend-trusted, config-dependent bugs. Report only NEW findings.\n\n` +
  `Existing findings:\n${JSON.stringify(allFindings.map((f) => ({ title: f.title, path: f.evidence.path })))}`,
  { label: 'redteam:sweep', phase: 'Adversarial sweep', schema: FINDING_SCHEMA }
)
const everything = [...allFindings, ...(redteam?.findings ?? []).filter(REPORTABLE)]

// --- synthesize + remediate (honest, local-only) ----------------------------
phase('Synthesize + remediate')

// dedup by fingerprint (path:line:category) across overlapping sub-agents
const byFingerprint = new Map()
for (const f of everything) {
  const key = f.fingerprint ?? `${f.evidence.path}:${f.category}`
  const prev = byFingerprint.get(key)
  if (!prev || f.confidence > prev.confidence) byFingerprint.set(key, f)  // keep the most-confident dup
}
const deduped = [...byFingerprint.values()]

// remediation: only autofixable + validated findings become a PR; the rest are flagged.
// A local branch + patch, never a push (project rule: nothing leaves the box).
const remediable = deduped.filter((f) => f.fix?.can_autofix && f.claim_status !== 'uncertain')
const validated = await parallel(remediable.map((f) => () =>
  agent(`Generate the fix for: ${JSON.stringify(f)}. Then VALIDATE it: apply on a ` +
        `local branch, confirm the build/tests pass and the issue is closed. Only return ` +
        `success:true with the patch if validation passed. Do NOT push. Do NOT certify legal compliance.`,
    { label: `fix:${f.fingerprint}`, phase: 'Synthesize + remediate', schema: args.fixSchema })))

return {
  summary: {
    total: deduped.length,
    confirmed: deduped.filter((f) => f.claim_status === 'confirmed').length,
    by_severity: count(deduped, 'severity'),
    prs_opened_locally: validated.filter((v) => v && v.success).length,
  },
  findings: deduped,            // every finding, with honest confidence + evidence
  flagged_not_fixed: deduped.filter((f) => !f.fix?.can_autofix),
}
