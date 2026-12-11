import Link from "next/link";
import { Suspense } from "react";
import CheckConditions from "@/components/CheckConditions";
import StretchLinks from "@/components/StretchLinks";
import CameraGrid from "@/components/CameraGrid";
import CameraTour from "@/components/CameraTour";
import FaqBlock from "@/components/FaqBlock";
import AdSlot from "@/components/AdSlot";
import JsonLd from "@/components/JsonLd";
import { SITE } from "@/lib/site-config";
import { CORRIDORS } from "@/lib/corridors";
import { TOWNS } from "@/lib/towns";
import { ROUTES } from "@/lib/routes-data";
import { getCorridorCameras } from "@/lib/ndot";
import { CORRIDOR_OFFICIAL } from "@/lib/official-status";
import { webPageSchema, webSiteSchema, faqSchema } from "@/lib/schema";

// DORMANT (Tracy, Dec 11, 2026): no live status, so the page is saved
// and refreshed every 30 minutes instead of rendered per request.
export const revalidate = 1800;
// Dec 10, 2026 (SEO sprint A, C-703): the title ran 84 characters and the
// description 175, so Google cut both. Both now fit a result.
export const metadata = {
  title: `I-15 Road Conditions & Cameras: Las Vegas Corridor | ${SITE.name}.com`,
  description: "Live I-15 road conditions, cameras and posted restrictions for Las Vegas, Primm, Mountain Pass, Mesquite and the Virgin River Gorge, from Nevada 511.",
};

const HOME_FAQS = [
  { q: "Is I-15 open right now?", a: "Check the official report before you leave. Nevada 511 posts closures and restrictions for the Nevada stretches of I-15, and Caltrans QuickMap covers Mountain Pass and Cajon Pass in California. The links in the Check current conditions box near the top of this page open both." },
  { q: "Do I need chains on I-15 today?", a: "Only where a posting says so. Nevada posts chain and snow tire requirements situationally rather than by a numbered ladder, and on this corridor the winter posting that matters is Mountain Pass, on the California side. Check Nevada 511 and Caltrans before you leave for any posting in effect, and the Nevada chain and wind rules page explains what the posted language requires." },
  { q: "Where do the cameras and conditions come from?", a: "The only cameras on this site are the Caltrans cameras in Cajon Pass: NDOT does not license its camera images for use, so this site carries no Nevada camera stills. For road conditions, use Nevada 511, the Nevada Department of Transportation's traveler information service, and Caltrans QuickMap in California. This site is not an official NDOT site." },
  { q: "What is the worst drive on this corridor?", a: "The Sunday afternoon drive southbound out of Las Vegas toward California is the corridor's famous queue, stacking back from the state line through Primm toward Jean, with Friday afternoon northbound into Las Vegas as the busy runner up. The Las Vegas to Los Angeles page covers that drive stretch by stretch." },
];

// SPEED (Dec 9, 2026): the H1 renders in the first flush; the camera
// read streams in under it, with a skeleton holding the screen so nothing
// in view shifts. DORMANT (Dec 11, 2026): the status bars and their feed
// reads are gone; the Check current conditions card stands in their place.
export default function HomePage() {
  return (
    <main className="px-container-padding-mobile md:px-container-padding-desktop pb-20 md:pb-12">
      <h1 className="text-display-lg-mobile md:text-display-lg text-on-surface max-w-3xl">
        I-15 road conditions, live: Las Vegas to both state lines
      </h1>

      <Suspense fallback={<HomeBodySkeleton />}>
        <HomeBody />
      </Suspense>
    </main>
  );
}

function HomeBodySkeleton() {
  return (
    <div style={{ minHeight: "120vh" }} className="mt-6">
      <div className="glass-card rounded-2xl p-5 animate-pulse">
        <p className="text-sm font-bold text-secondary">Loading the I-15 cameras…</p>
      </div>
    </div>
  );
}

