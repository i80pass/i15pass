// Dec 10, 2026 (SEO sprint A, C-703): titles and descriptions that Google
// was cutting now fit a result (title 65 characters or under, description
// 155 or under, STYLE.md 10). Before: homepage title 84 and description
// 175; Mesquite and the Virgin River Gorge title 75; the Mountain Pass vs
// Virgin River Gorge description was its 667 character intro.
import { readFileSync } from "node:fs";

let failed = 0;
const check = (ok, name) => { console.log((ok ? "PASS " : "FAIL ") + name); if (!ok) failed++; };
const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");

const home = read("app/page.js");
const ht = ((home.match(/title: `([^`]*)`/) || [])[1] || "").replace("${SITE.name}", "i15pass");
const hd = (home.match(/description: "([^"]*)"/) || [])[1] || "";
check(ht.length > 0 && ht.length <= 65, `homepage title ${ht.length}: ${ht}`);
check(hd.length > 0 && hd.length <= 155, `homepage description ${hd.length}`);

const slug = read("app/[slug]/page.js");
check(/title: corridorTitle\(c\)/.test(slug), "corridor pages use the length aware title");
const fn = slug.match(/function corridorTitle\(c\) \{[\s\S]*?\n\}/);
check(!!fn, "corridorTitle defined");
if (fn) {
  const corridorTitle = new Function(fn[0] + "; return corridorTitle;")();
  for (const name of ["Mesquite and the Virgin River Gorge", "Primm and the State Line", "Las Vegas", "Mountain Pass", "Cajon Pass"]) {
    const t = corridorTitle({ name, routeLabel: "I-15" });
    check(t.length <= 65, `${name} title ${t.length}: ${t}`);
  }
}
check(/description: r\.compare\.description \|\| r\.compare\.intro/.test(slug), "compare pages use their own description");
const cmp = read("lib/compare.js");
for (const m of cmp.matchAll(/slug: "([^"]+)",[\s\S]*?(?=\n  \{|\n\];)/g)) {
  const d = (m[0].match(/description: "([^"]*)"/) || [])[1] || "";
  check(d.length > 0 && d.length <= 155, `${m[1]} description ${d.length}`);
}
check(!/[–—]/.test(home + slug + cmp), "no em or en dash");

if (failed) { console.log(failed + " failed"); process.exit(1); }
console.log("all passed");
