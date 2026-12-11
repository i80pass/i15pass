#!/usr/bin/env node
// DORMANT (Tracy, Dec 11, 2026; pass-network-ops/DORMANT.md): the site
// shows no live road status anywhere, so it can never show a road open
// when it is closed. Fails on the code before Dec 11 (status bars, feed
// reads, force-dynamic pages, live status APIs, an hourly logger that
// reads the feed); passes after.
// Run: node tests/dormant-no-live-status.test.mjs
import { readFileSync, readdirSync, statSync, writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
let failures = 0;
const check = (n, ok, d = "") => { console.log(`${ok ? "PASS" : "FAIL"} ${n}${ok ? "" : `: ${d}`}`); if (!ok) failures++; };
const read = (p) => readFileSync(join(root, p), "utf8");
function walk(dir, out = []) {
  for (const name of readdirSync(join(root, dir))) {
    const rel = join(dir, name);
    if (statSync(join(root, rel)).isDirectory()) walk(rel, out);
    else if (/\.(js|mjs|jsx)$/.test(name)) out.push(rel);
  }
  return out;
}

// SITE SETTINGS (filled per site)
const STATUS_NAMES = [
  "getCorridorStatus", "statusSentence", "getAlerts", "getEvents", "getRoadConditions", "corridorSegments",
  "corridorEvents", "readRestrictions", "cleanEvent", "getCaltransCorridorStatus", "caltransStatusSentence",
  "corridorChainControls", "corridorClosures", "roadConditionSchema", "unreadStretchNote", "NO_STATUS_TEXT",
  "StatusBanner", "StatusBannerNotes", "OfficialStatusLink", "StormAlerts",
];
const REVALIDATE_PAGES = [
  "app/page.js", "app/[slug]/page.js", "app/alerts/page.js", "app/cameras/page.js", "app/camera/[id]/page.js",
  "app/chains/page.js", "app/closures/page.js", "app/compare/page.js", "app/for-media/page.js",
  "app/las-vegas-strip-camera-tour/page.js", "app/live-feed/page.js", "app/nevada-chain-law/page.js",
];
const OFFICIAL_MODULE = "lib/official-status.js";
const OFFICIAL_URLS = ["https://www.nvroads.com", "https://quickmap.dot.ca.gov/", "https://dot.ca.gov/travel/winter-driving-tips/chain-controls"];
const HOME_LINKS = (m) => m.CORRIDOR_OFFICIAL.links;
const STATUS_ROUTES = ["app/api/conditions/route.js", "app/api/alerts/route.js"];
const LOGGER = "scripts/log-status.mjs";
const HISTORY_FILE = "lib/status-history.json";
const HISTORY_PAGE = "app/status-history/page.js";

const files = [...walk("app"), ...walk("components")];
const pages = files.filter((f) => /^app\/.*page\.js$/.test(f) || f === "app/layout.js");

// 1. No page, component or the layout imports or calls the agency status
//    functions, the status bar, or the storm alert signup form.
for (const f of files) {
  const src = read(f);
  const hits = STATUS_NAMES.filter((n) => new RegExp(`\\b${n}\\b`).test(src));
  check(`${f}: no live status function or component`, hits.length === 0, hits.join(", "));
}

// 2. Saved pages: no force-dynamic page under app/.
for (const f of pages) {
  check(`${f}: not force-dynamic`, !/dynamic\s*=\s*["']force-dynamic["']/.test(read(f)));
}
for (const f of REVALIDATE_PAGES) {
  check(`${f}: revalidate = 1800`, /export const revalidate = 1800;/.test(read(f)));
}

// 3. No visitor text that renders a verdict or a stale data line.
for (const f of files) {
  const src = read(f);
  check(`${f}: no STATUS UNAVAILABLE`, !/STATUS UNAVAILABLE/.test(src));
  check(`${f}: no OPEN or CLOSED verdict string`, !/["'>](OPEN|CLOSED|CHAINS REQUIRED|RESTRICTED)["'<]/.test(src));
}

// 4. The Check current conditions card renders on the homepage with an
//    official agency link, opened in a new tab, and has no status colors.
const card = read("components/CheckConditions.js");
check("card heading", card.includes("Check current conditions"));
check("card sentence", card.includes("is open right now, and any chain or traction rules, check"));
check("card links open in a new tab", card.includes('target="_blank"') && card.includes('rel="noopener noreferrer"'));
check("card has no status colors", !/(emerald|green|amber|red)-\d/.test(card));
const home = read("app/page.js");
check("homepage renders CheckConditions", /<CheckConditions\b/.test(home) && /import CheckConditions from "@\/components\/CheckConditions"/.test(home));
const official = await import(pathToFileURL(join(root, OFFICIAL_MODULE)).href);
const homeLinks = HOME_LINKS(official);
check("homepage card has an official agency link", homeLinks.some((l) => OFFICIAL_URLS.includes(l.url)), JSON.stringify(homeLinks));
check("every card link is a known official URL", homeLinks.every((l) => OFFICIAL_URLS.includes(l.url)), JSON.stringify(homeLinks));

// 5. The status APIs answer 410 with no-store and the official URL.
const tmp = mkdtempSync(join(tmpdir(), "dormant-"));
try {
  for (const route of STATUS_ROUTES) {
    let src = read(route);
    src = src.replace(/from\s+"@\/(lib\/[^"]+)"/g, (m, p) => `from ${JSON.stringify(pathToFileURL(join(root, p.endsWith(".js") ? p : `${p}.js`)).href)}`);
    const file = join(tmp, route.replace(/[\/\[\]]/g, "_") + ".mjs");
    writeFileSync(file, src);
    const mod = await import(pathToFileURL(file).href);
    const res = await mod.GET(new Request("https://example.test/x"), { params: Promise.resolve({}) });
    const body = await res.json();
    check(`${route}: 410`, res.status === 410, String(res.status));
    check(`${route}: no-store`, res.headers.get("cache-control") === "no-store", res.headers.get("cache-control"));
    check(`${route}: retired with official URL`, body.retired === true && OFFICIAL_URLS.includes(body.official), JSON.stringify(body));
  }
} finally {
  rmSync(tmp, { recursive: true, force: true });
}

// 6. The hourly logger is a no-op: no feed read, no write, exit 0.
const logger = read(LOGGER);
check("logger reads no feed", !/fetch\(|https?:\/\//.test(logger));
check("logger writes nothing", !/writeFileSync|appendFileSync/.test(logger));
const historyBefore = HISTORY_FILE ? read(HISTORY_FILE) : null;
const run = spawnSync(process.execPath, [join(root, LOGGER)], { cwd: root, encoding: "utf8", env: { PATH: process.env.PATH } });
check("logger exits 0", run.status === 0, String(run.status));
check("logger prints the dormant line", run.stdout.includes("history unchanged (site dormant since Dec 11, 2026)"), run.stdout);
if (HISTORY_FILE) check("history file unchanged", read(HISTORY_FILE) === historyBefore);

// 7. The status history page is a dated archive.
const hist = read(HISTORY_PAGE);
check("history page: record ends line", hist.includes("This record ends on December 11, 2026. For current conditions, check"));

if (failures) { console.log(`${failures} failed`); process.exit(1); }
console.log("all passed");
