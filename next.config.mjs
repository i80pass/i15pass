import { createRequire } from "node:module";
const require = createRequire(import.meta.url);

// Next's default HTML limited bot pattern (see htmlLimitedBots below).
function nextHtmlLimitedBots() {
  try {
    return require("next/dist/shared/lib/router/utils/html-bots.js").HTML_LIMITED_BOT_UA_RE.source;
  } catch {
    return "[\\w-]+-Google|Google-[\\w-]+|Chrome-Lighthouse|Slurp|DuckDuckBot|baiduspider|yandex|sogou|bitlybot|tumblr|vkShare|quora link preview|redditbot|ia_archiver|Bingbot|BingPreview|applebot|facebookexternalhit|facebookcatalog|Twitterbot|LinkedInBot|Slackbot|Discordbot|WhatsApp|SkypeUriPreview|Yeti|googleweblight";
  }
}
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  // SPEED (Dec 8, 2026, port of i80pass): React's early hints (next/font
  // preloads, CSS preload, preconnects) go in the HTML head as link tags,
  // not only in an HTTP Link header, which the live i80pass head showed was
  // not reaching browsers (S-313, S-314). Nothing visible changes.
  // Guarded by tests/hints-in-html-head.test.mjs.
  reactMaxHeadersLength: 0,
  // SPEED (Dec 8, 2026, port of i80pass B-224): Googlebot gets the title,
  // description and canonical in the HTML head. Next 16 streams metadata
  // from an async generateMetadata into the body for user agents outside
  // htmlLimitedBots, and Googlebot is outside Next's list; Google reads
  // rel=canonical only in the head. Visitors keep the streamed path, so
  // first paint is unchanged. Next's own list stays whole.
  htmlLimitedBots: new RegExp(`${nextHtmlLimitedBots()}|Googlebot`, "i"),
  output: "standalone",
  turbopack: {
    root: __dirname,
  },
  images: {
    minimumCacheTTL: 2678400, // 31 days
    // Camera stills are rendered with plain img tags straight from UDOT
    // Traffic's service, so no remote next/image patterns are needed.
    remotePatterns: [],
  },
};

export default nextConfig;
