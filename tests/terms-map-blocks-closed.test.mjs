#!/usr/bin/env node
// Each LEGAL_* section list on /terms is its own closed JSX block (CONTENT,
// Dec 8, 2026). The staged Dec 8 PARITY patch opened LEGAL_LEAD.map and
// started LEGAL_MIDDLE.map inside it on 3 sites; the text tests passed and
// next build failed. This checks that every {LEGAL_X.map( block closes its
// inner body map and its own map before the next block or heading starts.
// Run: node tests/terms-map-blocks-closed.test.mjs

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = readFileSync(join(root, "app/terms/page.js"), "utf8");
let fail = 0;
const starts = [...src.matchAll(/\{LEGAL_[A-Z]+\.map\(/g)].map((m) => m.index);
if (starts.length !== 3) { console.error(`FAIL expected 3 LEGAL map blocks, found ${starts.length}`); fail++; }
starts.forEach((at, k) => {
  const name = src.slice(at + 1, src.indexOf(".", at));
  // The block's inner body map and its own map each end with "))}".
  const first = src.indexOf("))}", at);
  const second = first < 0 ? -1 : src.indexOf("))}", first + 3);
  const next = k + 1 < starts.length ? starts[k + 1] : Infinity;
  if (second < 0 || second > next) { console.error(`FAIL ${name}: the next LEGAL block starts inside this one`); fail++; }
  else console.log(`ok ${name} block closed`);
});
if (fail) process.exit(1);
console.log("PASS terms map blocks closed");
