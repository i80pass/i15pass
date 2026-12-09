#!/usr/bin/env node
// Inter is served from our own cut file (SPEED, Dec 7, 2026; run:
// node tests/inter-font-cut.test.mjs). next/font/google fetched the whole
// Inter variable font (latin, weights 100 to 900, 48,256 bytes) at build
// time, and every page preloads it at high priority beside the CSS, the
// logo and the lead camera still, so on a phone on slow 4G its bytes
// compete with the largest element. No text on the site is drawn under
// weight 400 (checked below), so pass-network-ops/tools/inter-cut.py limits
// the axis to 400 to 900: same glyphs, same outlines at every weight we
// use, about 10 KB less on every page. Fails if the layout goes back to
// next/font/google, the file grows, or code starts using a weight under 400.
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
let failures = 0;
function check(name, ok) { console.log(`${ok ? "PASS" : "FAIL"} ${name}`); if (!ok) failures++; }
const layout = readFileSync(join(root, "app", "layout.js"), "utf8");
check("app/layout.js does not load Inter from next/font/google", !/from\s+["']next\/font\/google["']/.test(layout));
const file = join(root, "app", "fonts", "inter-latin-wght-400-900.woff2");
check("app/fonts/inter-latin-wght-400-900.woff2 exists", existsSync(file));
const bytes = existsSync(file) ? statSync(file).size : Infinity;
check(`Inter file is 40,000 bytes or less (now ${bytes})`, bytes <= 40000);
check("woff2 signature", existsSync(file) && readFileSync(file).subarray(0, 4).toString("latin1") === "wOF2");
check("layout loads the cut file with weight 400 900, swap, --font-inter",
  /inter-latin-wght-400-900\.woff2/.test(layout) && /weight:\s*["']400 900["']/.test(layout) && /variable:\s*["']--font-inter["']/.test(layout) && /display:\s*["']swap["']/.test(layout));
check("the Inter license travels with the file", existsSync(join(root, "app", "fonts", "INTER-OFL.txt")));
// No weight under 400 anywhere a visitor could see it.
const light = /\bfont-(?:thin|extralight|light)\b|font-weight:\s*[123]00\b|fontWeight:\s*["']?[123]00\b/;
const hits = [];
(function walk(d) {
  for (const e of readdirSync(d, { withFileTypes: true })) {
    if (["node_modules", ".next", ".git", "tests", "public", "fonts"].includes(e.name)) continue;
    const p = join(d, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.(js|jsx|mjs|css)$/.test(e.name) && light.test(readFileSync(p, "utf8"))) hits.push(p.slice(root.length + 1));
  }
})(root);
check(`no text weight under 400 in the source (${hits.join(", ") || "none"})`, hits.length === 0);
if (failures) { console.log(`${failures} failing`); process.exit(1); }
console.log("all pass");
