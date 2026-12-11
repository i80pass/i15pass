// Caltrans District 8 data layer for the Cajon Pass corridor.
//
// Cajon Pass is a California corridor on a Nevada 511 site. Its verdict,
// chain controls, lane closures, and cameras come from Caltrans, not
// NDOT, and this layer translates them into the same internal shapes
// lib/ndot.js returns, so every page component renders a Cajon verdict
// exactly the way it renders a Nevada one. Agency credit follows the
// corridor (corridor.dataCreditShort), never the site default.
//
// Sources (public, no key): the District 8 JSON feeds on
// cwwp2.dot.ca.gov: cc (chain controls), lcs (lane closures), cctv
// (camera inventory). Camera inventory is snapshot only, from
// lib/caltrans-cameras.json, refreshed by
// scripts/refresh-caltrans-cameras.mjs; no live call fires for
// inventory during a render or a build.
//
// Caching follows the strict verdict model (Round 2, Nov 27,
// 2026, the i77pass pattern): both feeds behind this verdict (cc
// and lcs) are served from cache only inside a 60 second freshness
// window. Past it, a render waits for a fresh fetch bounded by an
// 8 second deadline, and a failed, hung, malformed, or empty
// refresh returns null so the page renders STATUS UNAVAILABLE. A
// stale verdict copy is never served. Failed reads are memoized
// for only 10 seconds. Feed timestamps in these files are
// Pacific local date and time with no timezone field; pacificEpoch
// converts them honestly, the way the sister Caltrans site does.
//
// CHAIN TRUTH RULE: the traction verdict is built from the parsed chain
// control level (R-0 to R-3), never from a text scan. The standing R-0
// posting literally reads "No chain controls are in effect at this
// time," which contains the word "chain"; a text scan would report
// chains in effect on a clear day.

import snapshot from "./caltrans-cameras.json";
import { shouldRefreshAhead, createAheadRunner } from "./refresh-ahead";

const FEED_BASE = "https://cwwp2.dot.ca.gov/data/d8";

export function cleanText(value) {
  if (value === null || value === undefined) return "";
  return String(value)
    .replace(/&mdash;/gi, ",")
    .replace(/&ndash;/gi, ",")
    .replace(/&#[xX]2014;/g, ",")
    .replace(/&#[xX]2013;/g, ",")
    .replace(/&#8212;/g, ",")
    .replace(/&#8211;/g, ",")
    .replace(/—/g, ", ")
    .replace(/–/g, ", ")
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\s+,/g, ",")
    .replace(/,\s*,/g, ",")
    .replace(/\s{2,}/g, " ")
    .trim();
}

function inBbox(lat, lon, bbox) {
  if (!bbox || lat === null || lat === undefined || lon === null || lon === undefined) return false;
  return lat >= bbox.south && lat <= bbox.north && lon >= bbox.west && lon <= bbox.east;
}

// ---- Feed loading ---------------------------------------------------------

const feedCache = new Map();

// STRICT VERDICT MODEL (Round 2, Nov 27, 2026): the values below
// govern both datasets that feed the verdict (cc and lcs). Inside
// the freshness window a settled value is served from cache. Past
// it the render awaits a fresh fetch, bounded by the deadline,
// and any failure renders STATUS UNAVAILABLE. The old bounded
// stale serving (a settled copy re-served while refreshes failed,
// capped only at 60 minutes) is removed: it let a process show an
// old verdict after the source had already changed.
const VERDICT_TTL_MS = 60_000;
const VERDICT_DEADLINE_MS = 8_000;
const NEG_TTL_MS = 10_000;

function awaitWithDeadline(promise, ms) {
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(null), ms);
    promise.then(
      (v) => { clearTimeout(timer); resolve(v); },
      () => { clearTimeout(timer); resolve(null); }
    );
  });
}

// Refresh ahead (SPEED, Dec 9, 2026, B-159): lib/refresh-ahead.js.
const feedAhead = createAheadRunner(feedCache, VERDICT_TTL_MS);

function startFeedFetch(kind) {
  const existing = feedCache.get(kind);
  if (existing && existing.promise) return existing.promise;
  // A refresh ahead already pulling this feed: join it.
  const aheadRun = feedAhead.running(kind);
  if (aheadRun) return aheadRun;
  const staleSettledAt = existing ? existing.settledAt : undefined;
  const promise = fetchFeed(kind);
  promise.then((v) => {
    if (v !== null) {
      feedCache.set(kind, { value: v, settledAt: Date.now(), expiresAt: Date.now() + VERDICT_TTL_MS });
    } else {
      // Fail closed: a failed refresh never re-serves the previous
      // settled copy. The failure itself is memoized briefly so a
      // dead feed is not hammered on every render.
      feedCache.set(kind, { value: null, expiresAt: Date.now() + NEG_TTL_MS });
    }
  });
  feedCache.set(kind, {
    promise,
    value: undefined,
    settledAt: staleSettledAt,
    expiresAt: 0,
  });
  return promise;
}

