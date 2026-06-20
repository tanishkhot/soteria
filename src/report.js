// Render the audit result to the terminal. Honest by construction: every finding
// shows its confidence and claim status, the summary never rounds up, and the
// coverage footer says what was not looked at.

const SEV_ORDER = ["critical", "high", "medium", "low", "informational"];

export function renderReport(out) {
  const { findings, coverage, module, country } = out;
  const line = "-".repeat(64);

  console.log("\n" + line);
  console.log(`SOTERIA ${module.toUpperCase()} REPORT`);
  console.log(line);

  if (findings.length === 0) {
    console.log("No findings in what was scanned. That is a real result, not a pass.");
    console.log("Soteria only reports what it can ground; see coverage below.");
    printCoverage(coverage);
    return;
  }

  const counts = {};
  for (const f of findings) counts[f.severity] = (counts[f.severity] || 0) + 1;
  const summary = SEV_ORDER.filter((s) => counts[s]).map((s) => `${counts[s]} ${s}`).join(", ");
  console.log(`${findings.length} finding(s): ${summary}`);
  if (module === "legal" || findings.some((f) => f.category === "legal")) {
    console.log(`Jurisdiction: ${country || "unspecified"}. NOT LEGAL ADVICE: flags and drafts only.`);
  }
  console.log("");

  for (const f of findings) {
    const tag = `[${f.severity}] confidence ${f.confidence}/10 (${f.claim_status})`;
    console.log(`* ${f.title}`);
    console.log(`  ${tag}  ${f.evidence?.path || ""}`);
    if (f.evidence?.explanation) console.log(`  ${f.evidence.explanation}`);
    if (f.fix?.summary) console.log(`  fix: ${f.fix.summary}${f.fix.can_autofix ? " (autofixable)" : ""}`);
    if (f.false_positive_guard) console.log(`  could be wrong if: ${f.false_positive_guard}`);
    console.log("");
  }

  printCoverage(coverage);
}

function printCoverage(coverage) {
  const scanned = coverage?.scanned?.length || 0;
  const skipped = coverage?.skipped || [];
  console.log("-".repeat(64));
  console.log(`Coverage: ${scanned} file(s) scanned, ${skipped.length} target(s) skipped.`);
  if (skipped.length) {
    for (const s of skipped.slice(0, 10)) console.log(`  skipped ${s.target}: ${s.reason}`);
    if (skipped.length > 10) console.log(`  ... and ${skipped.length - 10} more`);
  }
  console.log("Soteria is a second pair of eyes, not a guarantee. Have a human confirm what matters.");
}
