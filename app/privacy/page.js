import JsonLd from "@/components/JsonLd";
import { SITE } from "@/lib/site-config";
import { webPageSchema } from "@/lib/schema";

export const metadata = {
  title: "Privacy | i15pass",
  description: "How i15pass handles your information: Google Analytics, Google AdSense ads and cookies, storm alert emails through Resend, and how to opt out.",
  alternates: { canonical: "/privacy" },
};

// B-53 (Dec 5, 2026, 7:43 AM run): this page said the site "carries no
// advertising" and that analytics "tell us a page was visited, not who
// visited it", while app/layout.js loads Google Analytics and the Google
// AdSense loader and app/api/subscribe sends storm alert signups through
// Resend. AdSense requires the policy to name Google's ad cookies and the
// opt out. Test: tests/privacy-ad-partners.test.mjs.
export default function PrivacyPage() {
  const p = "text-sm md:text-base text-secondary leading-relaxed";
  return (
    <main className="px-container-padding-mobile md:px-container-padding-desktop pb-20 md:pb-12">
      <JsonLd data={webPageSchema({ path: "/privacy", title: metadata.title, description: metadata.description })} />
      <h1 className="text-display-lg-mobile md:text-display-lg text-on-surface">Privacy</h1>
      <div className="mt-6 max-w-3xl space-y-4">
        <p className={p}>
          There are no accounts and no sign in on this site. Every verdict and camera on it can be read without
          giving us anything.
        </p>
        <h2 className="text-lg font-bold text-on-surface pt-2">Analytics</h2>
        <p className={p}>
          We measure the site with Google Analytics: the pages viewed, the device and browser, the referring site and
          a rough location taken from the IP address. We use it to see which pages drivers rely on and whether the
          site loads quickly. We do not sell this data.
          {" "}To stop Google Analytics from counting your visits on any site, install the{" "}<a href="https://tools.google.com/dlpage/gaoptout" className="text-primary font-semibold hover:underline">Google Analytics opt out browser add-on</a>.
        </p>
        <h2 className="text-lg font-bold text-on-surface pt-2">Ads and cookies</h2>
        <p className={p}>
          Ads here come from Google AdSense. Google and the third party vendors it works with use cookies to show ads
          based on your earlier visits to this site and to other sites. You can turn off personalized ads at{" "}
          <a href="https://adssettings.google.com" className="text-primary font-semibold hover:underline">adssettings.google.com</a>, and
          read how Google uses this data at{" "}
          <a href="https://policies.google.com/technologies/ads" className="text-primary font-semibold hover:underline">policies.google.com/technologies/ads</a>.
          Your browser settings can also block or clear cookies. Any new ad partner is named on this page before its
          ads appear.
        </p>
        <h2 className="text-lg font-bold text-on-surface pt-2">Storm alert emails</h2>
        <p className={p}>
          If you sign up for storm alerts, the address you give is sent through our email provider, Resend, and used
          only for those alerts. Each alert can be unsubscribed from, or write to {SITE.contactEmail} and we remove it.
        </p>
        <h2 className="text-lg font-bold text-on-surface pt-2">Public data sources</h2>
        <p className={p}>
          Camera images come from Nevada 511 and weather from the National Weather Service. Loading them connects your
          browser to those public services, as visiting their own sites would.
        </p>
        <p className={p}>Questions about any of this: write to {SITE.contactEmail}.</p>
        <p className="text-xs text-secondary">Last updated December 5, 2026.</p>
      </div>
    </main>
  );
}
