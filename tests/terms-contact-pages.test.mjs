#!/usr/bin/env node
// C-574 item 4 (PARITY, Dec 8, 2026): i15pass had no /terms and no /contact
// and its footer linked neither (S-262 points 4 and 6, STYLE.md 12: the
// footer keeps About, Contact, Privacy, Terms, Sitemap). Both pages exist
// with one H1 and a canonical on www, and the footer links both.
// Run: node tests/terms-contact-pages.test.mjs

import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
let failures = 0;
function check(name, ok, detail) {
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${ok ? "" : `: ${detail}`}`);
  if (!ok) failures++;
}
for (const p of ["terms", "contact"]) {
  const f = join(root, "app", p, "page.js");
  check(`/${p} page exists`, existsSync(f), "missing");
  const s = existsSync(f) ? readFileSync(f, "utf8") : "";
  check(`/${p} has one H1`, (s.match(/<h1\b/g) || []).length === 1, "H1 count");
  check(`/${p} canonical on www`, s.includes(`canonical: "https://www.i15pass.com/${p}"`), "no canonical");
  check(`/${p} no dash characters`, !/[\u2013\u2014]/.test(s), "dash");
}
const footer = readFileSync(join(root, "components", "Footer.js"), "utf8");
check("footer links /terms", /href="\/terms"/.test(footer), "missing");
check("footer links /contact", /href="\/contact"/.test(footer), "missing");
if (failures) {
  console.log(`${failures} failing`);
  process.exit(1);
}
console.log("all passing");
