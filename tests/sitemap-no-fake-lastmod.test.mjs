#!/usr/bin/env node
// Sitemap carries no lastModified stamped with the generation time
// (Dec 5, 2026, CONTENT track, B-143). Every URL claimed it changed at
// the moment of each read; Google ignores a lastmod that is never
// accurate. Run: node tests/sitemap-no-fake-lastmod.test.mjs
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
let failures = 0;
const check = (n, ok, d = "") => { console.log(`${ok ? "PASS" : "FAIL"} ${n}${ok ? "" : `: ${d}`}`); if (!ok) failures++; };

const src = readFileSync(join(root, "app/sitemap.js"), "utf8");
const code = src.split("\n").filter((l) => !l.trim().startsWith("//")).join("\n");
check("no lastModified field in any entry", !/lastModified\s*:/.test(code));
check("no generation time stamp", !/new Date\(\)/.test(code));
check("sitemap still exports a default function", /export default (async )?function sitemap/.test(code));
check("no em or en dash", !new RegExp("[" + String.fromCharCode(0x2013, 0x2014) + "]").test(src));

if (failures) { console.error(`\n${failures} check(s) failed`); process.exit(1); }
console.log("\nAll checks passed");
