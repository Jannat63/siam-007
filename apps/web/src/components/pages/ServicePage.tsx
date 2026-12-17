import Link from "next/link";
import { getService, services } from "@siam/shared";
import { FinalCta } from "@/components/home/FinalCta";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { FaqList } from "@/components/seo/FaqList";
import { JsonLd } from "@/components/seo/JsonLd";
import { Section } from "@/components/ui/Section";
import { pageMeta, serviceSchema } from "@/lib/seo";
import { getSettings } from "@/lib/site";

function must(slug: string) {
  const svc = getService(slug);
  if (!svc) throw new Error(`Unknown service: ${slug}`);
  return svc;
}

export function serviceMeta(slug: string) {
  const svc = must(slug);
  return pageMeta({ title: svc.seoTitle, description: svc.seoDescription, path: svc.path });
}

export async function ServicePage({ slug }: { slug: string }) {
  const svc = must(slug);
  const settings = await getSettings();
  const related = services.filter((s) => s.slug !== slug).slice(0, 4);

  return (
    <>
      <JsonLd data={serviceSchema(svc)} />

      <section className="bg-paper pb-16 pt-10 md:pb-24">
        <div className="wrap">
          <Breadcrumbs items={[{ name: "Services", path: "/services/" }, { name: svc.navTitle, path: svc.path }]} />
          <div className="mt-10 max-w-4xl">
            <h1>{svc.title}</h1>
            <p className="mt-6 max-w-2xl text-2xl font-medium leading-snug md:text-[1.7rem]">{svc.headline}</p>
            <div className="mt-8 max-w-2xl space-y-4 text-lg text-muted">
              {svc.intro.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </div>
        </div>
      </section>

      <Section id="deliverables" tone="alt" title="What you get">
        <dl className="border-b border-rule">
          {svc.deliverables.map((d) => (
            <div key={d.title} className="grid gap-2 border-t border-rule py-6 md:grid-cols-5 md:gap-8">
              <dt className="text-lg font-semibold md:col-span-2">{d.title}</dt>
              <dd className="text-muted md:col-span-3">{d.text}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section id="fit" title="This is a good fit if">
        <ul className="space-y-4 text-lg">
          {svc.fit.map((f) => (
            <li key={f} className="flex gap-4">
              <span aria-hidden="true" className="mt-[0.7em] size-2 shrink-0 bg-ink" />
              {f}
            </li>
          ))}
        </ul>
      </Section>

      <Section id="faq" tone="alt" title="Common questions">
        <FaqList items={svc.faqs} />
      </Section>

      <Section id="related" title="Related services">
        <ul className="border-b border-rule">
          {related.map((r) => (
            <li key={r.slug} className="border-t border-rule py-5">
              <Link href={r.path} className="text-xl font-semibold underline-offset-4 hover:underline">
                {r.title}
              </Link>
              <p className="mt-1 max-w-xl text-muted">{r.summary}</p>
            </li>
          ))}
        </ul>
      </Section>

      <FinalCta settings={settings} />
    </>
  );
}
