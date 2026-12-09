import { SITE } from "@/lib/site-config";
// Contact page (PARITY, Dec 8, 2026, C-574 item 4): the site had no
// contact page and the footer linked none. Same SECTIONS pattern as the
// network's other contact pages.

export const revalidate = 86400;

export const metadata = {
  title: "Contact i15pass.com | Report a Road Condition or Camera Problem",
  description: "How to contact i15pass.com: report an I-15 condition that does not match the road, a camera problem, or an error on the site. Conditions data comes from NDOT and Caltrans.",
  alternates: { canonical: "https://www.i15pass.com/contact" },
};

const SECTIONS = [
  {
    title: "The address",
    text: `Email is the way to reach us: ${SITE.contactEmail}. A small team reads everything that comes in. We cannot promise a personal reply to every message, but every report is read, and reports about wrong information go to the front of the line.`,
  },
  {
    title: "A condition that does not match the road",
    text: "If this site says I-15 is open and you are looking at a closure, or the site shows a restriction and traffic is moving normally, tell us the place, the direction, and the time. A mismatch between the site and the road is the most useful thing a driver can send us, and we check it against the official feed the same day.",
  },
  {
    title: "A camera problem",
    text: "A frozen frame, a camera that has gone dark, or a camera showing the wrong location. Tell us which camera, by name or by the page you saw it on, and we will check the feed.",
  },
  {
    title: "An error in the guides",
    text: "The corridor and camera pages here are ours, and if something in them is wrong, out of date, or unclear, we want to know.",
  },
  {
    title: "Where the data comes from",
    text: "The conditions data on this site comes from the Nevada Department of Transportation (NDOT) through Nevada 511 and from the California Department of Transportation (Caltrans), and the weather data comes from the National Weather Service. If the official report itself is wrong, the fastest fix is often with the agency, but tell us anyway: if our pages are reading the feed wrong, that is ours to fix.",
  },
  {
    title: "What we cannot do",
    text: "i15pass.com is not NDOT, not Caltrans and not any government agency. We cannot clear a road, lift a restriction, or send help. In an emergency, call 911. For official information, Nevada 511 at nvroads.com and Caltrans QuickMap at quickmap.dot.ca.gov are the official sources, and the posted sign and the officer on the road always have the final word over anything on this site.",
  },
];

export default function ContactPage() {
  return (
    <main className="pt-6 pb-20 md:pb-12 px-container-padding-mobile md:px-container-padding-desktop max-w-[1200px] mx-auto w-full">
      <section className="mb-8">
        <h1 className="text-xl md:text-2xl font-black text-on-surface mb-4 tracking-wide uppercase">
          Contact i15pass.com
        </h1>
        <p className="text-[11px] text-secondary font-mono uppercase tracking-wide">
          i15pass.com · Bright Red Design
        </p>
      </section>
      <section className="mb-8">
        <p className="text-sm md:text-base text-secondary leading-relaxed">
          Write to us at{" "}
          <a href={`mailto:${SITE.contactEmail}`} className="text-primary font-semibold hover:underline">
            {SITE.contactEmail}
          </a>
          . The reports drivers send from the road are a real part of how this site stays accurate.
        </p>
      </section>
      {SECTIONS.map((s) => (
        <section key={s.title} className="mb-8">
          <h2 className="text-lg font-bold text-on-surface mb-2">{s.title}</h2>
          <p className="text-sm md:text-base text-secondary leading-relaxed">{s.text}</p>
        </section>
      ))}
    </main>
  );
}
