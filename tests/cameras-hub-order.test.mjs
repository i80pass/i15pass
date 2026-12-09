#!/usr/bin/env node
// LAYOUT.md rule 2 (C-554), STYLE.md 9.2: on /cameras the status bar is
// followed by the cameras with nothing between. The intro paragraph sat
// between the bar and the camera grid; it now follows the grid, word for word.
// Run: node tests/cameras-hub-order.test.mjs

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
let failures = 0;
function check(name, ok, detail) {
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${ok ? "" : `: ${detail}`}`);
  if (!ok) failures++;
}
const s = readFileSync(join(root, "app", "cameras", "page.js"), "utf8");
const bar = s.indexOf("<StatusBanner");
const grid = s.indexOf("{cameras.map(");
const intro = s.indexOf("answer-first");
check("status bar before the grid", bar > -1 && grid > bar, "order");
check("intro paragraph kept", intro > -1, "deleted");
check("nothing between bar and cameras: intro after the grid", intro > grid, "intro sits between bar and cameras");
if (failures) {
  console.log(`${failures} failing`);
  process.exit(1);
}
console.log("all passing");
