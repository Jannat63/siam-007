import { tools } from "@siam/shared";
import { FinalCta } from "@/components/home/FinalCta";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { Portrait } from "@/components/ui/Portrait";
import { Section } from "@/components/ui/Section";
import { abs, pageMeta, profilePageSchema } from "@/lib/seo";
import { getSettings } from "@/lib/site";

export const metadata = pageMeta({
  title: "About Siam Samin, SEO, AEO and GEO Consultant",
  description:
    "Siam Samin is an SEO and AI-search consultant in Bangladesh who helps businesses grow through Google rankings, local search and AI visibility.",
  path: "/about/",
});

const principles = [
  {
    title: "Strategy before tactics",
    text: "I start with your business goals and your customers, then choose the work that serves them. A rankings report is not the goal. Enquiries and sales are.",
  },
  {
    title: "Evidence over opinion",
    text: "Decisions come from Search Console, analytics and what is ranking today, not from rules of thumb that stopped being true.",
  },
  {
    title: "Plain reporting",
    text: "You will always know what was done, why it was done and what changed as a result, in words you do not need a glossary for.",
  },
];

export default async function AboutPage() {
  const s = await getSettings();
  return (
    <>
      <JsonLd data={profilePageSchema(abs("/about/"))} />

      <section className="bg-paper pb-20 pt-10 md:pb-28">
        <div className="wrap">
          <Breadcrumbs items={[{ name: "About", path: "/about/" }]} />
          <div className="mt-10 grid gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-7">
              <h1>About {s.name}</h1>
              <p className="mt-7 max-w-2xl text-xl leading-relaxed">
                {s.name} is an SEO and AI-search consultant based in {s.city}, {s.country}. He helps businesses get
                found on Google, named in answers from ChatGPT and Gemini, and chosen by the customers who find them.
              </p>
              <div className="mt-6 max-w-2xl space-y-4 text-lg text-muted">
                <p>
                  I work with businesses that want search to bring in enquiries and sales, not only visits. That means
                  fixing what holds a site back, publishing what customers are searching for, and making sure your
                  business is described clearly wherever people look for answers.
                </p>
                <p>
                  Clients include a migration and education agency, an aesthetic clinic and an automotive business.
                  I work remotely with clients in {s.country} and in other markets.
                </p>
              </div>
            </div>
            <div className="lg:col-span-5">
              <Portrait className="mx-auto max-w-sm lg:max-w-none" />
            </div>
          </div>
        </div>
      </section>

      <Section id="approach" tone="alt" title="How I approach the work">
        <ul className="space-y-10">
          {principles.map((p) => (
            <li key={p.title} className="border-t border-ink pt-5">
              <h3 className="text-xl">{p.title}</h3>
              <p className="mt-2 max-w-xl text-muted">{p.text}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="facts" title="At a glance">
        <dl className="border-b border-rule">
          {[
            ["Based in", `${s.city}, ${s.country}`],
            ["Focus", "SEO, answer engine optimization (AEO) and generative engine optimization (GEO)"],
            ["Experience", `${s.yearsExperience} years in SEO`],
            ["Works with", "Businesses in Bangladesh and international clients, remotely"],
            ["Tools", tools.join(", ")],
          ].map(([k, v]) => (
            <div key={k} className="grid gap-1 border-t border-rule py-4 sm:grid-cols-4 sm:gap-6">
              <dt className="font-semibold">{k}</dt>
              <dd className="text-muted sm:col-span-3">{v}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <FinalCta settings={s} />
    </>
  );
}
