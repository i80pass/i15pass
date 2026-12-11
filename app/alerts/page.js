import CheckConditions from "@/components/CheckConditions";
import JsonLd from "@/components/JsonLd";
import { TOWNS } from "@/lib/towns";
import { CORRIDOR_OFFICIAL } from "@/lib/official-status";
import { getWeatherAlerts } from "@/lib/weather";
import { webPageSchema } from "@/lib/schema";
import { nwsSummary } from "@/lib/nws-summary";

// DORMANT (Tracy, Dec 11, 2026): the Nevada 511 alert list is gone; the
// National Weather Service warnings stay (their read is no-store).
export const revalidate = 1800;
export const metadata = {
  title: "I-15 Alerts | Nevada 511 Alerts and Weather Warnings",
  description: "Active Nevada 511 alerts for the I-15 corridor and National Weather Service warnings for Las Vegas, Mesquite, Barstow, and St. George, in one place.",
  alternates: { canonical: "/alerts" },
};

export default async function AlertsPage() {
  const watchTowns = TOWNS.filter((t) => ["las-vegas", "mesquite", "barstow", "st-george"].includes(t.slug));
  const nws = await Promise.all(watchTowns.map(async (t) => ({ town: t, alerts: await getWeatherAlerts(t) })));
  // A failed read for one town stays named even when another town has a
  // warning (lib/nws-summary.js).
  const { withAlerts: nwsWith, unreadTowns, showNone } = nwsSummary(nws);
  return (
    <main className="px-container-padding-mobile md:px-container-padding-desktop pb-20 md:pb-12">
      <JsonLd data={webPageSchema({ path: "/alerts", title: metadata.title, description: metadata.description })} />
      <h1 className="text-display-lg-mobile md:text-display-lg text-on-surface">Alerts</h1>
      <CheckConditions {...CORRIDOR_OFFICIAL} />
      <p className="answer-first text-body-md text-secondary mt-5 max-w-3xl leading-relaxed">
        Two alert streams matter on this corridor: NDOT's own alerts for the road, and the National Weather Service
        warnings for the towns at both ends of it. For road alerts, check Nevada 511 and Caltrans using the links
        above. The Weather Service warnings are below, because a flash flood warning for the Virgin River and an NDOT
        alert for the Gorge are the same afternoon seen from two desks.
      </p>
      <section className="mt-8">
        <h2 className="text-xl font-bold text-on-surface mb-3">Weather Service warnings</h2>
        {unreadTowns.length > 0 && (
          <div className="glass-card rounded-2xl p-4 mb-3 text-sm text-secondary leading-relaxed">
            The National Weather Service alert feed could not be read for {unreadTowns.join(", ")}. Warnings there
            are unknown right now, not clear. Check weather.gov before you drive.
          </div>
        )}
        {nwsWith.length > 0 && (
          <div className="space-y-3">
            {nwsWith.flatMap(({ town, alerts }) =>
              alerts.map((a, i) => (
                <div key={town.slug + i} className="rounded-2xl bg-error text-on-error px-4 py-3">
                  <p className="font-bold text-sm">{town.name} : {a.event}</p>
                  <p className="text-sm">{a.headline}</p>
                </div>
              ))
            )}
          </div>
        )}
        {showNone && (
          <div className="glass-card rounded-2xl p-4 text-sm text-secondary leading-relaxed">
            No National Weather Service alert was active for Las Vegas, Mesquite, Barstow, or St. George when this
            page loaded. Check weather.gov before you drive.
          </div>
        )}
      </section>
    </main>
  );
}
