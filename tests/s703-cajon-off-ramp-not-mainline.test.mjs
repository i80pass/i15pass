#!/usr/bin/env node
// S-703 (Dec 11, 2026; run: node tests/s703-cajon-off-ramp-not-mainline.test.mjs).
// Live 10:42 AM PT: i15pass.com/cajon-pass showed CLOSED, "northbound side
// fully closed", from Caltrans District 8 LCS record
// T15BA-0001-2026-12-11-10:15:00: facility Off Ramp, typeOfClosure Full,
// Emergency Work, lanesClosed All, totalExistingLanes 1, I-15 postmile
// R20.950 at both ends, Route 15 to Cleghorn Rd, northbound. One off ramp,
// not the I-15 mainline. A ramp facility must not drive the corridor
// verdict; a mainline or blank facility full closure still must.
import { readFileSync } from "node:fs";
const src = readFileSync(new URL("../lib/caltrans.js", import.meta.url), "utf8");
const ndot = readFileSync(new URL("../lib/ndot.js", import.meta.url), "utf8");
let fails = 0;
const check = (name, ok) => { console.log(`${ok ? "PASS" : "FAIL"} ${name}`); if (!ok) fails++; };

const slice = (s, a, b) => s.slice(s.indexOf(a), s.indexOf(b)).replace(/^export /gm, "");
let fns = {};
try {
  fns = Function(
    `${slice(src, "export function cleanText(", "function inBbox(")}
     ${slice(src, "function closureRecords(", "// ---- Corridor status roll-up")}
     return { closureRecords, closureEvent };`
  )();
} catch (e) { console.log(`FAIL load: ${e.message}`); fails++; }
let nd = {};
try {
  nd = Function(
    `const cleanText = (v) => String(v ?? "").trim();
     ${slice(ndot, "export function isFullClosure(", "// ---- Posted restrictions")}
     return { cleanEvent };`
  )();
} catch (e) { console.log(`FAIL load ndot: ${e.message}`); fails++; }

const record = (facility) => ({
  lcs: {
    location: {
      travelFlowDirection: "North",
      begin: { beginRoute: "I-15", beginLocationName: "Route 15", beginLatitude: "34.27", beginLongitude: "-117.46" },
      end: { endRoute: "I-15", endLocationName: "Cleghorn Rd", endLatitude: "34.27", endLongitude: "-117.46" },
    },
    closure: {
      closureID: "T15BA-0001",
      facility,
      typeOfClosure: "Full",
      typeOfWork: "Emergency Work",
      lanesClosed: "All",
      totalExistingLanes: "1",
      closureTimestamp: { closureStartEpoch: "0", closureEndEpoch: "0", isClosureEndIndefinite: "true" },
    },
  },
  recordTimestamp: { recordEpoch: "0" },
});

const { closureRecords, closureEvent } = fns;
if (typeof closureEvent === "function") {
  const [ramp] = closureRecords([record("Off Ramp")]).map(closureEvent);
  check("Off Ramp full record is not a full closure", ramp.IsFullClosure === false);
  check("Off Ramp record cannot close the corridor (events.some)", [ramp].some((e) => e.IsFullClosure) === false);
  check("Off Ramp record is still listed as a ramp closure", ramp.EventType === "Ramp Closure" && /^Off Ramp closed/.test(ramp.Comment));
  check("Off Ramp comment no longer says all lanes are closed", !/all lanes/i.test(ramp.Comment));
  check("On Ramp full record is not a full closure", closureRecords([record("On Ramp")]).map(closureEvent)[0].IsFullClosure === false);
  check("Mainline full record still closes", closureRecords([record("Mainline")]).map(closureEvent)[0].IsFullClosure === true);
  check("blank facility full record still closes (unsure reads CLOSED)", closureRecords([record("")]).map(closureEvent)[0].IsFullClosure === true);
  check("missing facility full record still closes", closureRecords([record(undefined)]).map(closureEvent)[0].IsFullClosure === true);
  check("unknown facility full record still closes", closureRecords([record("Collector Distributor")]).map(closureEvent)[0].IsFullClosure === true);
  check("Mainline record keeps the all lanes wording", /^All lanes are closed/.test(closureRecords([record("Mainline")]).map(closureEvent)[0].Comment));
  if (typeof nd.cleanEvent === "function") {
    const shown = nd.cleanEvent(ramp);
    check("ramp event shows RAMP OR FACILITY CLOSURE, not FULL CLOSURE", shown.closureLabel === "RAMP OR FACILITY CLOSURE" && shown.fullClosure === false);
  }
}
check("verdict still comes from IsFullClosure on Caltrans events", /const closed = events\.some\(\(e\) => e\.IsFullClosure\)/.test(src));
console.log(fails ? `${fails} FAILED` : "all passed");
process.exit(fails ? 1 : 0);
