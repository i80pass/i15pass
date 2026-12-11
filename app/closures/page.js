import Link from "next/link";
import CheckConditions from "@/components/CheckConditions";
import StretchLinks from "@/components/StretchLinks";
import JsonLd from "@/components/JsonLd";
import { CORRIDORS } from "@/lib/corridors";
import { CORRIDOR_OFFICIAL } from "@/lib/official-status";
import { webPageSchema } from "@/lib/schema";

// DORMANT (Tracy, Dec 11, 2026): no live closure list. The official
// reports are linked at the top; the detour guide below stays.
export const revalidate = 1800;
export const metadata = {
  title: "I-15 Road Closures | Las Vegas to Barstow and St. George",
  description: "Current full closures on I-15 between Las Vegas, Primm, Mountain Pass, Mesquite, the Virgin River Gorge, and Cajon Pass, read live from Nevada 511 and Caltrans, with the alternatives that actually work.",
  alternates: { canonical: "/closures" },
};

export default function ClosuresPage() {
  return (
    <main className="px-container-padding-mobile md:px-container-padding-desktop pb-20 md:pb-12">
      <JsonLd data={webPageSchema({ path: "/closures", title: metadata.title, description: metadata.description })} />
      <h1 className="text-display-lg-mobile md:text-display-lg text-on-surface">I-15 closures</h1>
      <CheckConditions {...CORRIDOR_OFFICIAL} />
      <p className="answer-first text-body-md text-secondary mt-5 max-w-3xl leading-relaxed">
        Nevada 511 posts full closures for the Nevada stretches of I-15, and Caltrans posts them for Mountain Pass
        and Cajon Pass. Check both before you leave. Each stretch has its own page below, and the detours that
        work when the road closes follow.
      </p>
      <StretchLinks corridors={CORRIDORS} className="mt-7" />
      <section className="mt-10 max-w-3xl space-y-4">
        <h2 className="text-xl md:text-2xl font-bold text-on-surface">When this road closes, the honest alternatives</h2>
        <p className="text-sm md:text-base text-secondary leading-relaxed">
          South toward California, there is no parallel freeway. A full closure between Primm and Barstow means
          waiting it out or the long way around through US-95 and I-40, hours longer; the Jean and Primm exits are
          the last services before the desert either way. North toward Utah, a Gorge closure has no detour at all
          inside the canyon: the old road through Littlefield and Beaver Dam is the way around when it is passable,
          and St. George traffic can also leave I-15 at Mesquite. On the California side, the{" "}
          <Link href="/cameras" className="font-bold text-primary">Cajon Pass cameras</Link> show the grade and
          its queue before you are in it.
        </p>
      </section>
    </main>
  );
}
