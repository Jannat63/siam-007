import { services } from "@siam/shared";
import { ContactForm } from "@/components/forms/ContactForm";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { pageMeta } from "@/lib/seo";
import { getSettings, whatsappUrl } from "@/lib/site";

export const metadata = pageMeta({
  title: "Contact Siam Samin",
  description:
    "Book a free discovery call or send a message about SEO, AEO, GEO or local search. Siam replies within one working day.",
  path: "/contact/",
});

export default async function ContactPage() {
  const s = await getSettings();
  const link = "font-semibold underline decoration-2 underline-offset-[6px] hover:decoration-mark";
  return (
    <section className="bg-paper pb-24 pt-10">
      <div className="wrap">
        <Breadcrumbs items={[{ name: "Contact", path: "/contact/" }]} />
        <div className="mt-10 grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h1 className="text-[clamp(2.4rem,5.5vw,4rem)]">Let’s talk about your search growth</h1>
            <p className="mt-6 text-lg text-muted">
              Tell me about your business and what you want search to do for it. I reply to every message within one
              working day.
            </p>

            <dl className="mt-10 space-y-6">
              <div>
                <dt className="font-semibold">Prefer to talk first?</dt>
                <dd className="mt-1">
                  <a href={s.bookingUrl} target="_blank" rel="noopener noreferrer" className={link}>
                    Book a free discovery call
                  </a>
                </dd>
              </div>
              <div>
                <dt className="font-semibold">WhatsApp</dt>
                <dd className="mt-1">
                  <a href={whatsappUrl(s)} target="_blank" rel="noopener noreferrer" className={link}>
                    {s.phone}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="font-semibold">Email</dt>
                <dd className="mt-1">
                  <a href={`mailto:${s.email}`} className={link}>
                    {s.email}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="font-semibold">Based in</dt>
                <dd className="mt-1 text-muted">
                  {s.city}, {s.country}. Working with clients remotely.
                </dd>
              </div>
            </dl>
          </div>

          <div className="lg:col-span-7">
            <ContactForm
              source="contact"
              services={services.map((x) => ({ slug: x.slug, label: x.title }))}
              whatsappHref={whatsappUrl(s)}
              email={s.email}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