// One District 8 feed read. Resolves the record list, or null on any
// failure, a non OK answer, a malformed body or a body below its floor.
function fetchFeed(kind) {
  const url = `${FEED_BASE}/${kind}/${kind}StatusD08.json`;
  return (async () => {
    try {
      const res = await fetch(url, {
        cache: "no-store",
        signal: AbortSignal.timeout(20_000),
      });
      if (!res.ok) return null;
      const data = await res.json();
      if (!Array.isArray(data?.data)) return null;
      // Fail-open guard (prevention phase 1, Nov 25, 2026): these
      // are full district datasets (District 8 chain controls 79
      // records and lane closures 613 records at the phase 1 probe).
      // A body far below normal size, about 25 percent of typical,
      // is a truncated or broken read, not a quiet district: before
      // this floor a near empty lcs body settled as "no closures on
      // Cajon Pass". Below the floor the read fails and the verdict
      // renders STATUS UNAVAILABLE.
      const floor = kind === "lcs" ? 150 : 20;
      if (data.data.length < floor) return null;
      return data.data;
    } catch {
      return null;
    }
  })();
}

// Staleness guard (network wide standard, Nov 25, 2026): past 60
// minutes since a feed last settled successfully, the verdict fails
// closed (STATUS UNAVAILABLE) instead of serving the last known
// snapshot. Keyed on the snapshot behind the render, not on the
// chain control stamp: the standing R-0 posting has not changed in
// years, so its stamp cannot tell a frozen feed from a clear road.
const MAX_DATA_AGE_MS = 60 * 60 * 1000;

function snapshotStale(kind) {
  const hit = feedCache.get(kind);
  if (!hit || hit.settledAt == null) return true;
  return Date.now() - hit.settledAt > MAX_DATA_AGE_MS;
}

// Dual timestamps (prevention phase 3, Nov 25, 2026): the settled
// snapshot time for a feed, in epoch ms, or null when it has never
// settled successfully. Printed beside the Caltrans agency stamp as
// our verified time.
function feedSettledAt(kind) {
  const hit = feedCache.get(kind);
  return hit && hit.settledAt != null ? hit.settledAt : null;
}

async function feed(kind) {
  const hit = feedCache.get(kind);
  if (hit && hit.value != null && Date.now() < (hit.expiresAt || 0)) {
    if (shouldRefreshAhead(hit)) feedAhead.start(kind, () => fetchFeed(kind));
    return hit.value;
  }
  if (hit && hit.value === null && Date.now() < (hit.expiresAt || 0)) {
    return null;
  }
  // Past the freshness window (or no settled value): the render
  // waits for a fresh fetch, bounded by the deadline. A failed,
  // hung, malformed, or empty refresh resolves null and the
  // corridor renders STATUS UNAVAILABLE.
  return awaitWithDeadline(startFeedFetch(kind), VERDICT_DEADLINE_MS);
}

// Caltrans timestamps are Pacific local "YYYY-MM-DD" plus "HH:MM:SS"
// with no offset. Convert through the America/Los_Angeles zone so the
// epoch is right in both standard and daylight time.
function pacificEpoch(dateStr, timeStr) {
  if (!dateStr || !timeStr) return 0;
  const m = String(dateStr).match(/(\d{4})-(\d{2})-(\d{2})/);
  const t = String(timeStr).match(/(\d{2}):(\d{2})(?::(\d{2}))?/);
  if (!m || !t) return 0;
  const utcGuess = Date.UTC(+m[1], +m[2] - 1, +m[3], +t[1], +t[2], +(t[3] || 0));
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Los_Angeles",
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit",
    hour12: false,
  }).formatToParts(new Date(utcGuess));
  const p = {};
  for (const part of parts) p[part.type] = part.value;
  const asUtc = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second);
  return Math.floor((utcGuess - (asUtc - utcGuess)) / 1000);
}

// ---- Chain controls ---------------------------------------------------------

