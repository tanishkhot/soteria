#!/usr/bin/env node
// Soteria installer. `npm install soteria` runs this (postinstall), or run it by
// hand with `soteria install`. It copies the Soteria skill, the slash commands,
// and the knowledge base into your Claude Code config so that a new Claude session
// has /audit, /security, /legal, and /secrets available.
//
// No dependencies. No network. It only writes under ~/.claude/. Reversible with
// `soteria uninstall`.

import { cpSync, mkdirSync, rmSync, existsSync, readdirSync, copyFileSync } from "node:fs";
import { homedir } from "node:os";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const PKG = join(dirname(fileURLToPath(import.meta.url)), "..");
const CLAUDE = join(homedir(), ".claude");
// The orchestration + knowledge base live in a plain support dir, NOT under
// ~/.claude/skills, on purpose: it should not register as a slash command and
// collide with the /soteria command. The commands load it by path.
const SKILL_DIR = join(CLAUDE, "soteria");
const LEGACY_SKILL_DIR = join(CLAUDE, "skills", "soteria"); // removed on install/uninstall
const CMD_DIR = join(CLAUDE, "commands");

// The knowledge base and orchestration assets the skill needs at runtime.
const ASSETS = ["harness", "agents", "security", "legalities"];
const COMMANDS = ["soteria.md", "soteria-security.md", "soteria-legal.md", "soteria-secrets.md"];
// Names from earlier versions, removed on install/uninstall so an upgrade does not
// leave orphaned commands behind: the 0.2.0 generic names, and soteria-audit (now
// folded into the single /soteria full audit).
const LEGACY_COMMANDS = ["audit.md", "security.md", "legal.md", "secrets.md", "soteria-audit.md"];

function install() {
  // Migrate away from the old ~/.claude/skills/soteria location if present.
  if (existsSync(LEGACY_SKILL_DIR)) rmSync(LEGACY_SKILL_DIR, { recursive: true, force: true });

  mkdirSync(SKILL_DIR, { recursive: true });
  mkdirSync(CMD_DIR, { recursive: true });

  // The orchestration file itself.
  copyFileSync(join(PKG, "claude", "soteria", "SKILL.md"), join(SKILL_DIR, "SKILL.md"));

  // The assets next to it, so the skill can read them at ~/.claude/skills/soteria/<asset>.
  for (const a of ASSETS) {
    cpSync(join(PKG, a), join(SKILL_DIR, a), { recursive: true });
  }

  // Remove any legacy generic-named commands from a previous version.
  for (const c of LEGACY_COMMANDS) {
    const p = join(CMD_DIR, c);
    if (existsSync(p)) rmSync(p, { force: true });
  }

  // The slash commands.
  for (const c of COMMANDS) {
    copyFileSync(join(PKG, "claude", "commands", c), join(CMD_DIR, c));
  }

  console.log("Soteria installed into " + CLAUDE);
  console.log("  files:    " + SKILL_DIR);
  console.log("  commands: " + COMMANDS.map((c) => "/" + c.replace(/\.md$/, "")).join("  "));
  console.log("");
  console.log("Open a new Claude Code session in a repo and run /soteria for the full");
  console.log("audit (or /soteria-security, /soteria-legal, /soteria-secrets for one area).");
  console.log("Soteria reports with calibrated confidence, never fakes a finding, and keeps");
  console.log("fixes on a local branch. Legal output is not legal advice.");
}

function uninstall() {
  rmSync(SKILL_DIR, { recursive: true, force: true });
  rmSync(LEGACY_SKILL_DIR, { recursive: true, force: true });
  for (const c of [...COMMANDS, ...LEGACY_COMMANDS]) {
    const p = join(CMD_DIR, c);
    if (existsSync(p)) rmSync(p, { force: true });
  }
  console.log("Soteria removed from " + CLAUDE);
}

function status() {
  const skill = existsSync(join(SKILL_DIR, "SKILL.md"));
  const cmds = existsSync(CMD_DIR) ? readdirSync(CMD_DIR).filter((f) => COMMANDS.includes(f)) : [];
  console.log("orchestration installed: " + (skill ? "yes" : "no") + " (" + SKILL_DIR + ")");
  console.log("commands installed: " + (cmds.length ? cmds.map((c) => "/" + c.replace(/\.md$/, "")).join("  ") : "none"));
}

const cmd = process.argv[2] || "install";
try {
  if (cmd === "install" || cmd === "--postinstall") install();
  else if (cmd === "uninstall") uninstall();
  else if (cmd === "status") status();
  else if (cmd === "help" || cmd === "--help" || cmd === "-h") {
    console.log("soteria install | uninstall | status\n\nInstalls the Soteria /audit, /security, /legal, /secrets commands into Claude Code.");
  } else {
    console.log("Unknown command: " + cmd + "\nTry: soteria install | uninstall | status");
    process.exit(2);
  }
} catch (err) {
  // Best-effort on postinstall: never fail the npm install over this.
  console.error("soteria: install step could not complete: " + (err && err.message ? err.message : err));
  console.error("Run `soteria install` by hand once npm finishes.");
  if (cmd !== "--postinstall") process.exit(1);
}
