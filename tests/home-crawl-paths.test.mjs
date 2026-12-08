#!/usr/bin/env node
// i15pass freeze end plan step 1 (B-188; run: node tests/home-crawl-paths.test.mjs).
// inspect_urls Dec 5, 2026: /chains and /closures were unknown to
// Google, and the homepage body linked neither. Each now has a plain
// body link from the homepage, and each route exists.
import { readFileSync, existsSync } from "node:fs";
let failures = 0;
const check = (n, ok, d = "") => { console.log(`${ok ? "PASS" : "FAIL"} ${n}${ok ? "" : `: ${d}`}`); if (!ok) failures++; };
const home = readFileSync(new URL("../app/page.js", import.meta.url), "utf8");
for (const [href, anchor] of [["/chains", "I-15 chain control page"], ["/closures", "I-15 road closures page"]]) {
  check(`homepage body links ${href}`, new RegExp(`<Link href="${href}"[^>]*>${anchor}</Link>`).test(home));
  check(`${href} route exists`, existsSync(new URL(`../app${href}/page.js`, import.meta.url)));
}
const dash = new RegExp("[" + String.fromCharCode(0x2013, 0x2014) + "]");
check("no em or en dash", !dash.test(home));
console.log(failures ? `\n${failures} failing` : "\nall pass");
process.exit(failures ? 1 : 0);
