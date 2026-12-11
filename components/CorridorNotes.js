import Link from "next/link";
import { SITE } from "@/lib/site-config";

// The coverage note and the corridor links that used to sit under the
// status bar (the old banner notes). DORMANT (Dec 11, 2026): the bar is gone;
// these notes stay below the cameras, unchanged in place and links.
export default function CorridorNotes({ corridor }) {
  return (
    <section className="mt-8">
      {corridor.coverageNote && (
        <p className="text-sm text-secondary leading-relaxed mt-2">{corridor.coverageNote}</p>
      )}
      <div className="flex flex-wrap gap-x-4 gap-y-1 mt-3 text-label-md text-secondary">
        <Link href={`/${corridor.slug}`} className="inline-flex items-center min-h-[48px] text-primary font-semibold">Full corridor page</Link>
        {!corridor.hideLawLink && (
          <Link href={SITE.lawPath} className="inline-flex items-center min-h-[48px] text-primary font-semibold">{SITE.lawLabel}</Link>
        )}
      </div>
    </section>
  );
}
