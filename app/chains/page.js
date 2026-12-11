import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import CheckConditions from "@/components/CheckConditions";
import { SITE } from "@/lib/site-config";
import { CORRIDORS } from "@/lib/corridors";
import { CORRIDOR_OFFICIAL } from "@/lib/official-status";
import { webPageSchema } from "@/lib/schema";

// DORMANT (Tracy, Dec 11, 2026): no live chain status. The page keeps its
// evergreen zone by zone explainer and sends the driver to the official
// reports for what is posted today.
export const revalidate = 1800;
export const metadata = {
  title: "Chains Required on I-15? I-15 Chain Control Today | i15pass.com",
  description: "Live chain control status for I-15 today, zone by zone: Caltrans chain levels at Cajon Pass, Nevada 511 postings for Las Vegas, Primm, and Mesquite, and the live condition status for the Virgin River Gorge and the Utah stretch to St. George.",
  alternates: { canonical: "/chains" },
};

// Plain language note per zone, stating honestly what kind of chain
// signal exists there. California runs a numbered chain control
// program at Cajon Pass. Nevada posts restrictions situationally in
// plain language. Arizona and Utah run no chain control program on
// the Gorge stretch.
const ZONE_NOTES = {
  "cajon-pass":
    "California runs a numbered chain control program on this stretch, and this is the one place on I-15 where a chain ladder applies. Caltrans posts R1, R2, or R3 at the Cajon checkpoint, which covers I-15 from the I-215 junction at Devore to Main Street in Hesperia. R1 means chains or snow tires are required. R2 means chains are required on all vehicles except four wheel drive vehicles with snow tires on all four wheels. R3 means chains are required on all vehicles, with no exceptions. For the level in effect today, check Caltrans QuickMap or the Caltrans chain control page before you climb.",
  "las-vegas":
    "Nevada runs no numbered chain control ladder. NDOT posts chain or snow tire requirements only when conditions require them, in plain language on Nevada 511, and valley snow is rare enough that a posting here is an event. Check Nevada 511 on any winter morning before you drive.",
  "primm-state-line":
    "Nevada runs no numbered chain control ladder on this stretch either. NDOT posts chain, snow tire, or wind restrictions only when conditions require them, and wind is the restriction this open desert stretch actually sees. Check Nevada 511 for any posting before you leave. The climb that starts at the state line is in California, and the Mountain Pass zone below covers it.",
  "mountain-pass":
    "The Mountain Pass summit is in California, and it is the one climb on the Las Vegas to California drive where winter snow and ice are a genuine factor. Caltrans posts any chain requirement for the summit. Check Caltrans QuickMap for any California posting before you climb in a storm, and Nevada 511 for the Nevada approach to the state line.",
  "mesquite-virgin-river-gorge":
    "Arizona runs no chain control program on the Virgin River Gorge stretch, and Utah posts no chain control on the run from the state line to St. George. The hazards that actually close this stretch are rain, water and rock on the roadway, and flash flood risk in the river corridor. Check Nevada 511 for the Mesquite approach before you commit to the canyon.",
};

export default function ChainsPage() {
  return (
    <main className="px-container-padding-mobile md:px-container-padding-desktop pb-20 md:pb-12">
      <JsonLd data={webPageSchema({ path: "/chains", title: metadata.title, description: metadata.description })} />
      <h1 className="text-display-lg-mobile md:text-display-lg text-on-surface">Chain Controls on I-15 Today</h1>
      <CheckConditions {...CORRIDOR_OFFICIAL} />
      <p className="answer-first text-body-md text-secondary mt-5 max-w-3xl leading-relaxed">
        Caltrans posts chain control for Cajon Pass and Mountain Pass, and Nevada 511 posts any chain or wind
        restriction for the Nevada stretches. Check both, using the links above, before you leave. Below is what
        chain control means on each zone of I-15.
      </p>
      <div className="grid gap-6 mt-7">
        {CORRIDORS.map((corridor) => (
          <section key={corridor.slug} className="glass-card rounded-2xl p-4 md:p-5">
            <h2 className="text-headline-sm text-on-surface">
              <Link href={`/${corridor.slug}`} className="text-primary">{corridor.routeLabel} {corridor.name}</Link>
            </h2>
            <p className="text-sm md:text-base text-secondary leading-relaxed mt-3 max-w-3xl">{ZONE_NOTES[corridor.slug]}</p>
          </section>
        ))}
      </div>
      <section className="mt-10 max-w-3xl space-y-4">
        <h2 className="text-xl md:text-2xl font-bold text-on-surface">How chain control works on this corridor</h2>
        <p className="text-sm md:text-base text-secondary leading-relaxed">
          I-15 crosses three states, and chain control means something different in each one. In California, at
          Cajon Pass, it is a formal program with numbered levels, checkpoints, and enforcement, and it is the
          only chain ladder on this road. In Nevada, there is no ladder: NDOT watches conditions and posts a
          requirement in plain language only when a storm actually calls for one, which on this desert corridor
          is uncommon outside the high country approaches. In Arizona and Utah, on the Virgin River Gorge and
          the St. George stretch, there is no chain control program at all, and winter driving there is governed
          by the conditions themselves.
        </p>
        <p className="text-sm md:text-base text-secondary leading-relaxed">
          The legal detail for Nevada, including what a posted chain or snow tire requirement obliges you to
          carry and when wind restrictions apply to high profile vehicles, is on the{" "}
          <Link href={SITE.lawPath} className="font-bold text-primary">{SITE.lawLabel}</Link> page. For the
          Cajon Pass levels in full, with the pass cameras in driving order, see the{" "}
          <Link href="/cajon-pass" className="font-bold text-primary">Cajon Pass</Link> page and the{" "}
          <Link href="/cameras" className="font-bold text-primary">Cajon Pass cameras</Link>. Full closures,
          as opposed to restrictions, are covered on the{" "}
          <Link href="/closures" className="font-bold text-primary">closures</Link> page.
        </p>
      </section>
    </main>
  );
}
