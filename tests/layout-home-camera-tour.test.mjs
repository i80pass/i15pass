#!/usr/bin/env node
// PARITY (Dec 10, 2026; Tracy Dec 9: every page looks like i80pass).
// The homepage follows the i80pass order as far as the data allows: H1,
// the five status bars, then the "Live Webcams" block with the Caltrans
// stills, then the Camera Tour, then the first ad. Before this the
// homepage had no webcams block and no Camera Tour at all.
// Run: node tests/layout-home-camera-tour.test.mjs
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
let failures = 0;
const check = (n, ok, d = "") => { console.log(`${ok ? "PASS" : "FAIL"} ${n}${ok ? "" : `: ${d}`}`); if (!ok) failures++; };
const src = readFileSync(join(root, "app", "page.js"), "utf8");
// The H1 is in HomePage's return; the bars and cameras stream in HomeBody.
// JSX and line comments are blanked so a comment never counts as markup.
const body = src.slice(src.indexOf("return (")).replace(/\{\/\*[\s\S]*?\*\/\}/g, (m) => " ".repeat(m.length));
const at = (re) => { const m = body.match(re); return m ? m.index : -1; };
const lastAt = (re) => { let i = -1; for (const m of body.matchAll(new RegExp(re.source, "g"))) i = m.index; return i; };
const h1 = at(/<h1[\s>]/);
const firstBar = at(/<StatusBanner/);
const lastBar = lastAt(/<StatusBanner/);
const barsEnd = lastBar > -1 ? body.indexOf("</div>", lastBar) : -1;
const webcams = at(/>\s*Live Webcams\s*</);
const firstGrid = at(/<CameraGrid/);
const lastGrid = lastAt(/<CameraGrid/);
const seeAll = at(/SEE ALL WEBCAMS/);
const tours = (body.match(/<CameraTour[\s/>]/g) || []).length;
const tour = at(/<CameraTour[\s/>]/);
const ad = at(/<AdSlot slot="belowCameras"/);
const storm = at(/<StormAlerts/);
check("H1 before the first status bar", h1 > -1 && firstBar > h1, `h1 ${h1}, bar ${firstBar}`);
check("all five corridor bars still render (CORRIDORS.map)", /CORRIDORS\.map\(\(c, i\) => \(\s*<StatusBanner/.test(body));
check("webcams block (H2 Live Webcams) after the last bar section", webcams > barsEnd && barsEnd > -1, `bars end ${barsEnd}, webcams ${webcams}`);
check("camera grid after the Live Webcams heading", firstGrid > webcams && webcams > -1, `webcams ${webcams}, grid ${firstGrid}`);
check("SEE ALL WEBCAMS after the grid", seeAll > lastGrid && lastGrid > -1, `grid ${lastGrid}, see all ${seeAll}`);
check("exactly one CameraTour", tours === 1, `found ${tours}`);
check("CameraTour after the last camera grid and SEE ALL WEBCAMS", tour > lastGrid && tour > seeAll && lastGrid > -1, `grid ${lastGrid}, see all ${seeAll}, tour ${tour}`);
check("CameraTour before the first ad (belowCameras)", tour > -1 && ad > tour && ad === at(/<AdSlot/), `tour ${tour}, ad ${ad}`);
check("StormAlerts after the first ad", storm > ad && ad > -1, `ad ${ad}, storm ${storm}`);
const webBlock = webcams > -1 && ad > -1 ? body.slice(webcams, ad) : "";
check("first still is not forced lazy in the webcams block", !/loading="lazy"/.test(webBlock));
check("no NDOT camera read on the homepage (Caltrans only)", !/getStripCameras|getAllCameras|getAllCameraViews|getCameraByViewId/.test(src));
const tourPath = join(root, "components", "CameraTour.js");
const tsrc = existsSync(tourPath) ? readFileSync(tourPath, "utf8") : "";
for (const s of ["Camera Tour", "Previous camera", "Next camera", " of "]) check(`CameraTour.js contains "${s}"`, tsrc.includes(s));
check("CameraTour.js uses a plain img, never next/image", tsrc.includes("<img") && !/from\s+["']next\/image["']/.test(tsrc));
if (failures) { console.log(`${failures} failing`); process.exit(1); }
console.log("all passing");
