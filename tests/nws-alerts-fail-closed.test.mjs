#!/usr/bin/env node
// NWS alerts fail closed (B-81, Dec 4, 2026). getPointAlerts returned []
// on a failed api.weather.gov read, so /alerts printed "No active National
// Weather Service alerts ... right now" and the corridor and town pages
// showed no warning block, the same as a real quiet day. A failed read
// must return null and every caller must say the read failed. The NDOT
// alerts list is never read (getAlerts returns null), so /alerts must not
// say no Nevada 511 alerts are showing either.
// Run: node tests/nws-alerts-fail-closed.test.mjs
import { readFileSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, join } from "node:path";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
let failures = 0;
function check(name, ok) { console.log(`${ok ? "PASS" : "FAIL"} ${name}`); if (!ok) failures++; }

const { getPointAlerts } = await import(pathToFileURL(join(root, "lib/weather.js")).href);
globalThis.fetch = async () => ({ ok: false, status: 503, json: async () => ({}) });
check("HTTP 503 returns null, not []", (await getPointAlerts(36.1, -115.1)) === null);
globalThis.fetch = async () => { throw new Error("network down"); };
check("network error returns null, not []", (await getPointAlerts(36.1, -115.1)) === null);
globalThis.fetch = async () => ({ ok: true, json: async () => ({ title: "no features key" }) });
check("malformed body returns null", (await getPointAlerts(36.1, -115.1)) === null);
globalThis.fetch = async () => ({ ok: true, json: async () => ({ features: [] }) });
const empty = await getPointAlerts(36.1, -115.1);
check("successful empty read returns []", Array.isArray(empty) && empty.length === 0);
globalThis.fetch = async () => ({ ok: true, json: async () => ({ features: [{ properties: { event: "Flash Flood Warning", headline: "h" } }] }) });
const one = await getPointAlerts(36.1, -115.1);
check("successful read returns the alert", one?.[0]?.event === "Flash Flood Warning");

const alerts = readFileSync(join(root, "app/alerts/page.js"), "utf8");
// Dec 5, 2026: unread towns and the none line now come from
// lib/nws-summary.js (tests/nws-partial-unread.test.mjs covers the logic).
check("alerts: unread towns from nwsSummary", alerts.includes("nwsSummary(nws)") && alerts.includes("unreadTowns.join"));
const iUnread = alerts.indexOf("{showNone && (");
const iNone = alerts.indexOf("No National Weather Service alert was active");
check("alerts: none line only behind showNone", iUnread > 0 && iNone > iUnread);
check("alerts: no claim that no Nevada 511 alerts are showing", !alerts.includes("No Nevada 511 alerts are showing"));
check("alerts: no bare x.alerts.length filter", !/x\.alerts\.length/.test(alerts));

const slug = readFileSync(join(root, "app/[slug]/page.js"), "utf8");
check("slug: no bare alerts.length (crashes or hides a failed read)", !/[^?]alerts\.length/.test(slug.replace(/alerts\?\.length/g, "")) );
const failedNotes = slug.match(/alerts === null/g) || [];
check("slug: summit and town blocks both say the alert read failed", failedNotes.length >= 2);
if (failures) { console.log(`${failures} failure(s)`); process.exit(1); }
console.log("all passed");
