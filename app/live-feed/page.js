import Link from "next/link";
import CheckConditions from "@/components/CheckConditions";
import StretchLinks from "@/components/StretchLinks";
import JsonLd from "@/components/JsonLd";
import { CORRIDORS } from "@/lib/corridors";
import { CORRIDOR_OFFICIAL } from "@/lib/official-status";
import { webPageSchema } from "@/lib/schema";

// DORMANT (Tracy, Dec 11, 2026): this page no longer streams agency events
// or shows a status per stretch. It sends the driver to the official
// reports and keeps its links to every stretch page.
export const revalidate = 1800;
export const metadata = {
  title: "Live Feed | All I-15 Corridor Conditions in One Stream",
  description: "Every condition posting, event, and corridor verdict for Las Vegas, Primm, the Mountain Pass approach, Mesquite, and Cajon Pass in one live stream, from Nevada 511 and Caltrans.",
  alternates: { canonical: "/live-feed" },
};

export default function LiveFeedPage() {
  return (
    <main className="px-container-padding-mobile md:px-container-padding-desktop pb-20 md:pb-12">
      <JsonLd data={webPageSchema({ path: "/live-feed", title: metadata.title, description: metadata.description })} />
      <h1 className="text-display-lg-mobile md:text-display-lg text-on-surface">Live feed</h1>
      <CheckConditions {...CORRIDOR_OFFICIAL} />
      <p className="answer-first text-body-md text-secondary mt-5 max-w-3xl leading-relaxed">
        Nevada 511 and Caltrans post every incident, roadwork job and closure on this corridor as it happens. Their
        own reports, linked above, are the place to follow them on a getaway Friday, a fight night or a storm day.
      </p>
      <section className="mt-10">
        <h2 className="text-xl font-bold text-on-surface mb-3">The stretches of this corridor</h2>
        <StretchLinks corridors={CORRIDORS} className="mt-0" />
        <p className="text-sm text-secondary mt-4 leading-relaxed">
          Cajon Pass frames are on the <Link href="/cameras" className="font-bold text-primary">Cajon Pass cameras</Link> page.
        </p>
      </section>
    </main>
  );
}
