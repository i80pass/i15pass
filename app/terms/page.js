import { LEGAL_LEAD, LEGAL_MIDDLE, LEGAL_END } from "@/lib/legal-terms";
// Terms of use (AdSense legal page backlog, Dec 2, 2026): the
// site had a privacy policy but no terms. Same SECTIONS array
// pattern as this site's privacy policy.

export const revalidate = 86400;

export const metadata = {
  title: "Terms of Use | i15pass.com",
  description: "Terms of use for i15pass.com: conditions data comes from NDOT and Caltrans and is provided as is with no guarantee, posted signs and officers always govern, and the site is not an official source.",
  alternates: { canonical: "https://www.i15pass.com/terms" },
};

const SECTIONS = [
  {
    title: "Using this site",
    text: "i15pass.com is a free road conditions site for drivers on I-15 from Cajon Pass in California through Las Vegas to the Virgin River Gorge, operated by Bright Red Design LLC. By using the site you accept these terms. The site is for planning a drive. Never use it while you are the one driving: check before you leave, or have a passenger check.",
  },
  {
    title: "The data is provided as is",
    text: "The conditions, restrictions, closures, and camera images on this site come from the Nevada Department of Transportation (NDOT) through Nevada 511 and from the California Department of Transportation (Caltrans), and are republished as they are reported. That data is provided as is, with no guarantee that it is accurate, complete, or current at the moment you read it. Feeds lag, reports change, and a page can only show the newest read it has. When a feed cannot be trusted, the page says the status is unavailable rather than guessing.",
  },
  {
    title: "The sign on the road wins",
    text: "Road conditions can change faster than any feed. The posted sign, the restriction in force, and the instruction of any officer on the road govern your drive, and they override anything this site shows, every time, without exception.",
  },
  {
    title: "Not an official source",
    text: "i15pass.com is not affiliated with NDOT, Caltrans, the National Weather Service, or any government body, and nothing on this site is an official notice. For the official record, use Nevada 511 at nvroads.com in Nevada and Caltrans QuickMap at quickmap.dot.ca.gov in California. In an emergency, call 911.",
  },
  {
    title: "Content and ownership",
    text: "The writing and design on this site belong to Bright Red Design LLC unless a page says otherwise. Camera images and feed data belong to NDOT, Caltrans and the other agencies that publish them. You may link to any page here. Republishing the writing or the design as your own is not permitted.",
  },
  {
    title: "Privacy and changes",
    text: "How the site handles data about visitors is covered by the privacy policy at i15pass.com/privacy, which is part of these terms. These terms may be updated as the site changes; the version on this page is the current one, and continuing to use the site after an update means accepting it. Last updated December 8, 2026.",
  },
];

export default function TermsPage() {
  return (
    <main className="pt-6 pb-20 md:pb-12 px-container-padding-mobile md:px-container-padding-desktop max-w-[1200px] mx-auto w-full">
      <section className="mb-8">
        <h1 className="text-xl md:text-2xl font-black text-on-surface mb-4 tracking-wide uppercase">
          Terms of Use
        </h1>
        <p className="text-[11px] text-secondary font-mono uppercase tracking-wide">
          i15pass.com · Bright Red Design
        </p>
      </section>
      {LEGAL_LEAD.map((s) => (
        <section key={s.heading} className="mb-8">
          <h2 className="text-lg font-bold text-on-surface mb-2">{s.heading}</h2>
          {s.body.map((t, i) => (
            <p key={i} className="text-sm md:text-base text-secondary leading-relaxed">{t}</p>
          ))}
        </section>
      ))}
      {SECTIONS.map((s) => (
        <section key={s.title} className="mb-8">
          <h2 className="text-lg font-bold text-on-surface mb-2">{s.title}</h2>
          <p className="text-sm md:text-base text-secondary leading-relaxed">{s.text}</p>
        </section>
      ))}
      {LEGAL_MIDDLE.map((s) => (
        <section key={s.heading} className="mb-8">
          <h2 className="text-lg font-bold text-on-surface mb-2">{s.heading}</h2>
          {s.body.map((t, i) => (
            <p key={i} className="text-sm md:text-base text-secondary leading-relaxed">{t}</p>
          ))}
        </section>
      ))}
      {LEGAL_END.map((s) => (
        <section key={s.heading} className="mb-8">
          <h2 className="text-lg font-bold text-on-surface mb-2">{s.heading}</h2>
          {s.body.map((t, i) => (
            <p key={i} className="text-sm md:text-base text-secondary leading-relaxed">{t}</p>
          ))}
        </section>
      ))}
    </main>
  );
}
