import { ContactForm } from "@/components/forms/ContactForm";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { pageMeta } from "@/lib/seo";
import { getSettings, whatsappUrl } from "@/lib/site";

export const metadata = pageMeta({
  title: "Free SEO Audit",
  description:
    "Send your website for a free SEO audit. Siam reviews your visibility on Google and in AI search and tells you what is holding you back.",
  path: "/free-seo-audit/",
});

const checks = [
  "How visible your site is on Google for the searches that matter",
  "Technical problems that stop pages being crawled or indexed",
  "Whether your content answers what customers actually ask",
  "How AI tools such as ChatGPT and Gemini describe your business today",
];

export default async function FreeAuditPage() {
  const s = await getSettings();
  return (
    <section className="bg-paper pb-24 pt-10">
      <div className="wrap">
        <Breadcrumbs items={[{ name: "Free SEO audit", path: "/free-seo-audit/" }]} />
        <div className="mt-10 grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h1 className="text-[clamp(2.4rem,5.5vw,4rem)]">Get a free SEO audit</h1>
            <p className="mt-6 text-lg text-muted">
              Send me your website and I’ll tell you honestly what is holding it back and whether I can help.
            </p>
            <h2 className="mt-10 text-xl">What I look at</h2>
            <ul className="mt-4 space-y-3">
              {checks.map((c) => (
                <li key={c} className="flex gap-4">
                  <span aria-hidden="true" className="mt-[0.7em] size-2 shrink-0 bg-ink" />
                  {c}
                </li>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-7">
            <ContactForm source="audit" services={[]} whatsappHref={whatsappUrl(s)} email={s.email} />
          </div>
        </div>
      </div>
    </section>
  );
}
