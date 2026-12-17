import Link from "next/link";
import { getService } from "@siam/shared";
import { Section } from "@/components/ui/Section";

function must(slug: string) {
  const s = getService(slug);
  if (!s) throw new Error(`Missing service content: ${slug}`);
  return s;
}

export function ServiceRows() {
  const seo = must("seo");
  const aeo = must("aeo");
  const geo = must("geo");
  const technical = must("technical-seo");
  const local = must("local-seo");

  const rows = [
    {
      title: "SEO strategy and audits",
      text: seo.summary,
      points: seo.deliverables.slice(0, 4).map((d) => d.title),
      links: [{ label: "SEO strategy", href: seo.path }],
    },
    {
      title: "AI search: AEO and GEO",
      text: "Make your business easy for Google's answer boxes and for ChatGPT, Gemini and Perplexity to understand, trust and cite.",
      points: ["Featured snippets and People Also Ask", "Entity and brand clarity", "Citable content and schema", "Crawler access for AI tools"],
      links: [
        { label: "Answer engine optimization", href: aeo.path },
        { label: "Generative engine optimization", href: geo.path },
      ],
    },
    {
      title: "Technical and on-page SEO",
      text: technical.summary,
      points: technical.deliverables.slice(0, 4).map((d) => d.title),
      links: [
        { label: "Technical SEO", href: technical.path },
        { label: "On-page SEO", href: "/services/on-page-seo/" },
      ],
    },
    {
      title: "Local SEO and Google Maps",
      text: local.summary,
      points: local.deliverables.slice(0, 4).map((d) => d.title),
      links: [{ label: "Local SEO", href: local.path }],
    },
  ];

  return (
    <Section id="services" title="What I do" intro="Four areas of work, from the foundations to AI search. Most clients start with an audit.">
      <ul className="border-b border-rule">
        {rows.map((row) => (
          <li key={row.title} className="border-t border-rule py-9">
            <h3 className="text-2xl md:text-3xl">{row.title}</h3>
            <p className="mt-3 max-w-xl text-muted">{row.text}</p>
            <ul className="mt-5 grid max-w-xl gap-x-6 gap-y-2 text-[0.95rem] sm:grid-cols-2">
              {row.points.map((p) => (
                <li key={p} className="flex gap-3">
                  <span aria-hidden="true" className="mt-[0.6em] size-1.5 shrink-0 bg-ink" />
                  {p}
                </li>
              ))}
            </ul>
            <p className="mt-6 flex flex-wrap gap-x-6 gap-y-2 font-semibold">
              {row.links.map((l) => (
                <Link key={l.href} href={l.href} className="underline decoration-2 underline-offset-[6px] hover:decoration-mark">
                  {l.label}
                </Link>
              ))}
            </p>
          </li>
        ))}
      </ul>
      <p className="mt-8">
        <Link href="/services/" className="font-semibold underline decoration-2 underline-offset-[6px] hover:decoration-mark">
          See every service
        </Link>
      </p>
    </Section>
  );
}
