import Link from "next/link";

// DORMANT (Dec 11, 2026): the status bars on the homepage, town, route,
// comparison and rules pages each linked to their stretch page. The bars
// are gone; these plain links keep every one of those internal links,
// with no status on them.
export default function StretchLinks({ corridors, className = "mt-6" }) {
  return (
    <nav aria-label="Stretches of I-15" className={`grid gap-3 md:grid-cols-2 ${className}`}>
      {corridors.map((c) => (
        <Link key={c.slug} href={`/${c.slug}`} className="glass-card rounded-2xl p-4 aura-shadow-hover block">
          <p className="font-bold text-on-surface">{c.routeLabel} {c.name}</p>
          <p className="text-sm text-secondary mt-1 leading-relaxed">{c.fromTo}</p>
        </Link>
      ))}
    </nav>
  );
}
