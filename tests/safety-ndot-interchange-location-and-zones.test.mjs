// C-449 I15-1 and I15-2 (Dec 7, 2026, CONTENT track safety fix).
// I15-1: a full closure located by an interchange or off-ramp read as a
// facility closure, so the bar read OPEN. I15-2: events at Primm, Sloan or
// Mesquite with no other keyword were zoned Las Vegas.
// Run: node tests/safety-ndot-interchange-location-and-zones.test.mjs
import { readFileSync } from "node:fs";
// lib/ndot.js imports extensionless files and JSON the Next.js way; this
// hook resolves both so plain node can load the real module.
import { register } from "node:module";
register("data:text/javascript," + encodeURIComponent(`
export async function resolve(spec, ctx, next) {
  try { return await next(spec, ctx); } catch (e) {
    if (/^\\.\\.?\\//.test(spec) && !/\\.(m?js|json)$/.test(spec)) return next(spec + ".js", ctx);
    throw e;
  }
}
export async function load(url, ctx, next) {
  if (url.endsWith(".json")) return next(url, { ...ctx, importAttributes: { type: "json" } });
  return next(url, ctx);
}`));
const { eventClosesRoad } = await import("../lib/ndot.js");
let fail = 0;
const check = (n, ok) => { console.log((ok ? "PASS " : "FAIL ") + n); if (!ok) fail++; };
const ev = (Description) => ({ IsFullClosure: true, EventType: "closures", EventSubType: "", Description, Comment: "" });
for (const d of [
  "Northbound I-15 at the Primm interchange closed due to crash.",
  "I-15 Southbound between the Sloan interchange and Jean is closed due to a crash",
  "Crash past the Jean off-ramp, freeway closed southbound",
]) check(`closes: ${d}`, eventClosesRoad(ev(d)) === true);
for (const d of [
  "I-15 northbound off-ramp at Primm Blvd is closed",
  "The Primm interchange ramps are closed for paving",
  "Rest area near Jean closed",
]) check(`facility only: ${d}`, eventClosesRoad(ev(d)) === false);

const src = readFileSync(new URL("../lib/ndot.js", import.meta.url), "utf8");
const at = src.indexOf("function zoneFor(");
const zoneFor = new Function(`${src.slice(at, src.indexOf("\n}\n", at) + 2)}\nreturn zoneFor;`)();
check("Primm Blvd is the Primm zone", zoneFor("I-15 Southbound at Primm Blvd, all lanes closed") === "primm-state-line");
check("Sloan is the Primm zone", zoneFor("I-15 northbound at Sloan Rd crash") === "primm-state-line");
check("State Line is the Primm zone", zoneFor("Queue at the state line") === "primm-state-line");
check("Mesquite is the Mesquite zone", zoneFor("I-15 at Mesquite Blvd closed") === "mesquite-virgin-river-gorge");
check("Moapa is the Mesquite zone", zoneFor("I-15 near Moapa closed") === "mesquite-virgin-river-gorge");
check("Las Vegas text stays Las Vegas", zoneFor("I-15 at Tropicana Ave crash") === "las-vegas");
process.exit(fail ? 1 : 0);
