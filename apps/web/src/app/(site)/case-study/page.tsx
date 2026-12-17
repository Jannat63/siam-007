import { FinalCta } from "@/components/home/FinalCta";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { CaseStudyCards } from "@/components/home/CaseStudyCards";
import { pageMeta } from "@/lib/seo";
import { getCaseStudies, getSettings } from "@/lib/site";

export const metadata = pageMeta({
  title: "SEO Case Studies and Results",
  description:
    "Real SEO and local search projects: what the problem was, what was done and the results, from a migration and education agency to an aesthetic clinic.",
  path: "/case-study/",
});

export default async function CaseStudyIndex() {
  const [items, settings] = await Promise.all([getCaseStudies(), getSettings()]);
  return (
    <>
      <section className="bg-paper pb-4 pt-10">
        <div className="wrap">
          <Breadcrumbs items={[{ name: "Case studies", path: "/case-study/" }]} />
          <h1 className="mt-10 max-w-4xl">Case studies</h1>
          <p className="mt-6 max-w-2xl text-lg text-muted">
            What the problem was, what was done and what changed. Every project started with an audit and a plan.
          </p>
        </div>
      </section>
      <CaseStudyCards items={items} limit={items.length} />
      <FinalCta settings={settings} />
    </>
  );
}
