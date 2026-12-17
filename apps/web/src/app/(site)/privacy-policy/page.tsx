import { LegalPage } from "@/components/pages/LegalPage";
import { pageMeta } from "@/lib/seo";
import { getSettings } from "@/lib/site";

export const metadata = pageMeta({
  title: "Privacy Policy",
  description: "How siamsamin.com collects, uses and protects the information you send through the site.",
  path: "/privacy-policy/",
});

export default async function PrivacyPage() {
  const s = await getSettings();
  return (
    <LegalPage
      title="Privacy policy"
      path="/privacy-policy/"
      updated="December 2026"
      intro="This policy explains what personal information siamsamin.com collects, why, and what you can do about it."
      sections={[
        {
          heading: "Who is responsible",
          body: [`This website is run by ${s.name}, ${s.city}, ${s.country}. For anything in this policy, email ${s.email}.`],
        },
        {
          heading: "What I collect",
          body: [
            "When you use the contact or free audit form: your name, email address, message and the service you asked about. Phone number and website are collected only if you enter them.",
            "When you visit: your IP address, browser type and the pages you view. The IP address is used for spam protection and rate limiting. If analytics is enabled, it is also used to measure how the site is used.",
          ],
        },
        {
          heading: "How I use it",
          body: [
            "To reply to your enquiry, to prepare an audit you asked for, to keep the site secure and to understand which pages are useful. I do not sell your information and I do not use it for unrelated marketing.",
          ],
        },
        {
          heading: "Who else handles it",
          body: [
            "Form submissions are stored in a database and sent to me by email, using hosting and email providers that process data on my behalf. If Google Analytics is enabled, Google processes visit data under its own terms.",
          ],
        },
        {
          heading: "How long I keep it",
          body: [
            "Enquiry details are kept for as long as needed to reply and keep a record of our conversation. You can ask me to delete them at any time.",
          ],
        },
        {
          heading: "Your choices",
          body: [
            `You can ask to see, correct or delete the information I hold about you by emailing ${s.email}. I will respond within a reasonable time.`,
          ],
        },
        {
          heading: "Changes",
          body: ["If this policy changes, the date at the top will be updated."],
        },
      ]}
    />
  );
}