function chainRecords(data) {
  if (!data) return [];
  const out = [];
  for (const r of data) {
    const c = r?.cc;
    // District 8 carries the posting under statusData (status,
    // statusDescription, statusTimestamp); currentCondition is the
    // District 7 naming and is kept as a fallback only.
    const cond = c?.statusData || c?.currentCondition;
    if (!cond) continue;
    if (String(c.inService).toLowerCase() === "false") continue;
    const ts = cond.statusTimestamp || cond.conditionTimestamp || {};
    out.push({
      route: c.location?.route || "",
      locationName: cleanText(c.location?.locationName || ""),
      nearbyPlace: cleanText(c.location?.nearbyPlace || ""),
      lat: parseFloat(c.location?.latitude),
      lon: parseFloat(c.location?.longitude),
      status: cond.status || "",
      description: cleanText(cond.statusDescription || ""),
      sinceEpoch: pacificEpoch(ts.statusDate || ts.conditionDate, ts.statusTime || ts.conditionTime),
    });
  }
  return out;
}

function chainLevel(rec) {
  const m = String(rec.status || "").match(/R-?(\d)/i);
  return m ? parseInt(m[1], 10) : 0;
}

export function corridorChainControls(records, corridor) {
  if (!records?.length || !corridor?.bbox) return [];
  return records.filter(
    (c) => c.route === "I-15" && inBbox(c.lat, c.lon, corridor.bbox)
  );
}

// ---- Lane closures ----------------------------------------------------------

function closureRecords(data) {
  if (!data) return [];
  const out = [];
  for (const r of data) {
    const l = r?.lcs;
    if (!l?.location || !l?.closure) continue;
    const begin = l.location.begin || {};
    const end = l.location.end || {};
    const ts = l.closure.closureTimestamp || {};
    out.push({
      beginRoute: begin.beginRoute || "",
      endRoute: end.endRoute || "",
      beginName: cleanText(begin.beginLocationName || ""),
      endName: cleanText(end.endLocationName || ""),
      beginLat: parseFloat(begin.beginLatitude),
      beginLon: parseFloat(begin.beginLongitude),
      endLat: parseFloat(end.endLatitude),
      endLon: parseFloat(end.endLongitude),
      direction: l.location.travelFlowDirection || "",
      typeOfClosure: l.closure.typeOfClosure || "",
      facility: cleanText(l.closure.facility || l.location.facility || ""),
      typeOfWork: cleanText(l.closure.typeOfWork || ""),
      lanesClosed: parseInt(l.closure.lanesClosed, 10) || 0,
      totalLanes: parseInt(l.closure.totalExistingLanes, 10) || 0,
      startEpoch: parseInt(ts.closureStartEpoch, 10) || 0,
      endEpoch: parseInt(ts.closureEndEpoch, 10) || 0,
      endIndefinite: String(ts.isClosureEndIndefinite).toLowerCase() === "true",
      recordEpoch: parseInt(r.recordTimestamp?.recordEpoch, 10) || 0,
    });
  }
  return out;
}

export function corridorClosures(records, corridor) {
  if (!records?.length || !corridor?.bbox) return [];
  const now = Math.floor(Date.now() / 1000);
  return records.filter((c) => {
    const routeOk =
      (c.beginRoute === "I-15" || c.endRoute === "I-15");
    if (!routeOk) return false;
    // Span aware assignment (prevention phase 1, Nov 25, 2026):
    // a closure is on the corridor when its begin to end span
    // overlaps the corridor box, not only when an endpoint lands
    // inside it. The old either endpoint test missed a closure
    // whose span crosses the whole pass with both endpoints
    // outside the box. Range overlap on both axes covers endpoints
    // inside, spans crossing, and spans enclosing the box.
    const endOk = Number.isFinite(c.endLat) && Number.isFinite(c.endLon);
    const latLo = endOk ? Math.min(c.beginLat, c.endLat) : c.beginLat;
    const latHi = endOk ? Math.max(c.beginLat, c.endLat) : c.beginLat;
    const lonLo = endOk ? Math.min(c.beginLon, c.endLon) : c.beginLon;
    const lonHi = endOk ? Math.max(c.beginLon, c.endLon) : c.beginLon;
    const inBox =
      Number.isFinite(latLo) && Number.isFinite(lonLo) &&
      latHi >= corridor.bbox.south && latLo <= corridor.bbox.north &&
      lonHi >= corridor.bbox.west && lonLo <= corridor.bbox.east;
    if (!inBox) return false;
    if (c.startEpoch && c.startEpoch > now) return false;
    if (!c.endIndefinite && c.endEpoch && c.endEpoch < now) return false;
    return true;
  });
}

