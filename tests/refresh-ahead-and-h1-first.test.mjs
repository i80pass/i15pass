#!/usr/bin/env node
// SPEED, Dec 9, 2026 (B-159; PageSpeed mobile Dec 9, S-489: homepage 79,
// LCP 3.76 s). Two changes, one test:
// 1. Refresh ahead on the verdict feeds (lib/refresh-ahead.js), used by
//    lib/ndot.js and lib/caltrans.js. Checked by behavior: a copy is
//    refreshed only inside its window, a failed refresh changes nothing,
//    a good one restamps settledAt, and nothing is ever served past the
//    window by this helper.
// 2. The homepage H1 renders in the first flush; every feed read sits
//    under a Suspense boundary with a skeleton of more than a screen.
// Run: node tests/refresh-ahead-and-h1-first.test.mjs
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(join(root, p), "utf8");
const strip = (s) => s.replace(/\/\/.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "");
let failures = 0;
function check(name, ok, detail = "") {
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${ok || !detail ? "" : `: ${detail}`}`);
  if (!ok) failures++;
}

// ---- 1. Helper behavior ----
const libPath = join(root, "lib/refresh-ahead.js");
let lib = null;
if (existsSync(libPath)) {
  try { lib = await import(pathToFileURL(libPath).href); } catch (e) { check("lib/refresh-ahead.js imports", false, e.message); }
}
check("lib/refresh-ahead.js exports the helpers",
  !!lib && typeof lib.shouldRefreshAhead === "function" && typeof lib.createAheadRunner === "function" && lib.REFRESH_AHEAD_MS === 30_000);

if (lib) {
  const now = 1_800_000_000_000;
  const TTL = 60_000;
  const copy = (age) => ({ value: ["x"], settledAt: now - age, expiresAt: now - age + TTL });
  check("young copy (10 s): no refresh ahead", !lib.shouldRefreshAhead(copy(10_000), now));
  check("copy at 45 s, inside its window: refresh ahead", lib.shouldRefreshAhead(copy(45_000), now));
  check("expired copy (61 s): no refresh ahead, the caller waits and fails closed as before", !lib.shouldRefreshAhead(copy(61_000), now));
  check("failure memo (value null): no refresh ahead", !lib.shouldRefreshAhead({ value: null, expiresAt: now + 5_000 }, now));
  check("pull already in flight: no second pull", !lib.shouldRefreshAhead({ ...copy(45_000), promise: Promise.resolve() }, now));
  check("never settled: no refresh ahead", !lib.shouldRefreshAhead({ value: ["x"], expiresAt: now + 5_000 }, now));

  // Failed refresh ahead changes nothing.
  const cache = new Map();
  const old = copy(45_000);
  cache.set("event", old);
  const runner = lib.createAheadRunner(cache, TTL);
  let calls = 0;
  const pFail = runner.start("event", async () => { calls++; return null; });
  check("running() exposes the pull in flight", runner.running("event") === pFail);
  const pSame = runner.start("event", async () => { calls++; return ["y"]; });
  check("one pull per key at a time", pSame === pFail);
  await pFail; await new Promise((r) => setTimeout(r, 0));
  check("failed refresh ahead leaves the old copy and its expiry untouched", cache.get("event") === old && calls === 1);
  check("runner clears after settling", runner.running("event") === null);

  const pThrow = runner.start("event", async () => { throw new Error("boom"); });
  check("thrown pull resolves null", (await pThrow) === null);
  await new Promise((r) => setTimeout(r, 0));
  check("thrown pull leaves the old copy", cache.get("event") === old);

  const before = Date.now();
  const pOk = runner.start("event", async () => ["fresh"]);
  await pOk; await new Promise((r) => setTimeout(r, 0));
  const hit = cache.get("event");
  check("good refresh ahead replaces the copy", Array.isArray(hit.value) && hit.value[0] === "fresh");
  check("good refresh ahead stamps settledAt at settle time", hit.settledAt >= before && hit.settledAt <= Date.now());
  check("good refresh ahead opens a fresh 60 second window", hit.expiresAt - hit.settledAt === TTL);
}

// ---- 1b. Wiring in the two verdict readers ----
const ndot = strip(read("lib/ndot.js"));
check("ndot: verdict reads refresh ahead only on the unexpired branch",
  /if \(hit && hit\.value != null && Date\.now\(\) < \(hit\.expiresAt \|\| 0\)\) \{\s*if \(shouldRefreshAhead\(hit\)\) verdictAhead\.start\(resource, fetcher\);\s*return hit\.value;/.test(ndot));
check("ndot: blocking path joins a refresh ahead in flight", /verdictAhead\.running\(cacheKey\)/.test(ndot));
check("ndot: expired verdict reads still wait with the 8 s deadline", /return awaitWithDeadline\(startNdotFetch\(resource, fetcher\), VERDICT_DEADLINE_MS\);/.test(ndot));
check("ndot: verdict window still 60 s", /const VERDICT_TTL_MS = 60_000;/.test(ndot));
check("ndot: a failed verdict refresh still never re-serves the old copy", /else if \(strict\) \{\s*resourceCache\.set\(cacheKey, \{ value: null, expiresAt: Date\.now\(\) \+ NEG_TTL_MS \}\);/.test(ndot));
const ct = strip(read("lib/caltrans.js"));
check("caltrans: refresh ahead only on the unexpired branch",
  /if \(hit && hit\.value != null && Date\.now\(\) < \(hit\.expiresAt \|\| 0\)\) \{\s*if \(shouldRefreshAhead\(hit\)\) feedAhead\.start\(kind, \(\) => fetchFeed\(kind\)\);\s*return hit\.value;/.test(ct));
check("caltrans: blocking path joins a refresh ahead in flight", /feedAhead\.running\(kind\)/.test(ct));
check("caltrans: body floor kept", /const floor = kind === "lcs" \? 150 : 20;/.test(ct));
check("caltrans: failed read still memoized null, never the old copy", /feedCache\.set\(kind, \{ value: null, expiresAt: Date\.now\(\) \+ NEG_TTL_MS \}\);/.test(ct));
check("caltrans: feed reads stay no-store", /cache: "no-store"/.test(ct));

// ---- 2. Homepage H1 in the first flush ----
const page = read("app/page.js");
const code = strip(page);
const home = code.slice(code.indexOf("export default function HomePage"), code.indexOf("function HomeBodySkeleton"));
check("HomePage itself awaits nothing (not async, no await)", home.length > 0 && !/\bawait\b|async/.test(home));
check("H1 renders in HomePage, before the Suspense boundary",
  home.indexOf("<h1") > 0 && home.indexOf("<Suspense") > home.indexOf("<h1") && home.includes("I-15 road conditions, live: Las Vegas to both state lines"));
check("feed reads live in HomeBody under Suspense", /<Suspense fallback=\{<HomeBodySkeleton \/>\}>\s*<HomeBody \/>\s*<\/Suspense>/.test(code) && /async function HomeBody\(\)[\s\S]*getCorridorStatus/.test(code));
check("skeleton reserves more than a screen", /function HomeBodySkeleton[\s\S]*minHeight: "120vh"/.test(code));
const body = code.slice(code.indexOf("async function HomeBody"));
check("verdict boxes still lead the body, first ad below them",
  body.indexOf("<StatusBanner") > 0 && body.indexOf('<AdSlot slot="belowCameras" />') > body.indexOf("<StatusBanner"));
check("only one H1 on the page", (code.match(/<h1/g) || []).length === 1);
check("page stays dynamic", /export const dynamic = "force-dynamic";/.test(code));

console.log(failures ? `\n${failures} FAILED` : "\nALL PASS");
process.exit(failures ? 1 : 0);
