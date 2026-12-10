#!/usr/bin/env node
// LAYOUT.md type 3 (PARITY, Dec 10, 2026; C-617 queue item 5): /camera/[id]
// reads H1, the Cajon Pass status bar with its stamp, the live still (eager,
// fetchpriority high), then the grid of neighboring cameras; the camera notes
// and the previous and next links come after the grid, as i80pass
// /cameras/[slug]. Before this three paragraphs and the link row sat between
// the still and the neighboring cameras, and the hero still had no priority.
// Run: node tests/layout-camera-page-type3.test.mjs
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
let failures = 0;
const check = (n, ok, d = "") => { console.log(`${ok ? "PASS" : "FAIL"} ${n}${ok ? "" : `: ${d}`}`); if (!ok) failures++; };
const src = readFileSync(join(root, "app", "camera", "[id]", "page.js"), "utf8");
const body = src.slice(src.indexOf("return ("));
const at = (re) => { const m = body.match(re); return m ? m.index : -1; };
const h1 = at(/<h1[\s>]/);
const bar = at(/<StatusBanner/);
const still = at(/<figure/);
const grid = at(/neighbors\.length > 0 &&/);
const notes = at(/This is camera \{idx \+ 1\}/);
const links = at(/Previous camera:/);
check("bar after H1", h1 > -1 && bar > h1, `h1 ${h1}, bar ${bar}`);
check("still after bar", still > bar, `bar ${bar}, still ${still}`);
const between = body.slice(body.indexOf("</div>", bar), still).replace(/\{\/\*[\s\S]*?\*\/\}/g, "");
check("nothing between bar and still", !/<p[\s>]|<AdSlot|<h2[\s>]|<section/.test(between), between.trim().slice(0, 160));
check("neighbor grid right after the still", grid > still && (notes < 0 || grid < notes) && grid < links, `still ${still}, grid ${grid}, notes ${notes}, links ${links}`);
const between2 = body.slice(body.indexOf("</figure>", still), grid).replace(/\{\/\*[\s\S]*?\*\/\}/g, "");
check("nothing between the still and the grid", !/<p[\s>]|<div|<AdSlot/.test(between2), between2.trim().slice(0, 160));
const hero = body.slice(still, body.indexOf("</figure>", still));
check("hero still eager with fetchpriority high", /loading="eager"/.test(hero) && /fetchPriority="high"/.test(hero), hero.slice(0, 200));
check("notes and links after the grid", notes > grid && links > grid, `grid ${grid}, notes ${notes}, links ${links}`);
if (failures) { console.log(`${failures} failing`); process.exit(1); }
console.log("all passing");
