#!/usr/bin/env node
// SAFETY (CLAUDE.md rule 7), SPEED track, Dec 10, 2026, 5:43 PM run
// (run: node tests/advisory-dev-lint-tooling.test.mjs). npm audit flagged
// the lint tooling: cross-spawn 7.0.6 under eslint (critical,
// GHSA-ghv9-86vm-4v8m and two more, Windows only) and minimatch below
// 11.0.8 under typescript-eslint (moderate, GHSA-g3hv-75wg-m249). Both run
// only at lint time on our own files and never reach a visitor, but a
// flagged version is a SAFETY item. npm audit fix moved them to patched
// releases; runtime packages keep their exact versions. Fails before: the
// lockfile holds cross-spawn 7.0.6. Passes after.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const lock = JSON.parse(readFileSync(join(root, "package-lock.json"), "utf8"));
let failures = 0;
const check = (n, ok) => { console.log(`${ok ? "PASS" : "FAIL"} ${n}`); if (!ok) failures++; };
const copies = (name) => Object.entries(lock.packages || {}).filter(([k]) => k === `node_modules/${name}` || k.endsWith(`/node_modules/${name}`));
const parse = (v) => v.split("-")[0].split(".").map(Number);
const ge = (v, min) => { const a = parse(v), b = parse(min); for (let i = 0; i < 3; i++) { if (a[i] !== b[i]) return a[i] > b[i]; } return true; };
check("every cross-spawn 7 copy is 7.1.2 or later", copies("cross-spawn").every(([, v]) => !v.version || parse(v.version)[0] !== 7 || ge(v.version, "7.1.2")));
check("every minimatch 7 to 11 copy is 11.0.8 or later", copies("minimatch").every(([, v]) => !v.version || parse(v.version)[0] < 7 || ge(v.version, "11.0.8")));
check("every typescript-eslint package is 8.72.3 or later", copies("typescript-eslint").every(([, v]) => !v.version || ge(v.version, "8.72.3")));
const pin = (name, ver) => check(`${name} stays ${ver}`, lock.packages?.[`node_modules/${name}`]?.version === ver);
pin("next", "16.5.1"); pin("react", "19.2.9"); pin("react-dom", "19.2.9");
console.log(failures ? `\n${failures} FAILED` : "\nALL PASS");
process.exit(failures ? 1 : 0);
