#!/usr/bin/env node
// SPEED track, Dec 9, 2026, 1:43 AM run (run: node tests/loading-reserves-screen.test.mjs).
// The root loading skeleton was one short line, so the footer painted inside
// the first screen and jumped down when the live page streamed in: live
// PageSpeed on whitepasslive /cameras read CLS 0.615 (S-475), and a local
// Lighthouse mobile run on the homepage read CLS 0.608 on the footer.
// Fails before: the skeleton reserves no height. Passes after: it reserves
// 120vh, the guard i70pass, i90live, i5pass and 395live carry since Dec 5.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
let failures = 0;
const check = (n, ok) => { console.log(`${ok ? "PASS" : "FAIL"} ${n}`); if (!ok) failures++; };
const src = readFileSync(join(root, "app/loading.js"), "utf8");
check("root skeleton reserves at least one screen (minHeight 120vh)", /minHeight:\s*"120vh"/.test(src));
check("skeleton holds no status word", !/\b(OPEN|CLOSED|CLEAR|RESTRICTED)\b/.test(src));
check("skeleton is still the default export", /export default function Loading/.test(src));
if (failures) { console.log(`${failures} failing`); process.exit(1); }
console.log("all pass");
