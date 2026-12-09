#!/usr/bin/env node
// SPEED (Dec 8, 2026; run: node tests/camera-grid-lead-eager.test.mjs).
// Gus weekly speed (#19, Dec 7): /cajon-pass LCP 5.35 s, score 77. The
// largest element is the first camera still in components/CameraGrid.js,
// which carried loading="lazy" like every other still, so the browser held
// the request until layout. Fails before: every still is lazy and none
// asks for high priority. Passes after: exactly the first still is eager
// with fetchPriority high, and every other still stays lazy.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = readFileSync(join(root, "components", "CameraGrid.js"), "utf8");
let failures = 0;
const check = (n, ok) => { console.log(`${ok ? "PASS" : "FAIL"} ${n}`); if (!ok) failures++; };
check("no still is lazy unconditionally", !/<img[^>]*\bloading="lazy"/.test(src));
check("the lead still loads eager, the rest lazy", /loading=\{lead \? "eager" : "lazy"\}/.test(src));
check("the lead still asks for high priority", /fetchPriority=\{lead \? "high" : undefined\}/.test(src));
check("lead is the first still across all cameras and views", /let shown = 0;/.test(src) && /const lead = shown\+\+ === 0;/.test(src));
check("still keeps its fixed 320 by 240 box (no layout shift)", /width="320" height="240"/.test(src));
if (failures) { console.log(`${failures} failing`); process.exit(1); }
console.log("all pass");
