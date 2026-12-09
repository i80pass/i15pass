#!/usr/bin/env node
// SPEED track, Dec 6, 2026, 7:43 PM run (run: node tests/googlebot-metadata-in-head.test.mjs).
// BOARD B-224: Search Console shows no user declared canonical on the pages
// whose generateMetadata awaits Sanity (highway, route, camera, about pages),
// and a declared one on every page with static metadata. Next 16 streams that
// metadata into the body for any user agent outside htmlLimitedBots, and
// Googlebot is outside Next's default list. Fails before: the config sets no
// htmlLimitedBots, so Next's streaming check serves Googlebot streamed
// metadata. Passes after: Googlebot gets blocking metadata (head), visitors
// keep the streamed path, and every bot in Next's own list stays in.
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, join } from "node:path";
import { createRequire } from "node:module";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(join(root, "package.json"));
let failures = 0;
const check = (n, ok) => { console.log(`${ok ? "PASS" : "FAIL"} ${n}`); if (!ok) failures++; };

const config = (await import(pathToFileURL(join(root, "next.config.mjs")).href)).default;
const { shouldServeStreamingMetadata } = require("next/dist/server/lib/streaming-metadata.js");
const { HTML_LIMITED_BOT_UA_RE } = require("next/dist/shared/lib/router/utils/html-bots.js");
// Next turns a RegExp into its source string before the server reads it.
const bots = config.htmlLimitedBots instanceof RegExp ? config.htmlLimitedBots.source : config.htmlLimitedBots;

const UA = {
  googlebotPhone: "Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.6778.204 Mobile Safari/537.36 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
  googlebotDesktop: "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
  adsense: "Mediapartners-Google",
  inspection: "Mozilla/5.0 (compatible; Google-InspectionTool/1.0)",
  bing: "Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)",
  lighthouse: "Mozilla/5.0 (Linux; Android 11; moto g power (2022)) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36 Chrome-Lighthouse",
  chromeAndroid: "Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36",
  iphone: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1",
};
const streams = (ua) => shouldServeStreamingMetadata(ua, bots);

check("htmlLimitedBots is set", typeof bots === "string" && bots.length > 0);
check("Googlebot smartphone gets metadata in the head", !streams(UA.googlebotPhone));
check("Googlebot desktop gets metadata in the head", !streams(UA.googlebotDesktop));
check("Next's own list kept whole", typeof bots === "string" && bots.includes(HTML_LIMITED_BOT_UA_RE.source));
for (const k of ["adsense", "inspection", "bing", "lighthouse"]) check(`${k} still blocking (Next default)`, !streams(UA[k]));
check("Chrome on Android keeps streamed metadata (first paint unchanged)", streams(UA.chromeAndroid));
check("iPhone Safari keeps streamed metadata", streams(UA.iphone));
check("reactMaxHeadersLength 0 kept", config.reactMaxHeadersLength === 0);

if (failures) { console.log(`${failures} failing`); process.exit(1); }
console.log("all pass");