async function HomeBody() {
  // Cameras use the same read as the corridor pages (getCorridorCameras):
  // Caltrans stills only, which today means Cajon Pass. NDOT does not
  // license its images, so Nevada corridors return none. A failed camera
  // read shows no camera block, never a stand in photo.
  const camSets = await Promise.all(CORRIDORS.map((c) => getCorridorCameras(c).catch(() => [])));
  const seenCams = new Set();
  const cameras = camSets.flat().filter((cam) => cam && !seenCams.has(cam.id) && seenCams.add(cam.id));

  return (
    <>
      <JsonLd data={[
        webSiteSchema(),
        webPageSchema({ path: "/", title: metadata.title, description: metadata.description }),
        faqSchema(HOME_FAQS),
      ]} />

      {/* DORMANT (Dec 11, 2026): the Check current conditions card stands
          where the status bars were, directly under the H1, and the plain
          stretch links keep every link the bars carried. */}
      <CheckConditions {...CORRIDOR_OFFICIAL} className="mt-6" />
      <StretchLinks corridors={CORRIDORS} className="mt-4" />

      {/* PARITY (Dec 10, 2026): the i80pass homepage order, H1, bars, Live
          Webcams, Camera Tour, then the first ad. Five or fewer cameras all
          show; more than five show three, then SEE ALL WEBCAMS. The tour
          walks every camera above, in driving order. */}
      {cameras.length > 0 && (
        <section id="webcams" className="mt-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-on-surface">Live Webcams</h2>
            <Link href="/cameras" className="text-sm font-bold text-primary active:opacity-70">
              See all →
            </Link>
          </div>
          <CameraGrid cameras={cameras.length > 5 ? cameras.slice(0, 3) : cameras} />
          {cameras.length > 5 && (
            <Link
              href="/cameras"
              className="mt-3 flex items-center justify-center gap-2 w-full py-3 rounded-xl btn-nav-dark text-sm font-bold uppercase tracking-wide active:scale-[0.98] transition-transform"
            >
              <span className="material-symbols-outlined text-[18px]">videocam</span>
              SEE ALL WEBCAMS
            </Link>
          )}
          <CameraTour cameras={cameras} />
        </section>
      )}

      {/* Ad slot 1 of 2: below the webcams.
          Renders nothing until AdSense is activated (AdSlot gate). */}
      <AdSlot slot="belowCameras" />

      <section className="mt-12 glass-card rounded-2xl p-4 md:p-5">
        <h2 className="text-headline-sm text-on-surface mb-2">Walk the Strip by camera</h2>
        <p className="text-sm md:text-base text-secondary leading-relaxed">
          The Las Vegas Strip runs parallel to I-15, and its Boulevard cameras tell the event night story the
          freeway cameras cannot. Our Strip camera tour walks Las Vegas Boulevard from the Welcome sign to
          downtown, one live frame at a time.
        </p>
        <Link href="/las-vegas-strip-camera-tour" className="inline-block mt-3 text-sm font-bold text-primary">Take the Strip camera tour</Link>
      </section>

      <section className="mt-12 glass-card rounded-2xl p-4 md:p-5">
        <h2 className="text-headline-sm text-on-surface mb-2">Cajon Pass cameras, live</h2>
        <p className="text-sm md:text-base text-secondary leading-relaxed">
          Every Caltrans camera on I-15 through Cajon Pass, in driving order from Hesperia down to Devore:
          the summit at Route 138, the brake check on the descent, and the bottom of the grade at Glen Helen.
          Check the frames before the climb, not in it.
        </p>
        <Link href="/cameras" className="inline-block mt-3 text-sm font-bold text-primary">See all Cajon Pass cameras</Link>
      </section>

      <section className="mt-12">
        <h2 className="text-xl md:text-2xl font-bold text-on-surface mb-4">The drives</h2>
        <div className="grid md:grid-cols-2 gap-3">
          {ROUTES.map((r) => (
            <Link key={r.slug} href={`/${r.slug}`} className="glass-card rounded-2xl p-4 aura-shadow-hover block">
              <p className="font-bold text-on-surface">{r.name}</p>
              <p className="text-sm text-secondary mt-1 leading-relaxed">{r.miles} miles | {r.driveTime}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-12 glass-card rounded-2xl p-4 md:p-5">
        <h2 className="text-headline-sm text-on-surface mb-2">Nevada chain and wind rules, in plain English</h2>
        <p className="text-sm md:text-base text-secondary leading-relaxed">
          Nevada does not run a numbered chain ladder. NDOT posts requirements in plain language, chains or
          snow tires where a storm demands it, and wind restrictions for high profile vehicles when the desert
          blows, and the posting itself is the law of the road for that stretch. Our rules page carries what
          each posted phrase requires.
        </p>
        <Link href={SITE.lawPath} className="inline-block mt-3 text-sm font-bold text-primary">Read the Nevada rules page</Link>
        {/* Crawl paths (freeze end plan step 1, B-188, staged Dec 6, 2026,
        applied after the Dec 10 freeze): Google had no record of /chains
        or /closures on Dec 5 (inspect_urls), and the homepage body linked
        neither. */}
        <p className="text-sm md:text-base text-secondary leading-relaxed mt-3">
          The{" "}
          <Link href="/chains" className="font-bold text-primary">I-15 chain control page</Link>{" "}
          explains how chain control works zone by zone, and the{" "}
          <Link href="/closures" className="font-bold text-primary">I-15 road closures page</Link>{" "}
          covers the detours when the road closes, with links to the official reports.
        </p>
      </section>

      <section className="mt-12">
        <h2 className="text-xl md:text-2xl font-bold text-on-surface mb-4">Weather where you are</h2>
        <div className="flex flex-wrap gap-2">
          {TOWNS.map((t) => (
            <Link key={t.slug} href={`/${t.slug}-weather`} className="btn-nav-dark px-4 py-2 rounded-full text-sm font-semibold">
              {t.name}
            </Link>
          ))}
        </div>
      </section>

      <p className="answer-first text-body-lg text-secondary mt-8 max-w-3xl leading-relaxed">
        Las Vegas, the run south to Primm and the California line, the climb over Mountain Pass, and Mesquite
        into the Virgin River Gorge, each with its own page, the Cajon Pass cameras in driving order, and a drive
        guide. For whether the road is open today, check Nevada 511 and Caltrans before you leave.
      </p>

      <FaqBlock faqs={HOME_FAQS} />

      {/* Ad slot 2 of 2: lower page, above the footer.
          Renders nothing until AdSense is activated (AdSlot gate). */}
      <AdSlot slot="lowerPage" />
    </>
  );
}

