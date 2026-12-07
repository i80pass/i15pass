#!/usr/bin/env node
// C-449 I15-9 and I15-10 (Dec 7, 2026; run: node tests/i15-9-10-scheduled-and-ramp-closures.test.mjs).
// I15-10: the future test was the type word only, so a closure typed
// "Closures" that starts tomorrow closed the corridor now (rule 2).
// I15-9: /closures, /live-feed and the corridor pages labelled ramp and
// scheduled closures FULL CLOSURE while the verdict read OPEN.
import { readFileSync } from "node:fs";
const src = readFileSync(new URL("../lib/ndot.js", import.meta.url), "utf8");
let fails = 0;
const check = (name, ok) => { console.log(`${ok ? "PASS" : "FAIL"} ${name}`); if (!ok) fails++; };
const a = src.indexOf("export function isFullClosure(");
const b = src.indexOf("export function cleanEvent(");
check("normalizeEventRecord keeps the start time", /StartSec:\s*parseNvDate\(r\.startDate\)/.test(src));
check("cleanEvent marks only closures in effect", /fullClosure:\s*eventClosesRoad\(e\)/.test(src));
let fns = {};
try {
  fns = Function(`${src.slice(a, b).replace(/^export /gm, "")}; return { eventClosesRoad, closureLabel };`)();
} catch { fns = {}; }
const { eventClosesRoad, closureLabel } = fns;
check("closureLabel exists", typeof closureLabel === "function");
const now = Math.floor(Date.UTC(2026, 11, 7, 12, 0) / 1000);
const ev = (o) => ({ EventType: "Closures", EventSubType: "", Description: "I-15 Southbound closed at Primm for bridge work.", Comment: "", IsFullClosure: true, StartSec: 0, ...o });
if (typeof eventClosesRoad === "function") {
  check("closure starting tomorrow does not close the road", eventClosesRoad(ev({ StartSec: now + 86400 }), now) === false);
  check("closure that started an hour ago closes the road", eventClosesRoad(ev({ StartSec: now - 3600 }), now) === true);
  check("closure with no readable start closes the road", eventClosesRoad(ev({}), now) === true);
  check("Future type whose start has passed closes the road", eventClosesRoad(ev({ EventType: "Future Construction Closure", StartSec: now - 60 }), now) === true);
  check("Future type with no start stays out", eventClosesRoad(ev({ EventType: "Future Construction Closure" }), now) === false);
  check("index from Array.some is ignored", [ev({})].some(eventClosesRoad) === true);
}
if (typeof closureLabel === "function") {
  check("scheduled label", closureLabel(ev({ StartSec: now + 86400 }), now) === "SCHEDULED CLOSURE, NOT YET IN EFFECT");
  check("ramp label", closureLabel(ev({ Description: "On-ramp from Tropicana Ave to I-15 Northbound closed." }), now) === "RAMP OR FACILITY CLOSURE");
  check("road closure label", closureLabel(ev({}), now) === "FULL CLOSURE");
  check("no label for a non closure", closureLabel(ev({ EventType: "Construction", IsFullClosure: false, Description: "Shoulder work." }), now) === null);
}
for (const p of ["app/[slug]/page.js", "app/live-feed/page.js"]) {
  const t = readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
  check(`${p} prints the closure label, not a blanket FULL CLOSURE`, !t.includes('e.fullClosure ? " : FULL CLOSURE"') && t.includes("e.closureLabel"));
}
console.log(fails ? `${fails} FAILED` : "all passed");
process.exit(fails ? 1 : 0);
