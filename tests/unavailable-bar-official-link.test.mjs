#!/usr/bin/env node
// STATUS UNAVAILABLE bar links the official agency page
// (run: node tests/unavailable-bar-official-link.test.mjs).
//
// Tracy's stale data safety plan, Dec 10, 2026: when the big verdict
// bar reads STATUS UNAVAILABLE (data stale, missing or failed), the bar
// itself must send the driver to the official agency page. Before this
// the bar only named the agency in text and the official links sat in
// the footer. These checks pin, from the source:
//   1. components/OfficialStatusLink renders an <a> to the official
//      url, target _blank, rel noopener noreferrer, underlined, with
//      the text "Check <Agency> for the official status".
//   2. Every verdict bar renders it only in its unavailable branch.
//   3. The url and agency name the bar passes are the official ones.
//   4. A bar that is itself a link never nests the official link in
//      it: the corridor link becomes an overlay in the unavailable
//      state.

import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
let failures = 0;
function check(name, ok, detail) {
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${ok ? "" : `: ${detail}`}`);
  if (!ok) failures++;
}
function read(rel) {
  const p = join(root, rel);
  return existsSync(p) ? readFileSync(p, "utf8") : "";
}

function checkComponent(rel) {
  const c = read(rel);
  check(`${rel} exists`, c.length > 0, "missing");
  check(`${rel} links href={url}`, /<a\s[^>]*href=\{url\}/.test(c), "no <a href={url}>");
  check(`${rel} opens a new tab safely`, /target="_blank"/.test(c) && /rel="noopener noreferrer"/.test(c), "needs target _blank and rel noopener noreferrer");
  check(`${rel} is underlined`, /className="[^"]*\bunderline\b/.test(c), "link is not underlined");
  check(`${rel} says "Check <Agency> for the official status"`, /Check \$\{name\} for the official status/.test(c), "wrong link text");
}

function checkBar(rel, guard, extra = []) {
  const s = read(rel);
  check(`${rel} imports OfficialStatusLink`, /import OfficialStatusLink from "@\/components\/OfficialStatusLink"/.test(s), "no import");
  const uses = (s.match(/<OfficialStatusLink\b/g) || []).length;
  const guarded = (s.match(new RegExp(guard.source + "\\s*<OfficialStatusLink\\b", "g")) || []).length;
  check(`${rel} renders the official link in the unavailable branch`, guarded >= 1, `no "${guard.source} <OfficialStatusLink"`);
  check(`${rel} renders the official link only in the unavailable branch`, uses === guarded, `${uses} uses, ${guarded} guarded`);
  for (const [name, re] of extra) check(`${rel} ${name}`, re.test(s), `missing ${re}`);
}

function finish() {
  if (failures) {
    console.error(`${failures} unavailable bar official link check(s) failed`);
    process.exit(1);
  }
  console.log("All unavailable bar official link checks passed");
}

checkComponent("components/OfficialStatusLink.js");
checkBar("components/StatusBanner.js", /\{!status\.live && \(/, [
  ["sends Caltrans stretches to Caltrans QuickMap", /statusSource === "caltrans"[\s\S]{0,80}CALTRANS_OFFICIAL/],
  ["names Caltrans QuickMap at its official url", /\{ name: "Caltrans QuickMap", url: "https:\/\/quickmap\.dot\.ca\.gov\/" \}/],
  ["sends Nevada stretches to the site's official source", /\{ name: SITE\.officialSourceName, url: SITE\.officialSourceUrl \}/],
  ["passes the agency to the link", /<OfficialStatusLink \{\.\.\.officialAgency\(corridor\)\}/],
  ["keeps a linked unavailable bar free of nested links", /href && !status\.live \?[\s\S]{0,400}<Link href=\{href\}[^>]*className="absolute inset-0/],
]);
const cfg = read("lib/site-config.js");
check("site-config names Nevada 511", /officialSourceName: "Nevada 511"/.test(cfg), "officialSourceName changed");
check("site-config points at nvroads.com", /officialSourceUrl: "https:\/\/www\.nvroads\.com"/.test(cfg), "officialSourceUrl changed");

finish();