// Ramp facility (S-703, Dec 11, 2026): Caltrans District 8 record
// T15BA-0001-2026-12-11-10:15:00 is facility "Off Ramp", typeOfClosure
// Full, lanesClosed All of 1 existing lane, at one postmile. The verdict
// read it as a full I-15 closure and Cajon Pass showed CLOSED,
// "northbound side fully closed", while the mainline was open. A record
// whose facility field names a ramp closes that ramp, not the freeway,
// so it never drives the corridor verdict; it is still listed below the
// verdict as a ramp closure. A blank, missing or unknown facility (or
// "Mainline") stays a mainline closure, so unsure records still read
// CLOSED.
const RAMP_FACILITY = /^\s*(?:off|on|exit|entrance)?[\s-]*ramps?\s*$/i;
export function isRampFacility(c) {
  return RAMP_FACILITY.test(String(c?.facility || "")) && String(c?.facility || "").trim() !== "";
}

function isFullClosureRecord(c) {
  if (isRampFacility(c)) return false;
  if (/^full/i.test(c.typeOfClosure || "")) return true;
  return c.totalLanes > 0 && c.lanesClosed >= c.totalLanes;
}

function closureEvent(c) {
  const full = isFullClosureRecord(c);
  const where =
    c.beginName && c.endName && c.beginName !== c.endName
      ? `from ${c.beginName} to ${c.endName}`
      : c.beginName
        ? `at ${c.beginName}`
        : "on this stretch";
  const ramp = isRampFacility(c);
  const lanes = ramp
    ? `${c.facility.replace(/^\s*\w/, (m) => m.toUpperCase())} closed`
    : full
    ? "All lanes are closed"
    : c.lanesClosed > 0
      ? `${c.lanesClosed} of ${c.totalLanes || "?"} lanes closed`
      : cleanText(c.typeOfClosure || "Lane closure");
  const comment = cleanText(
    `${lanes} ${where}${c.direction ? `, ${c.direction.toLowerCase()}bound,` : ""} for ${c.typeOfWork ? c.typeOfWork.toLowerCase() : "road work"}.`
  );
  return {
    RoadwayName: "I-15",
    EventType: ramp ? "Ramp Closure" : full ? "Full Closure" : "Lane Closure",
    EventSubType: c.typeOfWork || "",
    Comment: comment,
    IsFullClosure: full,
    direction: c.direction || "",
  };
}

// ---- Corridor status roll-up (NDOT shape) -----------------------------------

export async function getCaltransCorridorStatus(corridor) {
  const [ccData, lcsData] = await Promise.all([feed("cc"), feed("lcs")]);
  const controls = corridorChainControls(chainRecords(ccData), corridor);
  const closures = corridorClosures(closureRecords(lcsData), corridor);
  const events = closures.map(closureEvent);

  const segments = controls.map((c) => ({
    RoadwayName: "I-15",
    LocationDescription: c.locationName,
    statusText: c.description,
    secondary: [],
    LastUpdated: c.sinceEpoch || 0,
  }));

  const maxLevel = controls.reduce((mx, c) => Math.max(mx, chainLevel(c)), 0);
  const traction =
    maxLevel > 0
      ? {
          inEffect: true,
          kind: "chains",
          raw: controls
            .filter((c) => chainLevel(c) > 0)
            .map((c) => `${c.locationName}: ${c.description}`)
            .join(" | ")
            .slice(0, 400),
        }
      : { inEffect: false, kind: null, raw: null };

  const fullDirs = new Set(
    events.filter((e) => e.IsFullClosure).map((e) => e.direction).filter(Boolean)
  );
  // A full closure in ANY one direction closes the corridor verdict,
  // the same rule the NDOT side of this site and every sibling site
  // applies: a closure from the authority outranks chain controls on
  // every status surface. (Before Nov 19, 2026 this required full
  // closures in both directions, or an unstated direction, before the
  // verdict would say closed, so a one direction full closure on
  // Cajon Pass rendered OPEN on the banner while the closures page
  // listed it as CLOSED.) closedDirections keeps the direction detail
  // for the sentence below.
  const closed = events.some((e) => e.IsFullClosure);

  // The chain stamp is the last time the posted level CHANGED; the
  // standing R-0 posting for this pass has not changed in years, so an
  // ancient stamp is not a report time and is not shown as one. A fresh
  // stamp (a control actually posted or lifted) always shows.
  const nowSec = Math.floor(Date.now() / 1000);
  const chainStamp = controls.reduce((mx, c) => Math.max(mx, c.sinceEpoch || 0), 0);
  const closureStamp = closures.reduce((mx, c) => Math.max(mx, c.recordEpoch || 0), 0);
  const updatedAt =
    (chainStamp && nowSec - chainStamp < 7 * 86400 ? chainStamp : 0) ||
    (closureStamp && nowSec - closureStamp < 7 * 86400 ? closureStamp : 0) ||
    null;

  // Fail closed (Nov 25, 2026): live used to mean only that the
  // chain control feed answered, so a failed lane closure (lcs) read
  // rendered as an open road with no closures. A failed lcs read, or
  // either feed's snapshot older than the staleness cap, now renders
  // STATUS UNAVAILABLE instead of a verdict.
  // Fail closed (Dec 4, 2026): chainLevel reads 0 from any status
  // string without an R level in it, so a corridor posting with a
  // blank or reshaped status (say "CHAINS REQUIRED" or "") would
  // render "No chain controls are in effect" over a posting this
  // layer cannot read. Every in corridor posting must carry a
  // parseable R level, or the verdict renders STATUS UNAVAILABLE.
  const chainUnreadable = controls.some((c) => !/R-?\d/i.test(String(c.status || "")));
  const live = Boolean(ccData) && lcsData !== null && !chainUnreadable &&
    !snapshotStale("cc") && !snapshotStale("lcs");
  // Our verified time: the oldest settled snapshot of the two feeds
  // behind this verdict, in epoch seconds like updatedAt.
  const settledAts = [feedSettledAt("cc"), feedSettledAt("lcs")].filter((t) => t != null);
  const verifiedAt = settledAts.length ? Math.floor(Math.min(...settledAts) / 1000) : null;
  return {
    live,
    closed,
    closedDirections: [...fullDirs],
    segments,
    events,
    traction,
    updatedAt,
    verifiedAt,
  };
}

