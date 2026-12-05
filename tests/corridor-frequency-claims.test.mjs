#!/usr/bin/env node
// Unsourced frequency claims (Dec 5, 2026, 8:43 AM run, STYLE.md 2 and 4).
// lib/corridors-a.js said NDOT restrictions on the Las Vegas corridor "are
// usually crash or work lane closures", that I-15 there "closes fully only
// rarely, usually for a major crash", that the Sloan to Primm section "is
// open the great majority of the time" with closures "usually tied to" a
// crash or wind; lib/compare.js said Mountain Pass and Gorge slowdowns
// "are usually" one cause or another and answered "usually yes". No source
// in this repo backs any of them. Fails before, passes after.
// Run: node tests/corridor-frequency-claims.test.mjs
import { readFileSync } from "node:fs";
let failures = 0;
const check = (n, ok, d = "") => { console.log(`${ok ? "PASS" : "FAIL"} ${n}${ok ? "" : `: ${d}`}`); if (!ok) failures++; };
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const a = read("lib/corridors-a.js"), c = read("lib/compare.js");
for (const s of ["are usually crash or work lane closures", "closes fully only rarely", "great majority of the time", "usually tied to a major crash"]) check(`corridors-a: no "${s}"`, !a.includes(s));
for (const s of ["slowdowns are usually", "At Mountain Pass, usually yes"]) check(`compare: no "${s}"`, !c.includes(s));
if (failures) { console.log(`${failures} failed`); process.exit(1); }
console.log("all passed");
