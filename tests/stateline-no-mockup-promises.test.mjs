#!/usr/bin/env node
// Live Stateline text promised things the page does not do (C-722 item 6,
// Dec 10, 2026). The sample board is hidden (SHOW_SAMPLE_BOARD false), yet
// the always rendered Stops list said "If the board says wait" and the
// Worst Backups note said "The production page will log every jam". A
// visitor sees no board and no production page. Fails before, passes after.
// Run: node tests/stateline-no-mockup-promises.test.mjs
import { readFileSync } from "node:fs";
let failures = 0;
const check = (n, ok, d = "") => { console.log(`${ok ? "PASS" : "FAIL"} ${n}${ok ? "" : `: ${d}`}`); if (!ok) failures++; };
const src = readFileSync(new URL("../components/StatelineBoard.js", import.meta.url), "utf8");
check("sample board stays hidden", /export const SHOW_SAMPLE_BOARD = false;/.test(src));
// Only text outside SHOW_SAMPLE_BOARD branches renders live. The SVC stops
// list and the worst-note paragraph always render.
const svc = src.slice(src.indexOf("const SVC = {"), src.indexOf("\n};", src.indexOf("const SVC = {")));
check("stops list found", svc.includes("Primm"));
check('stops list: no "If the board says"', !svc.includes("If the board says"));
const note = (src.match(/<p className="worst-note">([\s\S]*?)<\/p>/) || [])[1] || "";
check("worst-note found", note.length > 0);
check('worst-note: no "production page"', !/production page/i.test(note));
check("worst-note keeps its source line", note.includes("past official and news reports"));
if (failures) { console.log(`${failures} failed`); process.exit(1); }
console.log("all passed");
