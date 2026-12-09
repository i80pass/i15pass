#!/usr/bin/env node
// Chain level and alert reads fail closed (Dec 4, 2026).
// 1. lib/caltrans.js chainLevel reads 0 from a status with no R level,
//    so a Cajon posting with a blank or reshaped status rendered OPEN
//    with "No chain controls are in effect". It must render live false.
// 2. lib/weather.js read NWS alerts through the Next data cache
//    (next revalidate), which re-serves the last entry while a refresh
//    fails. Alerts must be read with cache no-store.
// 3. /api/alerts returned alerts: [] from a list that is never read.
// Run: node tests/chain-alerts-fail-closed.test.mjs
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, join } from "node:path";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
let failures = 0;
function check(name, ok) { console.log(`${ok ? "PASS" : "FAIL"} ${name}`); if (!ok) failures++; }

// Load lib/caltrans.js without its JSON camera snapshot import.
const src = readFileSync(join(root, "lib/caltrans.js"), "utf8")
  .replace(/import snapshot from "\.\/caltrans-cameras\.json";/, "const snapshot = [];")
  // The copy runs from a temp folder: point the refresh ahead helper
  // (SPEED, Dec 9, 2026) at the real file.
  .replace(/from "\.\/refresh-ahead";/, `from ${JSON.stringify(pathToFileURL(join(root, "lib/refresh-ahead.js")).href)};`);
const cajon = { slug: "cajon-pass", bbox: { south: 34.19, north: 34.44, west: -117.5, east: -117.36 } };
const filler = (n) => Array.from({ length: n }, () => ({}));
function ccBody(status) {
  return { data: [...filler(25), { cc: { inService: "true",
    location: { route: "I-15", locationName: "Cajon Summit", latitude: "34.35", longitude: "-117.45" },
    statusData: { status, statusDescription: "posting", statusTimestamp: { statusDate: "2026-12-04", statusTime: "20:00:00" } } } }] };
}
async function statusFor(ccStatus) {
  const dir = mkdtempSync(join(tmpdir(), "caltrans-test-"));
  const file = join(dir, "caltrans.mjs");
  writeFileSync(file, src);
  const mod = await import(pathToFileURL(file).href + `?v=${Math.random()}`);
  globalThis.fetch = async (url) => ({ ok: true, json: async () =>
    String(url).includes("/cc/") ? ccBody(ccStatus) : { data: filler(200) } });
  return mod.getCaltransCorridorStatus(cajon);
}
const r0 = await statusFor("R-0");
check("R-0 posting: live true, no chains", r0.live === true && r0.traction.inEffect === false);
const r2 = await statusFor("R-2");
check("R-2 posting: live true, chains in effect", r2.live === true && r2.traction.inEffect === true);
const odd = await statusFor("CHAINS REQUIRED");
check("status without an R level: live false (no OPEN, no all clear chains line)", odd.live === false);
const blank = await statusFor("");
check("blank status: live false", blank.live === false);

const weather = readFileSync(join(root, "lib/weather.js"), "utf8");
const alertsFn = weather.slice(weather.indexOf("export async function getPointAlerts"));
check("NWS alerts fetch uses cache no-store", /cache:\s*"no-store"/.test(alertsFn));
check("NWS alerts fetch has no Next revalidate window", !/next:\s*\{\s*revalidate/.test(alertsFn));

const route = readFileSync(join(root, "app/api/alerts/route.js"), "utf8");
check("/api/alerts: no [] fallback for an unread list", !/\(alerts \|\| \[\]\)/.test(route));
check("/api/alerts: null when the list was not read", /alerts === null \? null/.test(route));

console.log(failures ? `${failures} FAILED` : "ALL PASS");
process.exit(failures ? 1 : 0);
