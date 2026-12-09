import Link from "next/link";

// Camera cards in the order given (callers pass driving order). The grid
// follows the network camera grid rule: 1 column on phones, 2 across on
// small tablets, 3 across on iPad and desktop, gap 4, every still in a
// 4:3 frame with object-cover. Real stills only: agency frames loaded
// live from the source service, with the agency credited on every page
// that renders this grid. Callers render the grid only when a corridor
// actually has frames, so no placeholder or sample still ever appears.
export default function CameraGrid({ cameras, showCorridor = false }) {
  if (!cameras?.length) {
    return (
      <div className="glass-card rounded-2xl p-4 text-sm text-secondary leading-relaxed">
        No camera frames are listed for this stretch right now.
      </div>
    );
  }
  // SPEED (Dec 8, 2026): the first still is the page's largest paint on
  // /cajon-pass and the other corridor pages (Gus weekly speed, #19:
  // /cajon-pass LCP 5.35 s, score 77, the worst main page in the network).
  // loading="lazy" made the browser hold that request until layout, so it
  // now loads eager at high priority; every other still stays lazy.
  // Guarded by tests/camera-grid-lead-eager.test.mjs.
  let shown = 0;
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
      {cameras.flatMap((cam) =>
        cam.views.map((view) => {
          const lead = shown++ === 0;
          const card = (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={view.url} alt={`${cam.location || "Road camera"} live still`} loading={lead ? "eager" : "lazy"} fetchPriority={lead ? "high" : undefined} width="320" height="240" className="w-full aspect-[4/3] object-cover bg-surface-container" />
              <div className="p-3">
                <p className="text-sm font-bold text-on-surface leading-snug">{cam.location || `Camera ${view.id}`}</p>
                <p className="text-xs text-secondary mt-0.5">
                  {showCorridor && cam.roadway ? `${cam.roadway} | ` : ""}{cam.direction || ""} Live still, {cam.source === "Caltrans" ? "Caltrans" : "Nevada 511"}
                </p>
              </div>
            </>
          );
          // Caltrans cameras (Cajon Pass) have detail pages at
          // /camera/{id}; Nevada cameras do not, by NDOT policy, so
          // only Caltrans cards link.
          return cam.source === "Caltrans" ? (
            <Link key={view.id} href={`/camera/${view.id}`} className="glass-card rounded-2xl overflow-hidden block">{card}</Link>
          ) : (
            <div key={view.id} className="glass-card rounded-2xl overflow-hidden block">{card}</div>
          );
        })
      )}
    </div>
  );
}
