// CONTENT Dec 10, 2026: lib/status-history.json is empty (the logger has
// never stored an entry), so the history and storm pages must not promise
// an automatic hourly record, and the empty page stays noindex and out of
// the sitemap until the first entry lands.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

test("status history makes no automatic or permanent record claim", () => {
  const s = read("app/status-history/page.js");
  assert.doesNotMatch(s, /logged automatically/);
  assert.doesNotMatch(s, /kept here\s+permanently/);
  assert.doesNotMatch(s, /hourly change based logger/);
  assert.doesNotMatch(s, /export const metadata/);
  assert.match(s, /robots: \{ index: false, follow: true \}/);
});

test("storm archive makes no hourly logger claim", () => {
  const a = read("app/storm-archive/page.js");
  assert.doesNotMatch(a, /hourly logger/);
  assert.doesNotMatch(a, /fills itself|first real storm will write/);
});

test("sitemap lists /status-history only when the log has entries", () => {
  const s = read("app/sitemap.js");
  assert.match(s, /hasStatusHistory\(\) \? \["\/status-history"\] : \[\]/);
  const data = JSON.parse(read("lib/status-history.json"));
  assert.equal(Array.isArray(data.entries), true);
});