export function caltransStatusSentence(corridor, status) {
  if (!status.live) {
    return `${corridor.name} conditions, cameras, and chain controls will show live here from Caltrans the moment the feed answers. Until then, check Caltrans QuickMap for the official word before you drive.`;
  }
  const seg = status.segments[0];
  // Strip the posting's own closing period so the sentence never
  // reads "..". (Scout B-145, Dec 5, 2026.)
  const postedText = seg?.statusText ? String(seg.statusText).trim().replace(/[.\s]+$/, "") : "";
  const posted = postedText ? ` Caltrans posts for the pass: ${postedText}.` : "";
  if (status.closed) {
    // One direction fully closed: name the direction, so the sentence
    // stays exact about which side of the road is shut.
    if (status.closedDirections?.length === 1) {
      const dir = String(status.closedDirections[0]).toLowerCase();
      return `The ${dir}bound side of ${corridor.name} is fully closed right now according to Caltrans. Do not start the drive in that direction; check the closures list below and Caltrans QuickMap before you go.${posted}`;
    }
    return `${corridor.name} is closed right now according to Caltrans. Do not start the drive; check the closures list below and Caltrans QuickMap before you go.${posted}`;
  }
  const restriction = status.traction.inEffect
    ? ` Chain controls are in effect on this corridor right now. The chain law section below explains what California's R1, R2, and R3 levels require.`
    : /no chain controls/i.test(postedText)
      ? "" // the standing R-0 posting above already says it once
      : " No chain controls are in effect on this corridor right now.";
  return `${corridor.name} is open.${posted}${restriction}`;
}

// ---- Cameras (snapshot only) --------------------------------------------------

function normalizeCaltransCamera(c, sortOrder) {
  const location = cleanText(String(c.name || "").replace(/^I-15\s*:\s*\(\d+\)\s*/, ""));
  return {
    id: `ct-${c.index}`,
    source: "Caltrans",
    roadway: "I-15",
    direction: "",
    location: location || `I-15 camera ${c.index}`,
    lat: c.lat,
    lon: c.lon,
    sortOrder,
    corridorSlug: "cajon-pass",
    views: [
      {
        id: `ct-${c.index}`,
        url: c.imageUrl,
        description: location,
      },
    ],
  };
}

export function getAllCaltransCameras() {
  const list = Array.isArray(snapshot.cameras) ? snapshot.cameras : [];
  return list.map((c, i) => normalizeCaltransCamera(c, i + 1));
}

export async function getCaltransCorridorCameras(corridor) {
  if (!corridor?.bbox) return [];
  return getAllCaltransCameras().filter((c) => inBbox(c.lat, c.lon, corridor.bbox));
}

