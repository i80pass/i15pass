// DORMANT (Tracy, Dec 11, 2026): official agency pages for the Check
// current conditions card, the retired status APIs and the status
// history archive. Only URLs this repo already carried are used: Nevada
// 511 (lib/site-config.js, lib/law.js), Caltrans QuickMap (the former
// STATUS UNAVAILABLE link) and the Caltrans chain control page
// (lib/law.js). No URL here was added from memory or from a search.

export const NEVADA_511 = { name: "Nevada 511", url: "https://www.nvroads.com" };
export const CALTRANS_QUICKMAP = { name: "Caltrans QuickMap", url: "https://quickmap.dot.ca.gov/" };
export const CALTRANS_CHAINS = { name: "Caltrans chain controls", url: "https://dot.ca.gov/travel/winter-driving-tips/chain-controls" };

const NEVADA_LINKS = [{ label: "Nevada 511 road conditions", url: NEVADA_511.url }];
const CALTRANS_LINKS = [
  { label: "Caltrans QuickMap road conditions and cameras", url: CALTRANS_QUICKMAP.url },
  { label: "Caltrans chain controls", url: CALTRANS_CHAINS.url },
];

// The whole corridor: Nevada 511 for the Nevada stretches, Caltrans for
// Mountain Pass and Cajon Pass on the California side.
export const CORRIDOR_OFFICIAL = {
  road: "I-15",
  agency: "Nevada 511",
  links: [...NEVADA_LINKS, ...CALTRANS_LINKS],
};

// Per stretch: Cajon Pass is a Caltrans stretch; the Mountain Pass summit
// is in California, so its card names Caltrans and keeps the Nevada 511
// link for the approach; the Nevada stretches name Nevada 511.
export function officialFor(corridor) {
  const road = `${corridor.routeLabel} through ${corridor.name}`;
  if (corridor.slug === "cajon-pass") return { road, agency: "Caltrans", links: CALTRANS_LINKS };
  if (corridor.slug === "mountain-pass") return { road, agency: "Caltrans", links: [...CALTRANS_LINKS, ...NEVADA_LINKS] };
  return { road, agency: "Nevada 511", links: NEVADA_LINKS };
}

// The official status URL a retired status API points to.
export const OFFICIAL_STATUS_URL = NEVADA_511.url;
