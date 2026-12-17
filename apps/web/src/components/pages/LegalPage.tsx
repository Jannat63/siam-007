import { Breadcrumbs } from "@/components/seo/Breadcrumbs";

export interface LegalSection {
  heading: string;
  body: string[];
}

interface LegalPageProps {
  title: string;
  path: string;
  updated: string;
  intro: string;
  sections: LegalSection[];
}

export function LegalPage({ title, path, updated, intro, sections }: LegalPageProps) {
  return (
    <section className="bg-paper pb-24 pt-10">
      <div className="wrap">
        <Breadcrumbs items={[{ name: title, path }]} />
        <h1 className="mt-10 text-[clamp(2.25rem,5vw,3.5rem)]">{title}</h1>
        <p className="mt-3 text-muted">Last updated: {updated}</p>
        <div className="prose-article mt-8">
          <p>{intro}</p>
          {sections.map((s) => (
            <section key={s.heading}>
              <h2>{s.heading}</h2>
              {s.body.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </section>
          ))}
        </div>
      </div>
    </section>
  );
}
