#!/usr/bin/env node
// Fail closed empty lists (Dec 4, 2026; same bug class as coquihallalive
// 90a7c02). getCorridorStatus returns live false with no events and no
// traction when a feed read fails. /chains then said "No chain control is
// posted on any zone of I-15 right now" and /live-feed said "No events are
// showing" under STATUS UNAVAILABLE bars. Both pages must check every
// zone's live flag before printing the empty, clear looking text.
// Run: node tests/empty-list-fail-closed.test.mjs
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
let failures = 0;
function check(name, ok) { console.log(`${ok ? "PASS" : "FAIL"} ${name}`); if (!ok) failures++; }
const chains = readFileSync(join(root, "app/chains/page.js"), "utf8");
check("chains: computes anyUnread from zone live flags", /anyUnread\s*=\s*zones\.some\(\(z\)\s*=>\s*!z\.status\.live\)/.test(chains));
const iUnread = chains.indexOf(": anyUnread");
const iClear = chains.indexOf("No chain control is posted on any zone");
check("chains: all clear line only after the unread branch", iUnread > 0 && iClear > iUnread);
const feed = readFileSync(join(root, "app/live-feed/page.js"), "utf8");
check("live-feed: computes anyUnread from status live flags", /anyUnread\s*=\s*statuses\.some\(\(s\)\s*=>\s*!s\.live\)/.test(feed));
// Dec 5, 2026: the unread note now shows on its own (also beside events),
// and the empty line sits behind a !anyUnread gate.
const fUnread = feed.indexOf(") : !anyUnread ? (");
const fClear = feed.indexOf("No events are showing for this corridor");
check("live-feed: empty line only behind the all read gate", fUnread > 0 && fClear > fUnread);
if (failures) { console.log(`${failures} failure(s)`); process.exit(1); }
console.log("all passed");
