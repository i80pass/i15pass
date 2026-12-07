import StatusBanner from "@/components/StatusBanner";
import JsonLd from "@/components/JsonLd";
import { SITE } from "@/lib/site-config";
import { CORRIDORS, statusCorridor } from "@/lib/corridors";
import { getCorridorStatus, cleanEvent } from "@/lib/ndot";
import { webPageSchema } from "@/lib/schema";
import { unreadStretchNote } from "@/lib/nws-summary";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Live Feed | All I-15 Corridor Conditions in One Stream",
  description: "Every condition posting, event, and corridor verdict for Las Vegas, Primm, the Mountain Pass approach, Mesquite, and Cajon Pass in one live stream, from Nevada 511 and Caltrans.",
  alternates: { canonical: "/live-feed" },
};

export default async function LiveFeedPage() {
  const statuses = await Promise.all(CORRIDORS.map((c) => getCorridorStatus(statusCorridor(c))));
  // Fail closed (Dec 4, 2026): a failed read leaves events empty with
  // live false, so an empty stream only means "no events" when every
  // stretch was read.
  const anyUnread = statuses.some((s) => !s.live);
  const allEvents = statuses.flatMap((s, i) => s.events.map((e) => ({ e: cleanEvent(e), corridor: CORRIDORS[i] })));
  return (
    <main className="px-container-padding-mobile md:px-container-padding-desktop pb-20 md:pb-12">
      <JsonLd data={webPageSchema({ path: "/live-feed", title: metadata.title, description: metadata.description })} />
      <h1 className="text-display-lg-mobile md:text-display-lg text-on-surface">Live feed</h1>
      <p className="answer-first text-body-md text-secondary mt-3 max-w-3xl leading-relaxed">
        The whole corridor in one stream: a live verdict per stretch, then every agency event the feeds are carrying for
        these roads. This is the page to leave open on a getaway Friday, a fight night, or a storm day.
      </p>
      <p className="text-sm text-secondary mt-2">{SITE.dataCredit}</p>
      <div className="grid gap-4 mt-7">
        {CORRIDORS.map((c, i) => (
          <StatusBanner key={c.slug} corridor={c} status={statuses[i]} href={`/${c.slug}`} />
        ))}
      </div>
      <section className="mt-10">
        <h2 className="text-xl font-bold text-on-surface mb-3">All current events on this corridor</h2>
        {unreadStretchNote(anyUnread, allEvents.length) && (
          <div className="glass-card rounded-2xl p-4 mb-3 text-sm text-secondary leading-relaxed">
            {unreadStretchNote(anyUnread, allEvents.length)}
          </div>
        )}
        {allEvents.length > 0 ? (
          <div className="glass-card rounded-2xl divide-y divide-outline-variant/20 overflow-hidden">
            {allEvents.slice(0, 30).map(({ e, corridor }, i) => (
              <div key={i} className="px-4 py-3">
                <p className="text-sm font-bold text-on-surface">{corridor.routeLabel} {corridor.name} : {e.type}{e.closureLabel ? ` : ${e.closureLabel}` : ""}</p>
                <p className="text-sm text-secondary leading-relaxed">{e.comment}</p>
              </div>
            ))}
          </div>
        ) : !anyUnread ? (
          <div className="glass-card rounded-2xl p-4 text-sm text-secondary leading-relaxed">
            No events are showing for this corridor right now. When the live feeds are connected, incidents,
            roadwork, and closures stream here as they are posted.
          </div>
        ) : null}
      </section>
    </main>
  );
}
