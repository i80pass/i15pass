import { hasStatusHistory } from "@/lib/status-history-state";
import { SITE } from "@/lib/site-config";
import { CORRIDORS } from "@/lib/corridors";
import { TOWNS } from "@/lib/towns";
import { ROUTES } from "@/lib/routes-data";
import { COMPARES } from "@/lib/compare";
import { getAllCaltransCameras } from "@/lib/caltrans";

// The sitemap lists every indexable page. Embed routes are deliberately
// excluded: they are noindex partner widgets (the idahopass lesson, where
// noindex embed routes shipped in the sitemap).
// No lastModified (Dec 5, 2026, CONTENT track, B-143): every URL used to
// carry the time the sitemap was generated, a lastmod that is never
// accurate and that Google learns to ignore. Same as i80pass.
export default function sitemap() {
  const paths = [
    "/",
    "/live-feed",
    "/alerts",
    "/closures",
    "/chains",
    "/cameras",
    ...getAllCaltransCameras().map((c) => `/camera/${c.views[0].id}`),
    ...(hasStatusHistory() ? ["/status-history"] : []),
    "/storm-archive",
    "/storm-playbook",
    "/compare",
    "/widget",
    "/for-media",
    "/about",
    "/privacy",
    "/terms",
    "/contact",
    SITE.lawPath,
    "/las-vegas-strip-camera-tour",
    ...CORRIDORS.map((c) => `/${c.slug}`),
    ...TOWNS.map((t) => `/${t.slug}-weather`),
    ...ROUTES.map((r) => `/${r.slug}`),
    ...COMPARES.map((c) => `/${c.slug}`),
  ];
  return paths.map((p) => ({
    url: `${SITE.baseUrl}${p}`,
    changeFrequency: p === "/" ? "hourly" : "daily",
    priority: p === "/" ? 1 : 0.7,
  }));
}
