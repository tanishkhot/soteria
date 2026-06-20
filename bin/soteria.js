#!/usr/bin/env node
// Soteria CLI entrypoint. Thin shim so `npx soteria` works; all logic is in src/.
import { run } from "../src/cli.js";

run(process.argv.slice(2)).catch((err) => {
  console.error("soteria: " + (err && err.message ? err.message : String(err)));
  process.exit(1);
});
