import Link from "next/link";
import { notFound } from "next/navigation";
import CheckConditions from "@/components/CheckConditions";
import CorridorNotes from "@/components/CorridorNotes";
import StretchLinks from "@/components/StretchLinks";
import CameraGrid from "@/components/CameraGrid";
import CameraTour from "@/components/CameraTour";
import FaqBlock from "@/components/FaqBlock";
import AdSlot from "@/components/AdSlot";
import EditorialSections from "@/components/EditorialSections";
import JsonLd from "@/components/JsonLd";
import StatelineBoard from "@/components/StatelineBoard";
import { SITE } from "@/lib/site-config";
import { CORRIDORS, statusCorridor } from "@/lib/corridors";
import { TOWNS, getTown } from "@/lib/towns";
import { ROUTES, getRoute } from "@/lib/routes-data";
import { COMPARES, getCompare } from "@/lib/compare";
import { getCorridorCameras, getWeatherStations, corridorStations, parseF } from "@/lib/ndot";
import { officialFor, CORRIDOR_OFFICIAL } from "@/lib/official-status";
import { getTownWeather, getWeatherAlerts, getPointWeather, getPointAlerts } from "@/lib/weather";
import { webPageSchema, faqSchema, cameraListSchema, placeSchema, breadcrumbSchema } from "@/lib/schema";
import { STATELINE_FAQS } from "@/lib/stateline-faqs";

// DORMANT (Tracy, Dec 11, 2026): no live status; saved pages, refreshed
// every 30 minutes for the weather and camera blocks.
export const revalidate = 1800;
export const dynamicParams = false;

function resolve(slug) {
  const corridor = CORRIDORS.find((c) => c.slug === slug);
  if (corridor) return { kind: "corridor", corridor };
  if (slug.endsWith("-weather")) {
    const t = getTown(slug.slice(0, -"-weather".length));
    if (t) return { kind: "town", town: t };
  }
  const route = getRoute(slug);
  if (route) return { kind: "route", route };
  const compare = getCompare(slug);
  if (compare) return { kind: "compare", compare };
  return null;
}

export function generateStaticParams() {
  return [
    ...CORRIDORS.map((c) => ({ slug: c.slug })),
    ...TOWNS.map((t) => ({ slug: `${t.slug}-weather` })),
    ...ROUTES.map((r) => ({ slug: r.slug })),
    ...COMPARES.map((c) => ({ slug: c.slug })),
  ];
}

function corridorTitle(c) {
  const full = `${c.name} Road Conditions and Cameras | ${c.routeLabel} Live`;
  return full.length <= 65 ? full : `${c.name} Road Conditions | ${c.routeLabel} Live`;
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const r = resolve(slug);
  if (!r) return {};
  if (r.kind === "corridor") {
    const c = r.corridor;
    return {
      // C-703: a long place name drops "and Cameras" so the title fits a
      // result (Mesquite and the Virgin River Gorge ran 75 characters).
      title: corridorTitle(c),
      description: `Live ${c.name} (${c.routeLabel}) road conditions, ${c.agency || "Nevada 511"} cameras in driving order, posted restrictions, and weather from ${c.fromTo}.`,
      alternates: { canonical: `/${c.slug}` },
    };
  }
  if (r.kind === "town") {
    return {
      title: `${r.town.name} Weather and Road Conditions`,
      description: `${r.town.name} weather forecast from the National Weather Service, plus the live I-15 conditions that decide the drive from here.`,
      alternates: { canonical: `/${r.town.slug}-weather` },
    };
  }
  if (r.kind === "route") {
    return {
      title: `${r.route.name} Road Conditions and Drive Guide`,
      description: `Live conditions for the ${r.route.name} drive: stretch by stretch verdicts, cameras in driving order, and a segment by segment guide. ${r.route.miles} miles, ${r.route.driveTime.toLowerCase()}.`,
      alternates: { canonical: `/${r.route.slug}` },
    };
  }
  return {
    title: `${r.compare.title} | Live Comparison`,
    description: r.compare.description || r.compare.intro,
    alternates: { canonical: `/${r.compare.slug}` },
  };
}

