import Link from "next/link";
import { NETWORK, THIS_SITE, networkUrl } from "@/lib/network";

// /network (STYLE.md 12, B-34): every site in the network, one plain line
// each, so the footer carries only the next few neighbors.
export const metadata = {
  title: "Our Road Status Sites | i15pass.com",
  description:
    "The other road status sites run by the publisher of i15pass.com, each with the highway or pass it covers.",
  alternates: { canonical: "https://www.i15pass.com/network" },
  // A utility list, not a page that answers a road search: kept out of the
  // index (and the sitemap) while its links are still followed.
  robots: { index: false, follow: true },
};

export default function NetworkPage() {
  const others = NETWORK.filter((s) => s.host !== THIS_SITE);
  return (
    <main className="px-4 pt-6 pb-24 md:pb-12 max-w-3xl mx-auto w-full">
      <h1 className="text-xl font-black uppercase tracking-wide leading-snug mt-1 mb-4">Our road status sites</h1>
      <div className="text-[15px] leading-relaxed text-slate-700">
        <p className="mb-4">
          {THIS_SITE} is one of {NETWORK.length} road status sites from the same publisher. Each covers its own
          roads with the same rules: live agency data, the time of each report, and STATUS UNAVAILABLE when the
          data cannot be trusted. For this road, stay on the{" "}
          <Link href="/" className="font-semibold text-blue-700 underline">{THIS_SITE} homepage</Link>.
        </p>
        <ul className="space-y-2.5">
          {others.map((s) => (
            <li key={s.host}>
              <a href={networkUrl(s.host)} className="font-semibold text-blue-700 underline">
                {s.host}
              </a>
              : {s.line}
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
