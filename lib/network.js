// Our road status sites, one plain line each (STYLE.md 12, B-34, Dec 5,
// 2026). The footer links at most three neighbors a driver would use next,
// plus /network, which lists every site. Each line names only the roads the
// site itself covers. Hosts match the addresses the footer already used.

export const NETWORK = [
  { host: "i80pass.com", line: "I-80 over Donner Pass and the Lake Tahoe highways, California and Nevada." },
  { host: "i90live.com", line: "I-90 over Snoqualmie Pass, Washington." },
  { host: "us2pass.com", line: "US-2 over Stevens Pass, Washington." },
  { host: "whitepasslive.com", line: "US-12 over White Pass, Washington." },
  { host: "i5pass.com", line: "I-5 over Siskiyou Summit and the Oregon Cascade passes: Santiam, Willamette and Government Camp." },
  { host: "rogerspasslive.com", line: "Trans-Canada Highway 1 over Rogers Pass, British Columbia." },
  { host: "coquihallalive.com", line: "Highway 5, the Coquihalla, British Columbia." },
  { host: "wasatchpasses.com", line: "I-80 Parleys Canyon and the Wasatch roads, Utah." },
  { host: "i70pass.com", line: "I-70 through the Eisenhower Tunnel and over Vail Pass, Colorado." },
  { host: "395live.com", line: "US-395 through the Eastern Sierra, California and Nevada." },
  { host: "mammothpass.com", line: "The roads to Mammoth Lakes, SR-203 and US-395, California." },
  { host: "grapevinepass.com", line: "I-5 over the Grapevine and SR-58 over Tehachapi, California." },
  { host: "i15pass.com", line: "I-15 from Cajon Pass through Las Vegas to the Virgin River Gorge, California and Nevada." },
  { host: "bigbearroads.com", line: "SR-18, SR-38 and SR-330 to Big Bear, California." },
  { host: "i17pass.com", line: "I-17 from Phoenix to Flagstaff, Arizona." },
  { host: "i40pass.com", line: "I-40 from Asheville to Knoxville, North Carolina and Tennessee." },
  { host: "i77pass.com", line: "I-77 over Fancy Gap, Virginia." },
  { host: "thruwaypass.com", line: "The New York State Thruway, I-90." },
  { host: "idahopass.com", line: "I-90 over Fourth of July Pass and Lookout Pass, Idaho." },
];

export const THIS_SITE = "i15pass.com";

// The next sites a driver on this road would open (STYLE.md 12: at most three).
export const NEIGHBORS = [
  { host: "bigbearroads.com", label: "Big Bear, off I-15 at Cajon Pass, California" },
  { host: "grapevinepass.com", label: "I-5 over the Grapevine, north of Los Angeles" },
  { host: "wasatchpasses.com", label: "Salt Lake City and the Wasatch, up I-15 north" },
];

// Every link to a network site names the www host its sitemap and canonical use (B-163).
export const networkUrl = (host) => `https://www.${host}`;