function StationTable({ stations }) {
  if (!stations?.length) return null;
  return (
    <section className="mt-8">
      <h2 className="text-xl font-bold text-on-surface mb-3">Roadside weather on this stretch</h2>
      <div className="glass-card rounded-2xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-secondary border-b border-outline-variant/30">
              <th className="px-4 py-2 font-semibold">Station</th>
              <th className="px-4 py-2 font-semibold">Air</th>
              <th className="px-4 py-2 font-semibold">Dewpoint</th>
              <th className="px-4 py-2 font-semibold">Wind</th>
            </tr>
          </thead>
          <tbody>
            {stations.slice(0, 4).map((s, i) => (
              <tr key={i} className="border-b border-outline-variant/10 last:border-0">
                <td className="px-4 py-2 font-semibold text-on-surface">{s.DeviceName || s.StationName}</td>
                <td className="px-4 py-2">{parseF(s.AirTemperature) !== null ? `${Math.round(parseF(s.AirTemperature))}°F` : "n/a"}</td>
                <td className="px-4 py-2">{parseF(s.Dewpoint) !== null ? `${Math.round(parseF(s.Dewpoint))}°F` : "n/a"}</td>
                <td className="px-4 py-2">{parseF(s.Wind) !== null ? `${Math.round(parseF(s.Wind))} mph ${s.WindDirection || ""}` : "n/a"}{parseF(s.WindGust) !== null ? `, gusting ${Math.round(parseF(s.WindGust))}` : ""}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-secondary mt-2">Temperatures are Fahrenheit and wind is miles per hour, as NDOT reports them. {SITE.dataCreditShort}.</p>
    </section>
  );
}

async function SummitWeather({ corridor }) {
  if (!corridor.weatherPoint) return null;
  const [weather, alerts] = await Promise.all([
    getPointWeather(corridor.weatherPoint.lat, corridor.weatherPoint.lon),
    getPointAlerts(corridor.weatherPoint.lat, corridor.weatherPoint.lon),
  ]);
  const today = weather?.periods?.[0];
  return (
    <section className="mt-8">
      <h2 className="text-xl font-bold text-on-surface mb-3">Weather at {corridor.weatherPoint.label}</h2>
      {alerts === null && (
        <div className="glass-card rounded-2xl p-4 mb-3 text-sm text-secondary leading-relaxed">
          The National Weather Service alert feed could not be read. Warnings here are unknown, not clear.
        </div>
      )}
      {alerts?.length > 0 && (
        <div className="space-y-2 mb-3">
          {alerts.map((a, i) => (
            <div key={i} className="rounded-2xl bg-error text-on-error px-4 py-3">
              <p className="font-bold text-sm">{a.event}</p>
              <p className="text-sm">{a.headline}</p>
            </div>
          ))}
        </div>
      )}
      <div className="glass-card rounded-2xl p-4 md:p-5">
        {today ? (
          <>
            <p className="text-body-md text-on-surface font-semibold">
              {corridor.weatherPoint.label} right now: {today.shortForecast}, {today.temperature}°{today.temperatureUnit}.
            </p>
            <p className="text-sm text-secondary leading-relaxed mt-2">{today.detailedForecast}</p>
          </>
        ) : (
          <p className="text-body-md text-secondary leading-relaxed">
            The National Weather Service forecast for {corridor.weatherPoint.label} is not loading right now. Check
            weather.gov for the forecast, and the official road report before you drive.
          </p>
        )}
        <p className="text-xs text-secondary mt-3">Forecast: National Weather Service, for the point itself, not the valley floor.</p>
      </div>
    </section>
  );
}

// The Primm and State Line page is the Stateline backup module: the
// approved reader board design, with the Check current conditions card
// (DORMANT, Dec 11, 2026) and editorial sections below it. The module carries its own FAQ (schema
// from lib/stateline-faqs.js, the same questions it renders), so the
// corridor FaqBlock is not repeated here.
async function PrimmPage({ corridor }) {
  const eff = statusCorridor(corridor);
  const stations = await getWeatherStations();
  const myStations = corridorStations(stations, eff);
  return (
    <main className="px-container-padding-mobile md:px-container-padding-desktop pb-20 md:pb-12">
      <JsonLd data={[
        webPageSchema({ path: `/${corridor.slug}`, title: `${corridor.name} Road Conditions`, description: corridor.intro[0] }),
        faqSchema(STATELINE_FAQS),
        breadcrumbSchema([{ name: "Home", path: "/" }, { name: corridor.name, path: `/${corridor.slug}` }]),
      ]} />
      <StatelineBoard />
      <CheckConditions {...officialFor(corridor)} className="mt-10" />
      <CorridorNotes corridor={corridor} />
      <section className="mt-10">
        <h2 className="text-xl md:text-2xl font-bold text-on-surface mb-4">Corridor checkpoints</h2>
        <div className="grid md:grid-cols-2 gap-3">
          {corridor.checkpoints.map((cp) => (
            <div key={cp.name} className="glass-card rounded-2xl p-4">
              <p className="font-bold text-on-surface text-sm">{cp.name}</p>
              <p className="text-sm text-secondary leading-relaxed mt-1">{cp.note}</p>
            </div>
          ))}
        </div>
      </section>

      <StationTable stations={myStations} />

      <EditorialSections sections={corridor.sections} />

      <section className="mt-10 glass-card rounded-2xl p-4 md:p-5">
        <h2 className="text-headline-sm text-on-surface mb-2">Towns on this stretch</h2>
        <div className="flex flex-wrap gap-2 mt-2">
          {corridor.towns.map((slug) => {
            const t = getTown(slug);
            return t ? (
              <Link key={slug} href={`/${slug}-weather`} className="btn-nav-dark px-4 py-2 rounded-full text-sm font-semibold">{t.name} weather</Link>
            ) : null;
          })}
          <Link href="/las-vegas-to-los-angeles" className="btn-nav-dark px-4 py-2 rounded-full text-sm font-semibold">Las Vegas to Los Angeles</Link>
          <Link href="/status-history" className="btn-nav-dark px-4 py-2 rounded-full text-sm font-semibold">Status history</Link>
        </div>
      </section>
    </main>
  );
}

async function CorridorPage({ corridor }) {
  if (corridor.slug === "primm-state-line") return <PrimmPage corridor={corridor} />;
  const eff = statusCorridor(corridor);
  const [cameras, stations] = await Promise.all([
    getCorridorCameras(corridor).catch(() => []),
    getWeatherStations(),
  ]);
  const myStations = corridorStations(stations, eff);
  return (
    <main className="px-container-padding-mobile md:px-container-padding-desktop pb-20 md:pb-12">
      <JsonLd data={[
        webPageSchema({ path: `/${corridor.slug}`, title: `${corridor.name} Road Conditions`, description: corridor.intro[0] }),
        faqSchema(corridor.faqs),
        cameraListSchema(cameras, corridor.name),
        breadcrumbSchema([{ name: "Home", path: "/" }, { name: corridor.name, path: `/${corridor.slug}` }]),
      ]} />
      <p className="text-label-md text-primary font-bold uppercase tracking-wide">{corridor.routeLabel} | {corridor.fromTo}</p>
      <h1 className="text-display-lg-mobile md:text-display-lg text-on-surface mt-1">{corridor.name} road conditions</h1>
      <CheckConditions {...officialFor(corridor)} />
      {cameras.length > 0 && (
        <section className="mt-8">
          <div className="flex items-baseline justify-between mb-3">
            <h2 className="text-xl font-bold text-on-surface">Cameras in driving order</h2>
            {corridor.statusSource === "caltrans" && (
              <Link href="/cameras" className="text-sm font-bold text-primary">See all Cajon Pass cameras</Link>
            )}
          </div>
          <CameraGrid cameras={cameras.slice(0, cameras.length > 5 ? 3 : 6)} />
          {/* PARITY (Dec 10, 2026): the i80pass Camera Tour under the
              webcams, walking every camera on this stretch in driving order. */}
          <CameraTour cameras={cameras} />
        </section>
      )}
      {/* LAYOUT.md (Dec 10, 2026): coverage note and corridor links after the cameras. */}
      <CorridorNotes corridor={corridor} />

      {/* Ad slot 1 of 2: below the webcams.
          Renders nothing until AdSense is activated (AdSlot gate). */}
      <AdSlot slot="belowCameras" />

      <section className="mt-10">
        <h2 className="text-xl md:text-2xl font-bold text-on-surface mb-4">Corridor checkpoints</h2>
        <div className="grid md:grid-cols-2 gap-3">
          {corridor.checkpoints.map((cp) => (
            <div key={cp.name} className="glass-card rounded-2xl p-4">
              <p className="font-bold text-on-surface text-sm">{cp.name}</p>
              <p className="text-sm text-secondary leading-relaxed mt-1">{cp.note}</p>
            </div>
          ))}
        </div>
      </section>

      <StationTable stations={myStations} />
      <SummitWeather corridor={corridor} />

      {corridor.intro.map((p, i) => (
        <p key={i} className="text-sm md:text-base text-secondary leading-relaxed mt-5 max-w-3xl">{p}</p>
      ))}

      <EditorialSections sections={corridor.sections} />

      <section className="mt-10 glass-card rounded-2xl p-4 md:p-5">
        <h2 className="text-headline-sm text-on-surface mb-2">Towns on this stretch</h2>
        <div className="flex flex-wrap gap-2 mt-2">
          {corridor.towns.map((slug) => {
            const t = getTown(slug);
            return t ? (
              <Link key={slug} href={`/${slug}-weather`} className="btn-nav-dark px-4 py-2 rounded-full text-sm font-semibold">{t.name} weather</Link>
            ) : null;
          })}
          {corridor.slug === "las-vegas" && (
            <Link href="/las-vegas-strip-camera-tour" className="btn-nav-dark px-4 py-2 rounded-full text-sm font-semibold">Strip camera tour</Link>
          )}
          {corridor.slug === "cajon-pass" && (
            <Link href="/cameras" className="btn-nav-dark px-4 py-2 rounded-full text-sm font-semibold">Cajon Pass cameras</Link>
          )}
          <Link href="/status-history" className="btn-nav-dark px-4 py-2 rounded-full text-sm font-semibold">Status history</Link>
        </div>
      </section>

      <FaqBlock faqs={corridor.faqs} />

      {/* Ad slot 2 of 2: lower page, above the footer.
          Renders nothing until AdSense is activated (AdSlot gate). */}
      <AdSlot slot="lowerPage" />
    </main>
  );
}

async function TownPage({ town }) {
  const [weather, alerts] = await Promise.all([getTownWeather(town), getWeatherAlerts(town)]);
  const corridors = CORRIDORS.filter((c) => town.corridors.includes(c.slug));
  // LAYOUT.md type 9 (PARITY, Dec 9, 2026): the cameras of the town's first
  // corridor sit straight under the bars, camera rule applied. A failed
  // camera read shows no grid, never a stand in photo.
  const primary = CORRIDORS.find((c) => c.slug === town.corridors[0]);
  const cameras = primary ? await getCorridorCameras(primary).catch(() => []) : [];
  const tz = town.state === "UT" ? "America/Denver" : "America/Los_Angeles";
  const today = weather?.periods?.[0];
  return (
    <main className="px-container-padding-mobile md:px-container-padding-desktop pb-20 md:pb-12">
      <JsonLd data={[
        webPageSchema({ path: `/${town.slug}-weather`, title: `${town.name} Weather`, description: town.body[0] }),
        placeSchema(town),
      ]} />
      <h1 className="text-display-lg-mobile md:text-display-lg text-on-surface">{town.name} weather</h1>
      <p className="text-sm text-secondary mt-2">Elevation about {town.elevation.toLocaleString()} feet | Forecast: National Weather Service</p>

      <CheckConditions {...(corridors.length === 1 ? officialFor(corridors[0]) : CORRIDOR_OFFICIAL)} />
      <StretchLinks corridors={corridors} className="mt-4" />

      {cameras.length > 0 && (
        <section className="mt-8" aria-label={`${town.name} cameras`}>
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
        </section>
      )}

      <section className="mt-6 glass-card rounded-2xl p-4 md:p-5">
        {today ? (
          <>
            <p className="answer-first text-body-lg text-on-surface font-semibold">
              {town.name} right now: {today.shortForecast}, {today.temperature}°{today.temperatureUnit}.
            </p>
            <p className="text-sm text-secondary leading-relaxed mt-2">{today.detailedForecast}</p>
          </>
        ) : (
          <p className="answer-first text-body-md text-secondary leading-relaxed">
            The National Weather Service forecast for {town.name} is not loading right now. Check weather.gov for
            the forecast until it returns.
          </p>
        )}
        {weather?.hourly?.length > 0 && (
          <div className="flex gap-2 overflow-x-auto hide-scrollbar mt-4">
            {weather.hourly.map((h, i) => (
              <div key={i} className="min-w-[76px] glass rounded-xl px-2 py-2 text-center">
                <p className="text-[11px] font-bold text-secondary">{new Date(h.startTime).toLocaleTimeString("en-US", { hour: "numeric", timeZone: tz })}</p>
                <p className="text-base font-extrabold text-on-surface">{h.temperature}°</p>
                <p className="text-[11px] text-secondary leading-tight">{h.shortForecast}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {weather?.periods?.length > 1 && (
        <section className="mt-9">
          <h2 className="text-xl font-bold text-on-surface mb-3">The week ahead in {town.name}</h2>
          <div className="glass-card rounded-2xl divide-y divide-outline-variant/20 overflow-hidden">
            {weather.periods.slice(1, 9).map((p, i) => (
              <div key={i} className="px-4 py-3 flex gap-4">
                <p className="text-sm font-bold text-on-surface w-32 shrink-0">{p.name}</p>
                <p className="text-sm text-secondary leading-relaxed"><strong className="text-on-surface">{p.temperature}°{p.temperatureUnit}</strong> : {p.shortForecast}</p>
              </div>
            ))}
          </div>
        </section>
      )}
      {alerts === null && (
        <div className="mt-6 glass-card rounded-2xl p-4 text-sm text-secondary leading-relaxed">
          The National Weather Service alert feed could not be read. Warnings for {town.name} are unknown, not clear.
        </div>
      )}
      {alerts?.length > 0 && (
        <div className="mt-6 space-y-2">
          {alerts.map((a, i) => (
            <div key={i} className="rounded-2xl bg-error text-on-error px-4 py-3">
              <p className="font-bold text-sm">{a.event}</p>
              <p className="text-sm">{a.headline}</p>
            </div>
          ))}
        </div>
      )}

      <div className="mt-9 space-y-4 max-w-3xl">
        {town.body.map((p, i) => (
          <p key={i} className="text-sm md:text-base text-secondary leading-relaxed">{p}</p>
        ))}
        <p className="text-sm md:text-base text-secondary leading-relaxed"><strong className="text-on-surface">Getting around:</strong> {town.driveNote}</p>
      </div>

    </main>
  );
}

async function RoutePage({ route }) {
  const corridors = CORRIDORS.filter((c) => route.corridors.includes(c.slug));
  const camSets = await Promise.all(corridors.map((c) => getCorridorCameras(c).catch(() => [])));
  const cameras = corridors.flatMap((c, i) => camSets[i]).slice(0, 9);
  return (
    <main className="px-container-padding-mobile md:px-container-padding-desktop pb-20 md:pb-12">
      <JsonLd data={[
        webPageSchema({ path: `/${route.slug}`, title: route.name, description: route.intro }),
        faqSchema(route.slug === "las-vegas-to-los-angeles" ? [...route.faqs, ...STATELINE_FAQS] : route.faqs),
      ]} />
      <h1 className="text-display-lg-mobile md:text-display-lg text-on-surface">{route.name}</h1>
      <p className="text-sm text-secondary mt-2">{route.miles} miles | {route.driveTime} | {SITE.dataCreditShort}</p>
      {route.slug === "las-vegas-to-los-angeles" && (
        <div className="mt-6">
          <StatelineBoard embedded />
        </div>
      )}
      <CheckConditions {...CORRIDOR_OFFICIAL} className="mt-6" />
      <StretchLinks corridors={corridors} className="mt-4" />
      {cameras.length > 0 && (
        <section className="mt-9">
          <h2 className="text-xl font-bold text-on-surface mb-3">Cameras along the way</h2>
          <CameraGrid cameras={cameras.length > 5 ? cameras.slice(0, 3) : cameras} showCorridor />
          {route.corridors.includes("cajon-pass") && (
            <p className="mt-3 text-sm"><Link href="/cameras" className="font-bold text-primary">See all Cajon Pass cameras</Link></p>
          )}
          {/* PARITY (Dec 10, 2026): the i80pass Camera Tour under the
              webcams, walking every camera on the drive's stretches in the
              route's corridor order, from the same camera read. */}
          <CameraTour cameras={camSets.flat()} />
        </section>
      )}
      <p className="answer-first text-body-md text-secondary mt-3 max-w-3xl leading-relaxed">{route.intro}</p>
      <div className="mt-10 space-y-9">
        {route.segments.map((s) => (
          <section key={s.heading}>
            <h2 className="text-xl md:text-2xl font-bold text-on-surface mb-3">{s.heading}</h2>
            <p className="text-sm md:text-base text-secondary leading-relaxed max-w-3xl">{s.body}</p>
          </section>
        ))}
      </div>
      <FaqBlock faqs={route.faqs} />
    </main>
  );
}

async function ComparePage({ compare }) {
  const corridors = CORRIDORS.filter((c) => compare.corridorSlugs.includes(c.slug));
  const camCounts = await Promise.all(corridors.map((c) => getCorridorCameras(c).catch(() => [])));
  return (
    <main className="px-container-padding-mobile md:px-container-padding-desktop pb-20 md:pb-12">
      <JsonLd data={[
        webPageSchema({ path: `/${compare.slug}`, title: compare.title, description: compare.intro }),
        faqSchema(compare.faqs),
      ]} />
      <h1 className="text-display-lg-mobile md:text-display-lg text-on-surface">{compare.title}</h1>
      <CheckConditions {...CORRIDOR_OFFICIAL} className="mt-7" />
      <StretchLinks corridors={corridors} className="mt-4" />
      <section className="mt-9">
        <h2 className="text-xl font-bold text-on-surface mb-3">Side by side</h2>
        <div className="glass-card rounded-2xl overflow-x-auto">
          <table className="w-full text-sm min-w-[560px]">
            <thead>
              <tr className="text-left text-secondary border-b border-outline-variant/30">
                <th className="px-4 py-2 font-semibold">Stretch</th>
                <th className="px-4 py-2 font-semibold">Road</th>
                <th className="px-4 py-2 font-semibold">High point</th>
                <th className="px-4 py-2 font-semibold">Cameras listed</th>
                <th className="px-4 py-2 font-semibold">Character</th>
              </tr>
            </thead>
            <tbody>
              {corridors.map((c, i) => (
                <tr key={c.slug} className="border-b border-outline-variant/10 last:border-0">
                  <td className="px-4 py-2 font-bold text-on-surface"><Link href={`/${c.slug}`} className="text-primary">{c.name}</Link></td>
                  <td className="px-4 py-2">{c.routeLabel}</td>
                  <td className="px-4 py-2">{c.summit.name}, {c.summit.elevation.toLocaleString()} ft</td>
                  <td className="px-4 py-2">{camCounts[i].reduce((n, cam) => n + cam.views.length, 0)}</td>
                  <td className="px-4 py-2">{c.character}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <p className="answer-first text-body-md text-secondary mt-3 max-w-3xl leading-relaxed">{compare.intro}</p>

      <div className="mt-9 space-y-4 max-w-3xl">
        {compare.body.map((p, i) => (
          <p key={i} className="text-sm md:text-base text-secondary leading-relaxed">{p}</p>
        ))}
      </div>
      <FaqBlock faqs={compare.faqs} />
    </main>
  );
}

export default async function SlugPage({ params }) {
  const { slug } = await params;
  const r = resolve(slug);
  if (!r) notFound();
  if (r.kind === "corridor") return <CorridorPage corridor={r.corridor} />;
  if (r.kind === "town") return <TownPage town={r.town} />;
  if (r.kind === "route") return <RoutePage route={r.route} />;
  return <ComparePage compare={r.compare} />;
}
