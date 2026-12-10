"use client";

import { useState } from "react";

// Camera Tour (PARITY, Dec 10, 2026): the i80pass homepage tour under the
// webcams (i80 components/CameraNavigatorClient.js), stills only. It walks
// every camera the page shows, in driving order. Cameras come in the same
// shape components/CameraGrid.js reads (location, roadway, source, views
// with url), and every view is one stop, so the tour shows exactly the
// still the grid shows. The first view uses the grid's exact still URL so
// the browser reuses that download; Previous and Next refresh the still
// with a cache busting query. Buttons wrap around at the ends and are
// always the site blue. Plain img on purpose: live agency stills, never
// next/image. This site carries Caltrans stills only, never NDOT images.
export default function CameraTour({ cameras }) {
  const [index, setIndex] = useState(0);
  const [stamp, setStamp] = useState(null);
  const stops = [];
  const seen = new Set();
  for (const cam of cameras || []) {
    for (const view of cam?.views || []) {
      if (!view?.url || seen.has(view.id)) continue;
      seen.add(view.id);
      stops.push({
        id: view.id,
        name: cam.location || `Camera ${view.id}`,
        place: [cam.roadway, cam.direction, `Live still, ${cam.source === "Caltrans" ? "Caltrans" : "Nevada 511"}`].filter(Boolean).join(" · "),
        image: view.url,
      });
    }
  }
  if (stops.length < 2) return null;
  const safeIndex = Math.min(index, stops.length - 1);
  const c = stops[safeIndex];
  const src = stamp ? `${c.image}${c.image.includes("?") ? "&" : "?"}t=${stamp}` : c.image;
  const prev = () => { setStamp(Date.now()); setIndex((i) => (i - 1 + stops.length) % stops.length); };
  const next = () => { setStamp(Date.now()); setIndex((i) => (i + 1) % stops.length); };

  return (
    <div className="mt-4 rounded-2xl border border-primary/40 bg-white p-3">
      <div className="flex items-center gap-2 px-1">
        <span className="material-symbols-outlined text-[18px] text-primary">videocam</span>
        <span className="text-xs font-bold uppercase tracking-widest text-on-surface">Camera Tour</span>
      </div>
      <div className="mt-2 bg-white border border-[#e2e8f0] rounded-2xl overflow-hidden shadow-[0_4px_16px_rgba(15,23,42,0.06)]">
        <div className="px-4 pt-4 pb-3">
          <p className="text-sm font-bold text-on-surface">{c.name}</p>
          {c.place && <p className="text-xs text-secondary mt-0.5">{c.place}</p>}
        </div>
        <div className="flex gap-2 px-3 pt-4 pb-4">
          <button
            type="button"
            onClick={prev}
            aria-label="Previous camera"
            style={{ background: "#005288" }}
            className="flex-1 flex items-center justify-center gap-1 py-3 rounded-xl text-white text-xs font-bold uppercase tracking-normal transition-transform active:scale-[0.98] whitespace-nowrap"
          >
            ← Previous Camera
          </button>
          <button
            type="button"
            onClick={next}
            aria-label="Next camera"
            style={{ background: "#005288" }}
            className="flex-1 flex items-center justify-center gap-1 py-3 rounded-xl text-white text-xs font-bold uppercase tracking-normal transition-transform active:scale-[0.98] whitespace-nowrap"
          >
            Next Camera →
          </button>
        </div>
        <div className="relative bg-black aspect-[4/3]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt={`${c.name} live still`} loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-cover" />
        </div>
        <div className="px-4 py-4">
          <div className="relative h-1 rounded bg-slate-200">
            <div
              className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-5 h-5 rounded-full border-2 border-white shadow"
              style={{ background: "#003a63", left: `${(safeIndex / (stops.length - 1)) * 100}%` }}
            />
          </div>
          <p className="text-center text-xs text-secondary mt-2">{safeIndex + 1} of {stops.length}</p>
        </div>
      </div>
    </div>
  );
}
