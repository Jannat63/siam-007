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
            "When analytics is turned on for the site, you are asked first. Google Analytics is not loaded and sets no cookies unless you choose Accept analytics. If you accept, its cookies (named _ga and _ga_ followed by an ID) tell me how many people visit, which pages they read and how they found the site. They last up to two years. This data is aggregated and is not used to identify you personally.",
            "You can change your mind at any time with the Cookie settings link in the footer. Declining removes the analytics cookies from your browser.",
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
