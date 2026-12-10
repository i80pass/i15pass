#!/usr/bin/env node
// PARITY (Dec 10, 2026; Tracy Dec 9: every page looks like i80pass). The
// corridor pages (pass and highway) and the drive pages (route) in
// app/[slug]/page.js show the i80pass Camera Tour right after their
// webcams: one tour, after the last camera block that sits above the first
// ad, and before that ad (or, on the route pages, which carry no ad,
// before the first non camera block). Before this no road page had a tour.
// Run: node tests/layout-road-pages-camera-tour.test.mjs
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
let failures = 0;
const check = (n, ok, d = "") => { console.log(`${ok ? "PASS" : "FAIL"} ${n}${ok ? "" : `: ${d}`}`); if (!ok) failures++; };
const src = readFileSync(join(root, "app", "[slug]", "page.js"), "utf8");
check("CameraTour is imported", /import CameraTour from "@\/components\/CameraTour";/.test(src));
const fnBody = (name) => {
  const start = src.indexOf(`async function ${name}(`);
  if (start < 0) return "";
  const end = src.indexOf("\nasync function ", start + 10);
  const fn = src.slice(start, end < 0 ? undefined : end);
  return fn.slice(fn.indexOf("return (")).replace(/\{\/\*[\s\S]*?\*\/\}/g, (m) => " ".repeat(m.length));
};
const lastBefore = (body, re, limit) => { let i = -1; for (const m of body.matchAll(re)) if (m.index < limit) i = m.index; return i; };
// [template, page type, marker of the first block after the cameras]
const templates = [
  ["CorridorPage", "pass and highway pages", /<AdSlot/],
  ["RoutePage", "route pages (no ad on the page)", /<p className="answer-first/],
];
for (const [name, label, firstAfterRe] of templates) {
  const body = fnBody(name);
  check(`${name}: template found`, body.length > 0);
  const tours = (body.match(/<CameraTour[\s/>]/g) || []).length;
  check(`${name} (${label}): exactly one CameraTour`, tours === 1, `found ${tours}`);
  const firstAfter = body.search(firstAfterRe);
  const lastCam = lastBefore(body, /<CameraGrid/g, firstAfter < 0 ? body.length : firstAfter);
  const tour = body.search(/<CameraTour[\s/>]/);
  check(`${name}: CameraTour after the last camera grid above the first ad or block`, lastCam > -1 && tour > lastCam, `grid ${lastCam}, tour ${tour}`);
  check(`${name}: CameraTour before the first ad or non camera block`, tour > -1 && firstAfter > tour, `tour ${tour}, next ${firstAfter}`);
  const tail = body.slice(lastCam, tour);
  check(`${name}: tour is fed by the page's own camera read`, /cameras=\{(cameras|camSets\.flat\(\))\}/.test(body.slice(tour, tour + 80)), body.slice(tour, tour + 80));
  check(`${name}: nothing but camera parts between the grid and the tour`, !/<AdSlot|<h2[\s>]|answer-first/.test(tail), tail.slice(0, 160));
}
if (failures) { console.log(`${failures} failing`); process.exit(1); }
console.log("all passing");
