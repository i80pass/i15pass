// Dec 10, 2026 (Tracy's yes, S-602 item 1; C-703): the Stateline sample
// board stays hidden until real numbers connect. Every sample reading,
// the sample "I-15 Open" status, the "flowing, no backup" line, the
// mockup cameras and the alert form that sends nothing must sit inside
// a SHOW_SAMPLE_BOARD gate, and that gate must be off. The FAQ the page
// shows (and its schema) must not point at the hidden board.
import { readFileSync } from "node:fs";

let failed = 0;
const check = (ok, name) => { console.log((ok ? "PASS " : "FAIL ") + name); if (!ok) failed++; };

const src = readFileSync(new URL("../components/StatelineBoard.js", import.meta.url), "utf8");
const faqs = readFileSync(new URL("../lib/stateline-faqs.js", import.meta.url), "utf8");

check(/export const SHOW_SAMPLE_BOARD = false;/.test(src), "sample board gate exists and is off");

// Ranges of source inside "SHOW_SAMPLE_BOARD && (" or "SHOW_SAMPLE_BOARD ? (" groups.
const ranges = [];
const re = /SHOW_SAMPLE_BOARD (?:&&|\?) \(/g;
let m;
while ((m = re.exec(src))) {
  let i = m.index + m[0].length, depth = 1;
  while (i < src.length && depth > 0) { if (src[i] === "(") depth++; else if (src[i] === ")") depth--; i++; }
  ranges.push([m.index, i]);
}
const gated = (needle) => {
  let at = src.indexOf(needle), seen = 0;
  while (at !== -1) {
    seen++;
    if (!ranges.some(([a, b]) => at > a && at < b)) return false;
    at = src.indexOf(needle, at + 1);
  }
  return seen > 0;
};
for (const needle of [
  "Mockup readings · sample numbers",
  "tap for a new sample",
  "{c.otherDir}",
  "Stateline backup reader board",
  'aria-label="Key numbers"',
  'aria-label="Speed by stretch of road"',
  "Preview the board:",
  "Cameras, In Drive Order",
  "{c.adviceLed}",
  "Readings Log",
  "onSubmit={onAlertSubmit}",
  "Mockup readings: every number",
]) check(gated(needle), "hidden behind the gate: " + needle);

check(/STATELINE_FAQS\.map\(/.test(src), "module renders the same FAQ list the schema reads");
check(!/board|chart|sample|mockup|switch/i.test(faqs.replace(/^\/\/.*$/gm, "")), "no FAQ answer points at the hidden board");
check(!/[–—]/.test(src + faqs), "no em or en dash");

if (failed) { console.log(failed + " failed"); process.exit(1); }
console.log("all passed");
