import Link from "next/link";
import { services } from "@siam/shared";
import { FinalCta } from "@/components/home/FinalCta";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { Section } from "@/components/ui/Section";
import { pageMeta } from "@/lib/seo";
import { getSettings } from "@/lib/site";

export const metadata = pageMeta({
  title: "SEO, AEO and GEO Services in Bangladesh",
  description:
    "SEO strategy, technical and on-page SEO, local SEO, answer engine optimization, generative engine optimization and Meta ads for businesses that want more qualified customers.",
  path: "/services/",
});

const groups = [
  { id: "seo", title: "SEO", intro: "The foundations that decide whether you are found at all." },
  { id: "ai", title: "AI search", intro: "Being understood and cited by answer engines and AI assistants." },
  { id: "growth", title: "Paid and social", intro: "Reaching people before they search." },
] as const;

export default async function ServicesPage() {
  const settings = await getSettings();
  return (
    <>
      <section className="bg-paper pb-12 pt-10">
        <div className="wrap">
          <Breadcrumbs items={[{ name: "Services", path: "/services/" }]} />
          <h1 className="mt-10 max-w-4xl">SEO, AI search and growth services</h1>
          <p className="mt-6 max-w-2xl text-lg text-muted">
            Most clients start with an audit and a prioritised plan, then choose the services that move the numbers
            that matter to their business.
          </p>
        </div>
      </section>

      {groups.map((g, i) => {
        const items = services.filter((s) => s.group === g.id);
        return (
          <Section key={g.id} id={g.id} tone={i % 2 === 0 ? "paper" : "alt"} title={g.title} intro={g.intro}>
            <ul className="border-b border-rule">
              {items.map((s) => (
                <li key={s.slug} className="border-t border-rule py-7">
                  <h2 className="text-2xl md:text-3xl">
                    <Link href={s.path} className="hover:underline">
                      {s.title}
                    </Link>
                  </h2>
                  <p className="mt-3 max-w-xl text-muted">{s.summary}</p>
                  <Link href={s.path} className="mt-4 inline-block font-semibold underline decoration-2 underline-offset-[6px] hover:decoration-mark">
                    Learn more
                  </Link>
                </li>
              ))}
            </ul>
          </Section>
        );
      })}

      <FinalCta settings={settings} />
    </>
  );
}
