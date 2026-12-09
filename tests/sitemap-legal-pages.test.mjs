#!/usr/bin/env node
// /terms and /contact (built by PARITY, Dec 8, 2026, C-588 item 4) are
// indexable pages the footer links, but the sitemap and the /site-map
// Legal section did not list them. The noindex /network page must stay
// out of the sitemap. Run: node tests/sitemap-legal-pages.test.mjs
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
let failures = 0;
const check = (n, ok, d = "") => { console.log(`${ok ? "PASS" : "FAIL"} ${n}${ok ? "" : `: ${d}`}`); if (!ok) failures++; };
const strip = (s) => s.split("\n").filter((l) => !l.trim().startsWith("//")).join("\n");

const sitemap = strip(readFileSync(join(root, "app/sitemap.js"), "utf8"));
check("sitemap lists /terms", /"\/terms"/.test(sitemap));
check("sitemap lists /contact", /"\/contact"/.test(sitemap));
check("sitemap leaves out noindex /network", !/"\/network"/.test(sitemap));

const siteMap = readFileSync(join(root, "app/site-map/page.js"), "utf8");
const legal = siteMap.match(/title="Legal"[\s\S]*?\/>/);
check("site map has a Legal section", !!legal);
const legalText = legal ? legal[0] : "";
for (const p of ["/privacy", "/terms", "/contact"]) check(`Legal section links ${p}`, legalText.includes(`"${p}"`));

for (const p of ["terms", "contact"]) {
  const page = readFileSync(join(root, `app/${p}/page.js`), "utf8");
  check(`/${p} is not noindex`, !/index:\s*false/.test(page));
}

if (failures) { console.error(`\n${failures} check(s) failed`); process.exit(1); }
console.log("\nAll checks passed");
