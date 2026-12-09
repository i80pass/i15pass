// Refresh ahead for the verdict feeds (SPEED track, Dec 9, 2026; B-159,
// the method 395live, grapevinepass and i80pass have run since Dec 5).
//
// The verdict reads (Nevada 511 road conditions, events and dataset
// liveness in lib/ndot.js, the Caltrans District 8 feeds in
// lib/caltrans.js) are served from cache only inside a 60 second
// window. Past it, a render waits for a fresh pull (up to 8 seconds),
// and that wait is what held the i15pass homepage's largest element
// (PageSpeed mobile Dec 9, S-489: score 79, LCP 3.76 s).
//
// With refresh ahead, a render that finds a settled copy older than
// REFRESH_AHEAD_MS, still inside its window, starts the next pull in the
// background and answers at once with the copy it found. With steady
// traffic the new copy settles before the old one expires, so no render
// waits. Nothing here weakens the fail closed rules:
// - a copy is never served past its window (the caller checks expiry
//   before it ever asks for a refresh ahead);
// - a failed or empty refresh ahead changes nothing: the old copy still
//   expires on time, and the next render after that waits and fails
//   closed to STATUS UNAVAILABLE exactly as before;
// - a successful refresh ahead stamps settledAt at the moment it
//   settled, so the 60 minute snapshot age guard reads true time.

export const REFRESH_AHEAD_MS = 30_000;

// True when a settled, unexpired copy is old enough to refresh ahead.
export function shouldRefreshAhead(hit, now = Date.now()) {
  return !!hit && hit.value != null && hit.settledAt != null && !hit.promise &&
    now < (hit.expiresAt || 0) && now - hit.settledAt > REFRESH_AHEAD_MS;
}

// One runner per cache. start() runs the fetcher at most once per key at
// a time; on success the new copy replaces the cache entry with a fresh
// window. running() lets the blocking path join a pull already under way
// instead of starting a second one.
export function createAheadRunner(cache, ttlMs) {
  const inFlight = new Map();
  function start(key, fetcher) {
    if (inFlight.has(key)) return inFlight.get(key);
    const p = (async () => {
      try {
        const v = await fetcher();
        return v === undefined ? null : v;
      } catch {
        return null;
      }
    })();
    inFlight.set(key, p);
    p.then((v) => {
      inFlight.delete(key);
      if (v !== null) {
        const now = Date.now();
        cache.set(key, { value: v, settledAt: now, expiresAt: now + ttlMs });
      }
    });
    return p;
  }
  return { start, running: (key) => inFlight.get(key) || null };
}
