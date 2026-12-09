#!/usr/bin/env node
// SPEED (Dec 7, 2026, 9:43 AM run): third party tags must start only
// after the lead still's largest paint is on screen, so PageSpeed's
// simulated LCP never counts them (S-356: 2.63 s vs 5.44 and 6.56 s on
// one build, with about 414 KB of gtag and ad code ending at 2,101 to
// 2,187 ms, right after the still at 2,061 ms). Port of the i80pass
// gate (pass-network-ops C-516); GA tags only, ad code untouched.
// Run: node tests/after-lcp-gate.test.mjs
import { readFileSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, join } from "node:path";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => { try { return readFileSync(join(root, p), "utf8"); } catch { return ""; } };
let failures = 0;
const check = (n, ok) => { console.log(`${ok ? "PASS" : "FAIL"} ${n}`); if (!ok) failures++; };

let lib = null;
try { lib = await import(pathToFileURL(join(root, "lib/after-lcp.js")).href); } catch { lib = null; }
check("lib/after-lcp.js exports whenLcpPainted", typeof lib?.whenLcpPainted === "function");

// A fake window: manual load event, manual LCP entries, manual clock.
function fakeWindow({ lcp = true } = {}) {
  const listeners = {};
  const timers = [];
  const observers = [];
  let now = 0;
  const win = {
    document: { readyState: "loading" },
    addEventListener: (t, fn) => { (listeners[t] ||= []).push(fn); },
    setTimeout: (fn, ms) => { timers.push({ at: now + ms, fn }); return timers.length; },
    requestIdleCallback: (fn) => { timers.push({ at: now + 1, fn }); },
  };
  if (lcp) {
    win.PerformanceObserver = class {
      constructor(cb) { this.cb = cb; observers.push(this); }
      observe() {}
      disconnect() { this.off = true; }
    };
    win.PerformanceObserver.supportedEntryTypes = ["largest-contentful-paint", "paint"];
  }
  return {
    win,
    load() { win.document.readyState = "complete"; for (const fn of listeners.load || []) fn(); },
    lcpEntry() { for (const o of observers) if (!o.off) o.cb({ getEntries: () => [{ startTime: 1 }] }); },
    advance(ms) {
      now += ms;
      for (const t of timers.filter((x) => !x.done && x.at <= now)) { t.done = true; t.fn(); }
    },
  };
}
const tick = () => new Promise((r) => setTimeout(r, 0));
async function state(p) { let done = false; p.then(() => { done = true; }); for (let i = 0; i < 5; i++) await tick(); return done; }

if (lib) {
  const Q = lib.QUIET_MS;
  check("quiet spell is 100 to 500 ms", Q >= 100 && Q <= 500);
  // 1. The real browser order seen this run: text entry first, load,
  // then the still's entry just after load. Must wait for the still.
  {
    const f = fakeWindow();
    const p = lib.whenLcpPainted(f.win);
    f.lcpEntry(); await tick(); f.advance(5);          // H1 text at about 30 ms
    f.load(); await tick(); f.advance(8);              // load at 324 ms
    check("load after a text entry does not release the scripts at once", !(await state(p)));
    f.lcpEntry(); await tick();                         // still at 332 ms
    f.advance(Q - 5);
    check("the still's entry after load restarts the quiet spell", !(await state(p)));
    f.advance(10); await tick(); f.advance(5);
    check("a quiet spell after the still's entry releases them", await state(p));
  }
  // 2. Entries before load only: wait for load, then the quiet spell.
  {
    const f = fakeWindow();
    const p = lib.whenLcpPainted(f.win);
    f.lcpEntry(); await tick(); f.advance(Q * 4);
    check("entries before load never release them", !(await state(p)));
    f.load(); await tick(); f.advance(Q + 10); await tick(); f.advance(5);
    check("load then a quiet spell releases them", await state(p));
  }
  // 3. No LCP entry type (Safari, Firefox): old behaviour, load plus idle.
  {
    const f = fakeWindow({ lcp: false });
    const p = lib.whenLcpPainted(f.win);
    f.advance(5);
    check("no LCP support: nothing before load", !(await state(p)));
    f.load(); await tick(); f.advance(5);
    check("no LCP support: load plus idle releases them", await state(p));
  }
  // 4. Entries that never stop: the fallback always loads the tags.
  {
    const f = fakeWindow();
    const p = lib.whenLcpPainted(f.win);
    f.load(); await tick();
    for (let ms = 0; ms < lib.FALLBACK_MS - 20; ms += Q / 2) { f.lcpEntry(); await tick(); f.advance(Q / 2); }
    check("endless entries: still waiting just before the fallback", !(await state(p)));
    f.advance(40); await tick(); f.advance(5);
    check("endless entries: the fallback releases them", await state(p));
    check("fallback is between 1 and 5 seconds", lib.FALLBACK_MS >= 1000 && lib.FALLBACK_MS <= 5000);
  }
}

// The component and its use in the layout.
const comp = read("components/AfterLcp.js");
check("AfterLcp is a client component", /^"use client";/.test(comp));
check("AfterLcp renders nothing until whenLcpPainted resolves", /whenLcpPainted\(\)\.then/.test(comp) && /return ready \? children : null;/.test(comp));
const layout = read("app/layout.js");
check("layout imports AfterLcp", /import AfterLcp from "@\/components\/AfterLcp";/.test(layout));
const gate = (layout.match(/<AfterLcp>([\s\S]*?)<\/AfterLcp>/) || ["", ""])[1];
check("the gtag/js loader sits inside AfterLcp", /<Script src=\{`https:\/\/www\.googletagmanager\.com\/gtag\/js\?id=/.test(gate));
check("the ga-init tag sits inside AfterLcp", /<Script id="ga-init" strategy="lazyOnload">/.test(gate));
check("no GA tag left outside AfterLcp", (layout.match(/googletagmanager\.com\/gtag\/js/g) || []).length === 1 && (layout.match(/id="ga-init"/g) || []).length === 1);

if (failures) { console.log(`\n${failures} FAILED`); process.exit(1); }
console.log("\nall passed");
