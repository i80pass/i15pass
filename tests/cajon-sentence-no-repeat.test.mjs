#!/usr/bin/env node
// Cajon Pass open sentence (run: node tests/cajon-sentence-no-repeat.test.mjs).
// Scout B-145 (Dec 5, 2026, S-225): the open Cajon verdict read
// "Caltrans posts for the pass: No chain controls are in effect at
// this time.. No chain controls are in effect on this corridor right
// now." The posted R-0 line already says it, so the sentence doubled
// the claim and the period. The verdict itself is unchanged.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
// lib/caltrans.js imports a JSON snapshot that plain node cannot load,
// so the pure sentence function is lifted from the source and run alone.
const src = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "lib", "caltrans.js"), "utf8");
const start = src.indexOf("export function caltransStatusSentence");
const end = src.indexOf("\n}\n", start) + 3;
const caltransStatusSentence = new Function(src.slice(start, end).replace("export function", "return function").replace(/^return function caltransStatusSentence/, "return function caltransStatusSentence"))();

let failures = 0;
function check(name, ok, detail) {
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${ok ? "" : `: ${detail}`}`);
  if (!ok) failures++;
}
const corridor = { name: "Cajon Pass" };
const base = { live: true, closed: false, closedDirections: [], traction: { inEffect: false } };

const r0 = caltransStatusSentence(corridor, { ...base, segments: [{ statusText: "No chain controls are in effect at this time." }] });
check("no double period", !r0.includes(".."), r0);
check("no chain claim said once", (r0.match(/No chain controls/gi) || []).length === 1, r0);
check("still says open", r0.startsWith("Cajon Pass is open."), r0);

const none = caltransStatusSentence(corridor, { ...base, segments: [] });
check("no posting still states no chain controls", /No chain controls are in effect/.test(none), none);

const chains = caltransStatusSentence(corridor, { ...base, traction: { inEffect: true }, segments: [{ statusText: "R-2 Chains required" }] });
check("chain posting keeps the chain sentence", /Chain controls are in effect/.test(chains) && !chains.includes(".."), chains);

const closed = caltransStatusSentence(corridor, { ...base, closed: true, segments: [{ statusText: "No chain controls are in effect at this time." }] });
check("closed sentence has no double period", !closed.includes(".."), closed);

if (failures) { console.log(`${failures} failing`); process.exit(1); }
console.log("all pass");
