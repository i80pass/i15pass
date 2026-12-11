// Status change logger for the I-15 site: retired.
//
// DORMANT (Tracy, Dec 11, 2026): the site no longer shows a live road
// status, so the hourly logger reads no feed and never writes
// lib/status-history.json again. The status history page is a dated
// archive that ends on December 11, 2026. Any scheduled run of this
// script prints one line and exits 0, so it never commits.
//
// Usage: node scripts/log-status.mjs
console.log("history unchanged (site dormant since Dec 11, 2026)");
process.exit(0);
