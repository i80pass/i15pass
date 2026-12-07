#!/usr/bin/env node
// C-449 I15-11 (Dec 7, 2026): a blank agency status printed "No special
// posting" on the segment lists, an all clear the agency never gave.
// Run: node tests/i15-11-blank-status-not-clear.test.mjs
import { readFileSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(join(root, p), "utf8");
let failures = 0;
const check = (n, ok, d = "") => { console.log(`${ok ? "PASS" : "FAIL"} ${n}${ok ? "" : `: ${d}`}`); if (!ok) failures++; };
for (const p of ["app/[slug]/page.js", "app/chains/page.js"]) {
  const s = read(p);
  check(`${p} never prints "No special posting"`, !/No special posting/.test(s));
  check(`${p} uses NO_STATUS_TEXT for a blank status`, /s\.statusText \|\| NO_STATUS_TEXT/.test(s));
}
let t = "";
try { t = (await import(pathToFileURL(join(root, "lib/segment-status-text.js")).href)).NO_STATUS_TEXT; } catch (e) { console.log(String(e)); }
check("the blank line says no status was given, not clear", /no status given/i.test(t || "") && !/clear|open|no special/i.test(t || ""), t);
check("no em or en dash", !/[–—]/.test(String(t)));
console.log(failures ? `\n${failures} check(s) failed` : "\nAll checks passed");
process.exit(failures ? 1 : 0);
