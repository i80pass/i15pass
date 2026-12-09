#!/usr/bin/env node
// B-37 (Dec 5, 2026; PARITY port Dec 8, S-262 point 4): /terms carries every LEGAL.md section with the site
// and owner filled in, in the LEGAL.md order relative to the page's own
// sections, and governing law last. Run: node tests/terms-legal.test.mjs

import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
let failures = 0;
function check(name, ok, detail) {
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${ok ? "" : `: ${detail}`}`);
  if (!ok) failures++;
}

const libPath = join(root, "lib", "legal-terms.js");
check("lib/legal-terms.js exists", existsSync(libPath), "missing");
const page = readFileSync(join(root, "app", "terms", "page.js"), "utf8");
if (existsSync(libPath)) {
  const L = await import(pathToFileURL(libPath).href);
  const all = [...L.LEGAL_LEAD, ...L.LEGAL_MIDDLE, ...L.LEGAL_END];
  const want = ["Use this site at your own risk", "Not navigation or directions", "No warranty", "Limitation of liability", "Emergencies", "Tell us when something is wrong", "Governing law"];
  check("all seven LEGAL.md headings", JSON.stringify(all.map((s) => s.heading)) === JSON.stringify(want), JSON.stringify(all.map((s) => s.heading)));
  const text = JSON.stringify(all);
  check("site and owner filled in", !/\[SITE\]|\[OWNER\]/.test(text) && text.includes(L.LEGAL_SITE) && text.includes(L.LEGAL_OWNER), "placeholder left");
  check("owner is not a personal name", !/Tracy|Vickrey/.test(text), "personal name");
  check("Nevada law", text.includes("governed by the laws of the State of Nevada"), "missing");
  check("no dash characters", !/[\u2013\u2014]/.test(text + page), "dash found");
  for (const name of ["LEGAL_LEAD", "LEGAL_MIDDLE", "LEGAL_END"]) {
    check(`page renders ${name}`, new RegExp(`\\b${name}\\b`).test(page.replace(/^import.*$/gm, "")), "not rendered");
  }
  const at = (n) => page.replace(/^import.*$/gm, "").indexOf(n);
  check("order: lead, middle, end", at("LEGAL_LEAD") < at("LEGAL_MIDDLE") && at("LEGAL_MIDDLE") < at("LEGAL_END"), "out of order");
  check("one No warranty section only", !/>No warranty</.test(page), "page keeps its own No warranty heading");
  check("page date updated", /December 8, 2026/.test(page), "old date");
}
if (failures) {
  console.log(`${failures} failing`);
  process.exit(1);
}
console.log("all passing");
