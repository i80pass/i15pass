#!/usr/bin/env node
// B-34, STYLE.md 12 (Tracy, Dec 3, 2026): no sitewide block linking every
// site in the network. The footer links at most 3 neighbor sites plus this
// site's own /network page, which lists all of them, one plain line each.
// Run: node tests/footer-network.test.mjs

import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
let failures = 0;
function check(name, ok, detail) {
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${ok ? "" : `: ${detail}`}`);
  if (!ok) failures++;
}
const footer = readFileSync(join(root, "components", "Footer.js"), "utf8");
const hard = (footer.match(/href="https:\/\/(?!brightreddesign)[a-z0-9]+\.com"/g) || []).length;
check("no hard coded network block in the footer", hard === 0, `${hard} site links`);
check("no full network list in the footer", !/NETWORK_SITES\.map|>Our pass network</.test(footer), "old 18 site block");
const lk = footer.match(/<Link[^>]*href="\/network"[^>]*>([\s\S]*?)<\/Link>/);
check("the /network link reads One of {NETWORK.length} road status sites", !!lk && lk[1].replace(/\s+/g, " ").trim() === "One of {NETWORK.length} road status sites", lk ? lk[1] : "missing");
check("footer imports the network list", /import\s*\{[^}]*NEIGHBORS[^}]*\}\s*from\s*"@\/lib\/network"/.test(footer), "no import");
check("footer links /network", /href="\/network"/.test(footer), "missing");
const libPath = join(root, "lib", "network.js");
check("lib/network.js exists", existsSync(libPath), "missing");
check("app/network/page.js exists", existsSync(join(root, "app", "network", "page.js")), "missing");
const netPage = existsSync(join(root, "app", "network", "page.js")) ? readFileSync(join(root, "app", "network", "page.js"), "utf8") : "";
check("/network is noindex, follow (utility list)", /robots: \{ index: false, follow: true \}/.test(netPage), "indexable");
if (existsSync(libPath)) {
  const N = await import(pathToFileURL(libPath).href);
  check("at most 3 neighbors", N.NEIGHBORS.length >= 1 && N.NEIGHBORS.length <= 3, `${N.NEIGHBORS.length}`);
  check("19 sites listed once each", N.NETWORK.length === 19 && new Set(N.NETWORK.map((s) => s.host)).size === 19, `${N.NETWORK.length}`);
  check("every neighbor is in the network", N.NEIGHBORS.every((n) => N.NETWORK.some((s) => s.host === n.host)), "unknown host");
  check("one plain line each, no dashes", N.NETWORK.every((s) => s.line.length > 10 && !/[\u2013\u2014]/.test(s.line)), "bad line");
  check("this site is in the list", N.NETWORK.some((s) => s.host === N.THIS_SITE), "missing");
}
if (failures) {
  console.log(`${failures} failing`);
  process.exit(1);
}
console.log("all passing");
