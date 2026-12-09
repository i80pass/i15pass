#!/usr/bin/env node
// Checklist point 5: the privacy page names every ad and analytics partner the
// site loads, each with a way to opt out (Dec 5, 2026, PARITY sweep; ported
// Dec 8, 2026 for S-262: Google Analytics was named with no opt out). This
// site loads Google Analytics and Google AdSense.
// Run: node tests/privacy-opt-outs.test.mjs

import { readFileSync, existsSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
let failures = 0;
function check(name, ok, detail) {
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${ok ? "" : `: ${detail}`}`);
  if (!ok) failures++;
}
const p = readFileSync(join(root, "app", "privacy", "page.js"), "utf8").replace(/\s+/g, " ");
check("names Google Analytics", /Google Analytics/.test(p), "missing");
check("Google Analytics opt out link", p.includes("https://tools.google.com/dlpage/gaoptout"), "missing");
check("names Google AdSense", /AdSense/.test(p), "missing");
check("ad personalization opt out", /adssettings\.google\.com|Ads Settings|ad settings/i.test(p), "missing");
const sub = join(root, "app", "api", "subscribe");
const usesResend = existsSync(sub) && readdirSync(sub).some((f) => /resend/i.test(readFileSync(join(sub, f), "utf8")));
if (usesResend) check("names the email provider, Resend", /Resend/.test(p), "missing");
if (failures) {
  console.log(`${failures} failing`);
  process.exit(1);
}
console.log("all passing");
