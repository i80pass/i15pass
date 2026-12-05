#!/usr/bin/env node
// Partial failed reads must stay visible (Dec 5, 2026). /alerts hid a
// failed NWS read for one town whenever another town had a warning, and
// /live-feed listed events from the stretches it could read under "All
// current events on this corridor" with no word that a stretch was
// missing. Run: node tests/nws-partial-unread.test.mjs
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, join } from "node:path";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
let failures = 0;
function check(name, ok) { console.log(`${ok ? "PASS" : "FAIL"} ${name}`); if (!ok) failures++; }

const libPath = join(root, "lib/nws-summary.js");
check("lib/nws-summary.js exists", existsSync(libPath));
if (existsSync(libPath)) {
  const { nwsSummary, unreadStretchNote } = await import(pathToFileURL(libPath).href);
  const lv = { name: "Las Vegas" }, mq = { name: "Mesquite" };
  const warn = [{ event: "Wind Advisory", headline: "h" }];
  const mixed = nwsSummary([{ town: lv, alerts: warn }, { town: mq, alerts: null }]);
  check("mixed: warning listed", mixed.withAlerts.length === 1);
  check("mixed: failed town still named", mixed.unreadTowns.join() === "Mesquite");
  check("mixed: no none line", mixed.showNone === false);
  const allFail = nwsSummary([{ town: lv, alerts: null }, { town: mq, alerts: null }]);
  check("all failed: no none line", allFail.showNone === false && allFail.unreadTowns.length === 2);
  const quiet = nwsSummary([{ town: lv, alerts: [] }, { town: mq, alerts: [] }]);
  check("all read and quiet: none line", quiet.showNone === true && quiet.unreadTowns.length === 0);
  check("empty town list: no none line", nwsSummary([]).showNone === false);
  check("stream note when events and a stretch unread", /missing from this list/.test(unreadStretchNote(true, 3) || ""));
  check("stream note when no events and a stretch unread", /cannot be shown/.test(unreadStretchNote(true, 0) || ""));
  check("no stream note when all read", unreadStretchNote(false, 3) === null);
}

const alerts = readFileSync(join(root, "app/alerts/page.js"), "utf8");
check("alerts page uses nwsSummary", alerts.includes("nwsSummary(nws)"));
check("alerts page renders unread note outside the warnings ternary", /\{unreadTowns\.length > 0 && \(/.test(alerts));
check("alerts page none line gated on showNone", /\{showNone && \(/.test(alerts));
const feed = readFileSync(join(root, "app/live-feed/page.js"), "utf8");
check("live feed uses unreadStretchNote", feed.includes("unreadStretchNote(anyUnread, allEvents.length)"));

if (failures) { console.log(`${failures} failure(s)`); process.exit(1); }
console.log("all pass");
