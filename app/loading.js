// Reserves more than one screen so the footer starts below the fold and
// nothing visible shifts when the live page streams in (SPEED, Dec 9, 2026:
// whitepasslive /cameras live CLS 0.615, S-475; same guard as i70pass Dec 5).
export default function Loading() {
  return (
    <main style={{ minHeight: "120vh" }} className="px-container-padding-mobile md:px-container-padding-desktop pb-20 md:pb-12">
      <div className="glass-card rounded-2xl p-5 animate-pulse">
        <p className="text-sm font-bold text-secondary">Reading the live feed from Nevada 511…</p>
      </div>
    </main>
  );
}
