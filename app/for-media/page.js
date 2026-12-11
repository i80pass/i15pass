import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import CheckConditions from "@/components/CheckConditions";
import { SITE } from "@/lib/site-config";
import { CORRIDORS } from "@/lib/corridors";
import { CORRIDOR_OFFICIAL } from "@/lib/official-status";
import { webPageSchema } from "@/lib/schema";

// DORMANT (Tracy, Dec 11, 2026): no live quotable status. Reporters are
// sent to the official agency reports; the credit notes stay.
export const revalidate = 1800;

export const metadata = {
  title: "For Media | I-15 Conditions, Quotable Verdicts and Camera Use",
  description: "The media page for the I-15 Las Vegas corridor: live quotable verdicts per stretch, how to credit Nevada 511 and this site, and who to contact.",
  alternates: { canonical: "/for-media" },
};

export default function ForMediaPage() {
  return (
    <main className="px-container-padding-mobile md:px-container-padding-desktop pb-20 md:pb-12">
      <JsonLd data={webPageSchema({ path: "/for-media", title: metadata.title, description: metadata.description })} />
      <h1 className="text-display-lg-mobile md:text-display-lg text-on-surface">For media</h1>
      <CheckConditions {...CORRIDOR_OFFICIAL} />
      <p className="answer-first text-body-md text-secondary mt-5 max-w-3xl leading-relaxed">
        Covering a closure, a storm, or a getaway weekend gridlock on I-15? Quote the agencies directly: Nevada 511
        for the Nevada stretches and Caltrans for Mountain Pass and Cajon Pass, linked above. This site does not
        publish a live status.
      </p>
      <section className="mt-8 grid gap-4">
        {CORRIDORS.map((c) => (
          <div key={c.slug} className="glass-card rounded-2xl p-4 md:p-5">
            <h2 className="text-headline-sm text-on-surface">{c.routeLabel} {c.name}</h2>
            <p className="text-xs text-secondary mt-2">
              Stretch page: <Link href={`/${c.slug}`} className="font-bold text-primary">{SITE.domain}/{c.slug}</Link>
            </p>
          </div>
        ))}
      </section>
      <div className="mt-9 max-w-3xl space-y-4">
        <h2 className="text-xl md:text-2xl font-bold text-on-surface">Credit and camera use</h2>
        <p className="text-sm md:text-base text-secondary leading-relaxed">
          Road conditions for the Nevada stretches come from Nevada 511, the Nevada Department of
          Transportation's traveler information service, and should be credited to Nevada 511 / NDOT when you
          quote them. Conditions for Mountain Pass and Cajon Pass come from Caltrans. The camera stills on this
          site are Caltrans District 8 cameras in Cajon Pass; if you reuse one, credit Caltrans.
        </p>
        <p className="text-sm md:text-base text-secondary leading-relaxed">
          For anything else, write to {SITE.contactEmail}. The{" "}
          <Link href="/widget" className="font-bold text-primary">widget page</Link> has a box for your own site
          that sends your readers to the official reports.
        </p>
      </div>
    </main>
  );
}
