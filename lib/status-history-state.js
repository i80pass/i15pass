import fs from "node:fs";
import path from "node:path";

// True once lib/status-history.json holds an entry. An empty log page is
// noindex and stays out of the sitemap (CONTENT, Dec 10, 2026).
export function hasStatusHistory() {
  try {
    const data = JSON.parse(fs.readFileSync(path.join(process.cwd(), "lib", "status-history.json"), "utf8"));
    return Array.isArray(data.entries) && data.entries.length > 0;
  } catch {
    return false;
  }
}
