import Link from "next/link";
import type { CaseStudyDto } from "@siam/shared";
import { Section } from "@/components/ui/Section";

export function CaseStudyCards({ items, limit = 3 }: { items: CaseStudyDto[]; limit?: number }) {
  const list = items.slice(0, limit);
  if (list.length === 0) return null;

  return (
    <Section
      id="results"
      tone="alt"
      stacked
      title="Results from real projects"
      intro={<p className="max-w-2xl">Each project started with an audit and a plan. These are the outcomes.</p>}
    >
      <ul className="grid gap-6 md:grid-cols-3">
        {list.map((cs) => {
          const [lead, ...rest] = cs.results;
          return (
            <li key={cs.slug} className="flex flex-col rounded-lg border border-rule bg-white p-7">
              <p className="text-sm font-medium text-muted">{cs.industry}</p>
              {lead ? (
                <p className="mt-5">
                  <span className="block text-5xl font-bold tracking-tight text-good">{lead.value}</span>
                  <span className="mt-1 block text-sm font-medium">{lead.label}</span>
                </p>
              ) : null}
              <h3 className="mt-6">{cs.title}</h3>
              <p className="mt-3 text-[0.95rem] text-muted">{cs.summary}</p>
              {rest.length > 0 ? (
                <dl className="mt-5 space-y-1.5 border-t border-rule pt-4 text-sm">
                  {rest.map((r) => (
                    <div key={r.label} className="flex justify-between gap-4">
                      <dt className="text-muted">{r.label}</dt>
                      <dd className="font-semibold">{r.value}</dd>
                    </div>
                  ))}
                </dl>
              ) : null}
              <Link
                href={`/case-study/${cs.slug}/`}
                className="mt-auto pt-6 font-semibold underline decoration-2 underline-offset-[6px] hover:decoration-mark"
              >
                Read the case study
              </Link>
            </li>
          );
        })}
      </ul>
      <p className="mt-8">
        <Link href="/case-study/" className="font-semibold underline decoration-2 underline-offset-[6px] hover:decoration-mark">
          All case studies
        </Link>
      </p>
    </Section>
  );
}
