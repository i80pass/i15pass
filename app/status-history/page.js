import fs from "node:fs";
import path from "node:path";
import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import { NEVADA_511 } from "@/lib/official-status";
import { SITE } from "@/lib/site-config";
import { webPageSchema } from "@/lib/schema";

const metadata = {
  title: "I-15 Status History: Changes Our Logger Has Stored",
  description: "Status and restriction changes our logger has stored for I-15 through Las Vegas, Primm, the Mountain Pass approach and Mesquite, each with its time.",
  alternates: { canonical: "/status-history" },
};

// An empty log is not a page for search: noindex until the first entry,
// and app/sitemap.js leaves it out on the same test (CONTENT, Dec 10).
export function generateMetadata() {
  return loadHistory().length ? metadata : { ...metadata, robots: { index: false, follow: true } };
}

function loadHistory() {
  try {
    const raw = fs.readFileSync(path.join(process.cwd(), "lib", "status-history.json"), "utf8");
    const data = JSON.parse(raw);
    return Array.isArray(data.entries) ? data.entries : [];
  } catch {
    return [];
  }
}

export default function StatusHistoryPage() {
  const entries = loadHistory().slice().reverse();
  return (
    <main className="px-container-padding-mobile md:px-container-padding-desktop pb-20 md:pb-12">
      <JsonLd data={webPageSchema({ path: "/status-history", title: metadata.title, description: metadata.description })} />
      <h1 className="text-display-lg-mobile md:text-display-lg text-on-surface">Status history</h1>
      {/* DORMANT (Tracy, Dec 11, 2026): the logger has stopped; this page is a dated archive. */}
      <p className="answer-first text-body-md text-on-surface font-semibold mt-3 max-w-3xl leading-relaxed">
        This record ends on December 11, 2026. For current conditions, check{" "}
        <a href={NEVADA_511.url} target="_blank" rel="noopener noreferrer" className="font-bold text-primary underline">{NEVADA_511.name}</a>.
      </p>
      <p className="text-body-md text-secondary mt-3 max-w-3xl leading-relaxed">
        The status and restriction changes our logger stored for the stretches of this corridor up to that date,
        each with its time and the posting behind it. This is history, not the road today.
      </p>
      <p className="text-sm text-secondary mt-2">{SITE.dataCreditShort}. Entries came only from our change based logger; nothing is backfilled or edited by hand.</p>
      {entries.length ? (
        <div className="glass-card rounded-2xl divide-y divide-outline-variant/20 overflow-hidden mt-7">
          {entries.map((e, i) => (
            <div key={i} className="px-4 py-3">
              <p className="text-sm font-bold text-on-surface">
                {e.corridorName} : {e.change}
              </p>
              <p className="text-sm text-secondary">
                {new Date(e.at).toLocaleString("en-US", { timeZone: "America/Los_Angeles", dateStyle: "medium", timeStyle: "short" })} PT
                {e.detail ? ` : ${e.detail}` : ""}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <div className="glass-card rounded-2xl p-4 text-sm text-secondary leading-relaxed mt-7">
          Our logger stored no entry for these stretches before the record ended, so this list is empty. For the
          road today, check Nevada 511. The <Link href="/" className="font-bold text-primary">home page</Link> links
          every stretch of the corridor.
        </div>
      )}
    </main>
  );
}
