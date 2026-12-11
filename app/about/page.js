import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import { SITE } from "@/lib/site-config";
import { webPageSchema } from "@/lib/schema";

export const metadata = {
  title: "About i15pass | Live I-15 Conditions for the Las Vegas Corridor",
  description: "What i15pass is, where its data comes from, and how the verdicts are built: Nevada 511 conditions and cameras for I-15, organized the way drivers actually use them.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <main className="px-container-padding-mobile md:px-container-padding-desktop pb-20 md:pb-12">
      <JsonLd data={webPageSchema({ path: "/about", title: metadata.title, description: metadata.description })} />
      <h1 className="text-display-lg-mobile md:text-display-lg text-on-surface">About {SITE.name}</h1>
      <div className="mt-6 max-w-3xl space-y-4">
        <p className="text-sm md:text-base text-secondary leading-relaxed">
          {SITE.name}.com is a guide to I-15 between Las Vegas and the two state lines that define its working
          life. South, the road runs through Primm to the California line and
          climbs Mountain Pass toward Barstow and Los Angeles. North, it runs through Mesquite and the Virgin
          River Gorge toward St. George and Utah. Those drives carry the region's weekends, its freight, and its
          evacuations, and they deserved a page each, built around the answer.
        </p>
        <p className="text-sm md:text-base text-secondary leading-relaxed">
          This site does not show a live road status. For whether the road is open, and any posting in
          effect, use Nevada 511, the Nevada Department of Transportation's traveler information service, and
          Caltrans QuickMap in California; every page links them. The only cameras on this site are the Caltrans cameras in Cajon Pass, sequenced in
          driving order: NDOT does not license its camera images for use, so no Nevada camera stills appear
          here. The weather comes from the National Weather Service. What this site adds is organization:
          the corridor cut into the stretches drivers actually think in, plain English explanations of what the
          postings mean, and drive guides for the trips people actually make.
        </p>
        <p className="text-sm md:text-base text-secondary leading-relaxed">
          This is not an official NDOT site, and in an emergency it is not a source: call 911, and for the
          official word go to {SITE.officialSourceName} at nvroads.com. For corrections or camera problems,
          write to {SITE.contactEmail}.
        </p>
        <p className="text-sm md:text-base text-secondary leading-relaxed">
          {SITE.name} is part of a small network of pass and corridor condition sites run by Bright Red Design.
          The whole family is listed on the <a href={SITE.networkUrl} className="font-bold text-primary">Our pass network</a> page.
          Start anywhere: the <Link href="/" className="font-bold text-primary">homepage</Link> or the{" "}
          <Link href="/las-vegas-strip-camera-tour" className="font-bold text-primary">Strip camera tour</Link>.
        </p>
      </div>
    </main>
  );
}
