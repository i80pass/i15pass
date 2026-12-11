// DORMANT (Tracy, Dec 11, 2026): the site no longer shows a live road
// status. This neutral card stands where the status bar was and sends
// the driver to the agency's own report. White card, slate border, no
// status colors: it never says open or closed, so it can never be wrong.
// Every link is an official agency page already listed in this repo
// (lib/official-status.js).
function possessive(name) {
  return name.endsWith("s") ? `${name}'` : `${name}'s`;
}

export default function CheckConditions({ road, agency, links = [], className = "mt-5" }) {
  return (
    <section className={`check-conditions bg-white border border-slate-300 rounded-2xl p-4 md:p-5 ${className}`}>
      <h2 className="text-headline-sm text-slate-900 mb-2">Check current conditions</h2>
      <p className="text-sm md:text-base text-slate-700 leading-relaxed">
        For whether {road} is open right now, and any chain or traction rules, check {possessive(agency)} official
        report before you leave.
      </p>
      {links.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1">
          {links.map((l) => (
            <li key={l.url}>
              <a
                href={l.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center min-h-[48px] text-sm font-bold text-slate-900 underline"
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
