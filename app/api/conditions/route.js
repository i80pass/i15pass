import { OFFICIAL_STATUS_URL } from "@/lib/official-status";

// DORMANT (Tracy, Dec 11, 2026): this site no longer publishes a live road
// status. The route answers 410 Gone, never cached, and names the official
// agency report instead.

export function GET() {
  return Response.json(
    { retired: true, official: OFFICIAL_STATUS_URL },
    { status: 410, headers: { "Cache-Control": "no-store" } }
  );
}
