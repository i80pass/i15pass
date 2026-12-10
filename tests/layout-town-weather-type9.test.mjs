#!/usr/bin/env node
// LAYOUT.md type 9 (PARITY, Dec 9, 2026; C-617 queue item 4): the town
// weather page reads H1 band, the corridor status bars (each with its
// stamp), then the cameras with nothing between, camera rule applied
// (five or fewer all show, more than five three plus SEE ALL WEBCAMS);
// the forecast card, hour by hour, the week ahead, Weather Service alerts
// and the town text come after the cameras. Before this the page had no
// cameras and put alerts and the forecast above the bars.
// Run: node tests/layout-town-weather-type9.test.mjs
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
let failures = 0;
function check(name, ok, detail) {
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${ok ? "" : `: ${detail}`}`);
  if (!ok) failures++;
}
const src = readFileSync(join(root, "app", "[slug]", "page.js"), "utf8");
const start = src.indexOf("async function TownPage(");
check("TownPage found", start > -1, "missing");
const next = src.indexOf("\nfunction ", start + 10);
const fn = src.slice(start, next > -1 ? next : src.length);
const body = fn.slice(fn.indexOf("return ("));
const at = (re) => { const m = body.match(re); return m ? m.index : -1; };
const h1 = at(/<h1[\s>]/);
const bar = at(/<StatusBanner/);
const cam = at(/<CameraGrid/);
const today = at(/right now: \{today\.shortForecast\}/);
const hourly = at(/weather\.hourly\.map/);
const week = at(/The week ahead in/);
const alerts = at(/alerts === null &&/);
const text = at(/town\.body\.map/);
check("bar after H1", h1 > -1 && bar > h1, `h1 ${h1}, bar ${bar}`);
check("cameras after bar", cam > bar, `bar ${bar}, cameras ${cam}`);
const between = body.slice(body.indexOf("</div>", bar), cam).replace(/\{\/\*[\s\S]*?\*\/\}/g, "");
check("nothing between bars and cameras", !/<p[\s>]|<AdSlot|<h2[\s>]|glass-card/.test(between), between.trim().slice(0, 160));
check("camera rule: more than five shows three", /cameras\.length > 5 \? cameras\.slice\(0, 3\) : cameras/.test(body), "rule missing");
check("camera rule: SEE ALL WEBCAMS link", /cameras\.length > 5 && \([\s\S]{0,400}SEE ALL WEBCAMS/.test(body), "See All missing");
check("cameras are read", /getCorridorCameras\(primary\)\.catch\(\(\) => \[\]\)/.test(fn), "no camera read or not fail safe");
check("forecast after cameras", today > cam && hourly > today, `cam ${cam}, today ${today}, hourly ${hourly}`);
check("week ahead after hour by hour", week > hourly, `hourly ${hourly}, week ${week}`);
check("alerts after the forecast", alerts > week, `week ${week}, alerts ${alerts}`);
check("town text after the alerts", text > alerts, `alerts ${alerts}, text ${text}`);
check("failed forecast text points up to the bars", !/corridor verdicts below/.test(body), "says below");
if (failures) {
  console.log(`${failures} failing`);
  process.exit(1);
}
console.log("all passing");
