import { CORRIDORS } from "@/lib/corridors";
import { SITE } from "@/lib/site-config";
import { officialFor } from "@/lib/official-status";

// Bare embeddable box partners iframe. DORMANT (Tracy, Dec 11, 2026): it
// no longer reads a feed or shows a status. Boxes already pasted on
// partner sites keep working and send the reader to the official agency
// report, so they can never show a stale or wrong status. Kept out of
// the sitemap with a noindex meta, as before.
function esc(v) {
  return String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export async function GET(request, { params }) {
  const { corridor: corridorSlug } = await params;
  const corridor = CORRIDORS.find((c) => c.slug === corridorSlug);
  if (!corridor) return new Response("Not found", { status: 404 });
  const { road, agency, links } = officialFor(corridor);
  const possessive = agency.endsWith("s") ? `${agency}'` : `${agency}'s`;
  const base = SITE.baseUrl || "";
  const linkHtml = links
    .map((l) => `<a href="${esc(l.url)}" target="_blank" rel="noopener noreferrer" style="color:#0f172a;font-weight:700">${esc(l.label)}</a>`)
    .join(" &middot; ");
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<title>${esc(corridor.name)}: check current conditions</title></head>
<body style="margin:0;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#fff;color:#0f172a">
<div style="border:1px solid #cbd5e1;border-radius:14px;padding:14px;max-width:520px">
<strong style="font-size:15px">Check current conditions</strong>
<p style="margin:8px 0 0;font-size:14px;line-height:1.5">For whether ${esc(road)} is open right now, and any chain or traction rules, check ${esc(possessive)} official report before you leave.</p>
<p style="margin:8px 0 0;font-size:13px;line-height:1.6">${linkHtml}</p>
<p style="margin:10px 0 0;font-size:12px;color:#475569">Box by <a href="${base}/${corridor.slug}" target="_blank" rel="noopener" style="color:#0f172a;font-weight:700">${esc(SITE.name)}</a>.</p>
</div></body></html>`;
  return new Response(html, {
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}
