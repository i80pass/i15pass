// Third party scripts wait for the lead still's paint (SPEED track,
// Dec 7, 2026, 9:43 AM run).
//
// PageSpeed's mobile LCP is simulated (Lighthouse "Lantern"). It replays
// every request that ENDED before the page's real LCP paint as if it sat
// on the LCP path, on a slow 4G link. Scout's three homepage runs (S-356,
// Dec 7, 8:11 AM) read LCP 2.63, 5.44 and 6.56 s on the same build: in
// the network table the lead still ends at 2,061 ms, the window load
// event fires, and the lazyOnload scripts (gtag/js 183,704 bytes,
// adsbygoogle.js 57,986, then show_ads_impl 172,724) start at 2,101 to
// 2,163 ms and end by 2,187 ms. When the still's paint lands after them
// (their own evaluation holds the main thread), about 414 KB more is
// counted on the LCP path, about 2 s at the simulated 1.6 Mbps, which is
// the gap between the 2.63 s run and the other two.
//
// whenLcpPainted resolves only after the window load event AND a quiet
// spell of QUIET_MS with no new largest-contentful-paint entry, then one
// idle period. The first entry is no proof: in Chromium the H1 text is
// reported first (about 30 ms) and the camera still's entry comes just
// AFTER the load event (load 324 ms, still 332 ms in a real browser test
// this run), so the scripts wait until the entries stop. The browser
// reports an entry only after its frame is on screen, so scripts started
// after the quiet spell cannot sit before the still's paint. Visitors see
// no difference: the same scripts load about a quarter second later.
// Browsers with no LCP entry type (Safari, Firefox) keep the old
// behaviour, load plus idle. FALLBACK_MS after load it resolves whatever
// happens, so a script gated here always loads.
// Guarded by tests/after-lcp-gate.test.mjs.

export const QUIET_MS = 250;
export const FALLBACK_MS = 3000;
export const IDLE_TIMEOUT_MS = 2000;

let shared = null;

function supportsLcp(win) {
  const PO = win.PerformanceObserver;
  return Boolean(PO && Array.isArray(PO.supportedEntryTypes) && PO.supportedEntryTypes.includes("largest-contentful-paint"));
}

function afterIdle(win, resolve) {
  if (typeof win.requestIdleCallback === "function") win.requestIdleCallback(() => resolve(), { timeout: IDLE_TIMEOUT_MS });
  else win.setTimeout(resolve, 200);
}

function whenLoaded(win) {
  return new Promise((resolve) => {
    if (win.document && win.document.readyState === "complete") resolve();
    else win.addEventListener("load", () => resolve(), { once: true });
  });
}

// Calls onEntry for every largest-contentful-paint entry, buffered ones
// included. Returns false when the observer cannot be made.
function watchLcp(win, onEntry) {
  try {
    const observer = new win.PerformanceObserver((list) => {
      if (list.getEntries().length) onEntry();
    });
    observer.observe({ type: "largest-contentful-paint", buffered: true });
    return true;
  } catch {
    return false;
  }
}

export function whenLcpPainted(win = typeof window !== "undefined" ? window : undefined) {
  if (!win) return Promise.resolve();
  if (shared && win === globalThis.window) return shared;
  const p = new Promise((resolve) => {
    const done = () => afterIdle(win, resolve);
    if (!supportsLcp(win)) {
      whenLoaded(win).then(done);
      return;
    }
    let loaded = false;
    let fired = false;
    let quiet = 0;
    const once = () => { if (!fired) { fired = true; done(); } };
    const restartQuiet = () => {
      if (!loaded || fired) return;
      const mine = ++quiet;
      win.setTimeout(() => { if (mine === quiet) once(); }, QUIET_MS);
    };
    if (!watchLcp(win, restartQuiet)) {
      whenLoaded(win).then(done);
      return;
    }
    whenLoaded(win).then(() => {
      loaded = true;
      restartQuiet();
      win.setTimeout(once, FALLBACK_MS);
    });
  });
  if (win === globalThis.window) shared = p;
  return p;
}
