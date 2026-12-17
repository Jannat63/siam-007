import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FinalCta } from "@/components/home/FinalCta";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { Section } from "@/components/ui/Section";
import { caseStudySchema, pageMeta } from "@/lib/seo";
import { getCaseStudies, getCaseStudy, getSettings } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const all = await getCaseStudies();
  return all.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const cs = await getCaseStudy(slug);
  if (!cs) return {};
  return pageMeta({ title: cs.title, description: cs.summary, path: `/case-study/${cs.slug}/` });
}

export default async function CaseStudyPage({ params }: Props) {
  const { slug } = await params;
  const [cs, settings] = await Promise.all([getCaseStudy(slug), getSettings()]);
  if (!cs) notFound();

  const path = `/case-study/${cs.slug}/`;

  return (
    <>
      <JsonLd data={caseStudySchema(cs, path)} />

      <section className="bg-paper pb-16 pt-10 md:pb-20">
        <div className="wrap">
          <Breadcrumbs items={[{ name: "Case studies", path: "/case-study/" }, { name: cs.industry, path }]} />
          <div className="mt-10 max-w-4xl">
            <p className="font-medium text-muted">{cs.industry}</p>
            <h1 className="mt-3">{cs.title}</h1>
            <p className="mt-6 max-w-2xl text-lg text-muted">{cs.summary}</p>
          </div>

          {cs.results.length > 0 ? (
            <dl className="mt-12 grid gap-px overflow-hidden rounded-lg border border-rule bg-rule sm:grid-cols-2 lg:grid-cols-4">
              {cs.results.map((r) => (
                <div key={r.label} className="bg-white p-6">
                  <dd className="text-4xl font-bold tracking-tight">{r.value}</dd>
                  <dt className="mt-1 text-[0.95rem] font-medium">{r.label}</dt>
                  {r.dateRange || r.source ? (
                    <p className="mt-2 text-sm text-muted">{[r.dateRange, r.source].filter(Boolean).join(", ")}</p>
                  ) : null}
                </div>
              ))}
            </dl>
          ) : null}
        </div>
      </section>

      {cs.problem ? (
        <Section id="problem" tone="alt" title="The problem">
          <p className="max-w-2xl text-lg">{cs.problem}</p>
        </Section>
      ) : null}

      {cs.approach ? (
        <Section id="approach" title="What I did">
          <p className="max-w-2xl text-lg">{cs.approach}</p>
          {cs.screenshotUrl ? (
            // Uploaded from the admin, served through the /uploads rewrite
            // eslint-disable-next-line @next/next/no-img-element
            <img src={cs.screenshotUrl} alt={`Search performance for ${cs.industry}`} className="mt-10 w-full rounded-lg border border-rule" loading="lazy" />
          ) : null}
        </Section>
      ) : null}

      <section className="bg-paper pb-16">
        <div className="wrap">
          <Link href="/case-study/" className="font-semibold underline decoration-2 underline-offset-[6px] hover:decoration-mark">
            All case studies
          </Link>
        </div>
      </section>

      <FinalCta settings={settings} />
    </>
  );
}
