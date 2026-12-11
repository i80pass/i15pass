// The official agency link inside the verdict bar, rendered only when
// the bar reads STATUS UNAVAILABLE (Tracy's stale data safety plan,
// Dec 10, 2026). An unknown status has to send the driver straight to
// the agency's own page; before this the bar only named the agency and
// the official links sat in the footer. className is the bar's own
// status line classes, so the link reads as the bar's small white
// text. Where the bar itself links to a corridor page, the bar uses an
// overlay link and this one sits above it (relative z-10), so no link
// is ever nested inside another.
export default function OfficialStatusLink({ name, url, className }) {
  return (
    <p className={className}>
      <a href={url} target="_blank" rel="noopener noreferrer" className="relative z-10 underline">
        {`Check ${name} for the official status`}
      </a>
    </p>
  );
}
