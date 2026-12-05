#!/usr/bin/env node
// Fail closed (Dec 4, 2026, 9:43 PM run), same class as B-45 and the
// i5pass and i90live fix 426d880 and c7a07b5. (1) lib/schema.js
// roadConditionSchema published "RoadOpen" for a corridor whose read
// failed (live false), because "not closed" counted as open. (2)
// /closures said "No full closure is reported on any stretch of this
// corridor right now" when a stretch could not be read, since
// anyClosure only counts live rows.
// Run: node tests/schema-closures-fail-closed.test.mjs
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
let failures = 0;
function check(name, ok) { console.log(`${ok ? "PASS" : "FAIL"} ${name}`); if (!ok) failures++; }

const schemaSrc = readFileSync(join(root, "lib/schema.js"), "utf8");
const fnStart = schemaSrc.indexOf("export function roadConditionSchema");
const fnEnd = schemaSrc.indexOf("\n}\n", fnStart);
const fnSrc = schemaSrc.slice(fnStart, fnEnd + 2).replace("export function", "function");
const roadConditionSchema = new Function(`${fnSrc}; return roadConditionSchema;`)();
const corridor = { routeLabel: "I-15", name: "Test" };
const failed = roadConditionSchema(corridor, { live: false, closed: false });
check("failed read publishes no RoadOpen", !failed || failed.roadCondition !== "RoadOpen");
check("missing status publishes no RoadOpen", (() => { const r = roadConditionSchema(corridor, undefined); return !r || r.roadCondition !== "RoadOpen"; })());
check("live open read still RoadOpen", roadConditionSchema(corridor, { live: true, closed: false })?.roadCondition === "RoadOpen");
check("live closed read RoadClosed", roadConditionSchema(corridor, { live: true, closed: true })?.roadCondition === "RoadClosed");

const jsonld = readFileSync(join(root, "components/JsonLd.js"), "utf8");
check("JsonLd drops null blocks", /\.filter\(Boolean\)/.test(jsonld));

const closures = readFileSync(join(root, "app/closures/page.js"), "utf8");
check("closures: computes anyUnread from live flags", /anyUnread\s*=\s*rows\.some\(\(r\)\s*=>\s*!r\.status\.live\)/.test(closures));
const iUnread = closures.indexOf(": anyUnread");
const iClear = closures.indexOf("No full closure is reported on any stretch");
check("closures: all clear line only after the unread branch", iUnread > 0 && iClear > iUnread);

const dash = new RegExp("[" + String.fromCharCode(0x2013, 0x2014) + "]");
for (const f of ["lib/schema.js", "components/JsonLd.js", "app/closures/page.js"]) {
  check(`no em or en dash in ${f}`, !dash.test(readFileSync(join(root, f), "utf8")));
}
if (failures) { console.log(`${failures} failure(s)`); process.exit(1); }
console.log("all passed");
