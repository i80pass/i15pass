#!/usr/bin/env node
// SPEED track, Dec 6, 2026, 5:43 PM run (run: node tests/hints-in-html-head.test.mjs).
// Next 16 passes React an onHeaders budget of 6,000 characters by default,
// and every early hint that fits is sent only as an HTTP Link header, never
// as a link tag: the next/font preloads, the CSS preload and the camera host
// preconnects (lib/home-lcp.js). Live on i80pass, the homepage head had no font
// preload and no CloudFront preconnect (S-313, S-314); same template here.
// Fails before: the config sets no budget, so the default 6,000 applies.
// Passes after: the budget is 0 and React writes every hint into the HTML head.
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, join } from "node:path";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
let failures = 0;
const check = (n, ok) => { console.log(`${ok ? "PASS" : "FAIL"} ${n}`); if (!ok) failures++; };

const config = (await import(pathToFileURL(join(root, "next.config.mjs")).href)).default;
check("reactMaxHeadersLength is set", Object.prototype.hasOwnProperty.call(config, "reactMaxHeadersLength"));
check("React early hints never go to a Link header (budget 0)", config.reactMaxHeadersLength === 0);
// The rest of the config is untouched by this change.
check("standalone output kept", config.output === "standalone");
const fonts = (await import("node:fs")).readFileSync(join(root, "app/layout.js"), "utf8");
check("root layout still loads its fonts through next/font", /next\/font\/(google|local)/.test(fonts));

if (failures) { console.log(`${failures} failing`); process.exit(1); }
console.log("all pass");
