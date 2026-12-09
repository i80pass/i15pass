// Terms of use sections from LEGAL.md (Tracy, Dec 3, 2026; B-37), with
// [SITE] and [OWNER] filled in (PARITY, Dec 8, 2026, C-574 item 4; same
// text as i80pass and i90live). Every site's /terms carries these sections
// word for word; only the names and the data sources change.

export const LEGAL_SITE = "i15pass.com";
export const LEGAL_OWNER = "Bright Red Design LLC";

const S = LEGAL_SITE;
const O = LEGAL_OWNER;

export const LEGAL_LEAD = [
  {
    heading: "Use this site at your own risk",
    body: [
      `Road, weather and traffic conditions change faster than any website can show. Everything on ${S} is general information to help you plan. It is not a guarantee that any road, lane, bridge or route is open, safe or passable. You are responsible for your own driving decisions. Always obey posted signs, traffic control devices, chain control crews and law enforcement, and check the official agency source before and during your trip.`,
    ],
  },
  {
    heading: "Not navigation or directions",
    body: [
      `${S} does not give turn by turn directions. Routes, detours, distances and travel times described here are general descriptions, not instructions to drive any road. Roads, bridges and detours can close without notice. Follow official detour signs and directions from the people working the road.`,
    ],
  },
];

export const LEGAL_MIDDLE = [
  {
    heading: "No warranty",
    body: [
      `The site and all its content are provided "as is" and "as available", without warranties of any kind, express or implied, including any warranty of accuracy, completeness, timeliness, or fitness for a particular purpose. Data from NDOT (Nevada 511), Caltrans, the National Weather Service and the camera owners is shown as we receive it and may be delayed, incomplete or wrong.`,
    ],
  },
  {
    heading: "Limitation of liability",
    body: [
      `To the fullest extent the law allows, ${O} and its owners, writers and partners are not liable for any loss or damage of any kind, including personal injury, vehicle damage, delay, missed travel, or any direct, indirect, incidental or consequential damages, arising from your use of, or reliance on, ${S} or any information on it.`,
    ],
  },
];

export const LEGAL_END = [
  {
    heading: "Emergencies",
    body: [`${S} is not an emergency service. In an emergency, call 911.`],
  },
  {
    heading: "Tell us when something is wrong",
    body: [
      `If you see information on ${S} that is wrong, tell us through the Contact page and we will check and correct it promptly.`,
    ],
  },
  {
    heading: "Governing law",
    body: ["These terms are governed by the laws of the State of Nevada."],
  },
];
