#!/usr/bin/env node
// LAYOUT.md (PARITY, Dec 10, 2026; S-571 item 7, S-575 item 6): on the
// corridor pages (/cajon-pass and the Nevada corridors) and on /camera/[id]
// the order is H1, status bar, stamp, then the cameras with nothing between.
// Before this, StatusBanner printed the corridor coverage note paragraph and
// the "Full corridor page" link row under its stamp, so prose and a link sat
// between the stamp and the first camera. The banner now takes notes={false}
// on these pages and StatusBannerNotes renders the same note and links after
// the camera block. Run: node tests/layout-banner-notes-below-cameras.test.mjs
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
let failures = 0;
const check = (n, ok, d = "") => { console.log(`${ok ? "PASS" : "FAIL"} ${n}${ok ? "" : `: ${d}`}`); if (!ok) failures++; };
const read = (...p) => readFileSync(join(root, ...p), "utf8");

const banner = read("components", "StatusBanner.js");
const mainFn = banner.slice(banner.indexOf("export default function StatusBanner"), banner.indexOf("export function StatusBannerNotes") > -1 ? banner.indexOf("export function StatusBannerNotes") : undefined);
check("StatusBanner takes a notes prop", /function StatusBanner\(\{[^}]*notes\s*=\s*true/.test(banner), "no notes = true default");
check("coverage note in the banner only when notes is on", /notes\s*&&[\s\S]*coverageNote/.test(mainFn) || !/coverageNote/.test(mainFn), "coverage note always printed");
const notesSrc = banner.slice(banner.indexOf("export function StatusBannerNotes"));
const bodySrc = banner.indexOf("function BannerNotesBody") > -1 ? banner.slice(banner.indexOf("function BannerNotesBody")) : "";
const notesHas = (re) => re.test(notesSrc) || (/<BannerNotesBody/.test(notesSrc) && re.test(bodySrc));
check("StatusBannerNotes exported with the coverage note and corridor link", /export function StatusBannerNotes/.test(banner) && notesHas(/coverageNote/) && notesHas(/Full corridor page/), "missing");

// Corridor page
const slug = read("app", "[slug]", "page.js");
const corr = slug.slice(slug.indexOf("async function CorridorPage"));
const cBody = corr.slice(corr.indexOf("return ("), corr.indexOf("\n}\n"));
const cBar = cBody.search(/<StatusBanner\b/);
const cBarTag = cBody.slice(cBar, cBody.indexOf("/>", cBar));
const cCams = cBody.search(/<CameraGrid/);
const cNotes = cBody.search(/<StatusBannerNotes/);
check("corridor page: banner without notes", /notes=\{false\}/.test(cBarTag), cBarTag);
check("corridor page: notes after the cameras", cCams > cBar && cNotes > cCams, `bar ${cBar}, cams ${cCams}, notes ${cNotes}`);

// Camera page
const cam = read("app", "camera", "[id]", "page.js");
const kBody = cam.slice(cam.indexOf("return ("));
const kBar = kBody.search(/<StatusBanner\b/);
const kBarTag = kBody.slice(kBar, kBody.indexOf("/>", kBar));
const kGrid = kBody.search(/neighbors\.length > 0 &&/);
const kNotes = kBody.search(/<StatusBannerNotes/);
check("camera page: banner without notes", /notes=\{false\}/.test(kBarTag), kBarTag);
check("camera page: notes after the neighbor grid", kGrid > kBar && kNotes > kGrid, `bar ${kBar}, grid ${kGrid}, notes ${kNotes}`);

if (failures) { console.log(`${failures} failing`); process.exit(1); }
console.log("all passing");
