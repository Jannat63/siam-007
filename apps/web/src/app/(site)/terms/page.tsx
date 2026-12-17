import { LegalPage } from "@/components/pages/LegalPage";
import { pageMeta } from "@/lib/seo";
import { getSettings } from "@/lib/site";

export const metadata = pageMeta({
  title: "Terms of Use",
  description: "The terms for using siamsamin.com and how consulting work is agreed.",
  path: "/terms/",
});

export default async function TermsPage() {
  const s = await getSettings();
  return (
    <LegalPage
      title="Terms of use"
      path="/terms/"
      updated="December 2026"
      intro="By using this website you agree to these terms."
      sections={[
        {
          heading: "About this site",
          body: [
            `siamsamin.com is operated by ${s.name}. The content is general information about SEO, AEO, GEO and related services, not advice for your specific situation.`,
          ],
        },
        {
          heading: "Consulting work",
          body: [
            "Any consulting or marketing work is agreed separately in writing, including scope, fees and timelines. Nothing on this website is an offer or a guarantee of results. Search engines and AI tools change often and are outside my control.",
          ],
        },
        {
          heading: "Results shown",
          body: [
            "Case studies describe the outcome of specific projects at a specific time. Results for your business will depend on your market, site and competitors.",
          ],
        },
        {
          heading: "Intellectual property",
          body: [
            "The text, design and code of this site belong to the site owner unless stated otherwise. You may quote short excerpts with a link back to the source.",
          ],
        },
        {
          heading: "Links to other sites",
          body: ["This site links to third-party sites. I am not responsible for their content or practices."],
        },
        {
          heading: "Liability",
          body: [
            "The site is provided as is. To the extent the law allows, I am not liable for losses arising from use of the site or reliance on its content.",
          ],
        },
        {
          heading: "Contact",
          body: [`Questions about these terms: ${s.email}.`],
        },
      ]}
    />
  );
}
