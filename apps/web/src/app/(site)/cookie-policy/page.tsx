import { LegalPage } from "@/components/pages/LegalPage";
import { pageMeta } from "@/lib/seo";
import { getSettings } from "@/lib/site";

export const metadata = pageMeta({
  title: "Cookie Policy",
  description: "Which cookies siamsamin.com uses and how you can control them.",
  path: "/cookie-policy/",
});

export default async function CookiePage() {
  const s = await getSettings();
  return (
    <LegalPage
      title="Cookie policy"
      path="/cookie-policy/"
      updated="December 2026"
      intro="Cookies are small files a website stores in your browser. This page lists the ones siamsamin.com can use."
      sections={[
        {
          heading: "Cookies the site needs",
          body: [
            "Visitors do not receive any essential cookies. A sign-in cookie is set only for the site owner when they log in to the admin area.",
          ],
        },
        {
          heading: "Analytics cookies",
          body: [
            "If analytics is enabled, Google Analytics sets cookies that tell me how many people visit, which pages they read and how they found the site. This data is aggregated and is not used to identify you personally.",
          ],
        },
        {
          heading: "Controlling cookies",
          body: [
            "You can block or delete cookies in your browser settings. Blocking analytics cookies does not affect how the site works. Google also offers a browser add-on to opt out of Google Analytics.",
          ],
        },
        {
          heading: "Questions",
          body: [`Email ${s.email} if you have any questions about cookies on this site.`],
        },
      ]}
    />
  );
}
