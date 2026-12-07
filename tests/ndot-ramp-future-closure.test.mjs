#!/usr/bin/env node
// Port of the i80pass fix for Gus ALERT issue 15 (Dec 6, 2026; run:
// node tests/ndot-ramp-future-closure.test.mjs). The corridor verdict
// read CLOSED for any I-15 event flagged isFullClosure or typed as a
// closure, including one closed ramp and future work.
// lib/ndot.js imports "./caltrans" without an extension (Next resolves
// it, plain node does not), so the test lifts the functions out of the
// source, as the other tests here do.
import { readFileSync } from "node:fs";
const src = readFileSync(new URL("../lib/ndot.js", import.meta.url), "utf8");
const a = src.indexOf("export function isFullClosure(");
const b = src.indexOf("export function cleanEvent(");
if (a < 0 || b < 0 || !src.includes("myEvents.some(eventClosesRoad)")) { console.log("FAIL the corridor verdict does not use eventClosesRoad"); process.exit(1); }
const { eventClosesRoad, isFullClosure } = Function(`${src.slice(a, b).replace(/^export /gm, "")}; return { eventClosesRoad, isFullClosure };`)();
const ev = (o) => ({ EventType: "Construction", EventSubType: "", Description: "", Comment: "", IsFullClosure: true, ...o });
const cases = [
  ["on-ramp closed", ev({ Description: "On-ramp from Tropicana Ave to I-15 Northbound closed with a detour." }), false],
  ["ramps night closure", ev({ Description: "Sahara Ave on/off ramps intermittently closed 9:00 PM to 5:00 AM." }), false],
  ["future type", ev({ EventType: "Future Construction Closure", Description: "Future Construction Closure on I-15 at Blue Diamond Rd." }), false],
  ["mainline crash", ev({ Description: "I-15 Southbound closed at Primm due to a crash." }), true],
  ["full closure with off-ramp detour", ev({ Description: "Full closure on I-15 Northbound at Mesquite due to a crash. Traffic diverted onto the off-ramp." }), true],
  ["ramp named, all lanes closed", ev({ Description: "Ramp traffic diverted; all lanes closed on I-15 near Jean." }), true],
  ["closure type, flag missing, mainline", ev({ EventType: "Closures", IsFullClosure: false, Description: "I-15 closed in both directions near Jean." }), true],
];
let fails = 0;
for (const [name, e, want] of cases) {
  const got = eventClosesRoad(e);
  console.log(`${got === want ? "PASS" : "FAIL"} ${name}`);
  if (got !== want) fails++;
}
if (!isFullClosure(cases[0][1])) { console.log("FAIL the display label changed"); fails++; }
process.exit(fails ? 1 : 0);
