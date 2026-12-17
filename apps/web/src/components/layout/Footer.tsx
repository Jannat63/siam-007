import Link from "next/link";
import { services, type SiteSettings } from "@siam/shared";
import { CookieSettingsButton } from "@/components/seo/CookieConsent";
import { whatsappUrl } from "@/lib/site";

const linkCls = "underline-offset-4 hover:underline";

export function Footer({ settings }: { settings: SiteSettings }) {
  const year = new Date().getFullYear();
  return (
    <footer className="bg-ink text-paper on-dark">
      <div className="wrap py-16 md:py-20">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="text-2xl font-bold tracking-tight">{settings.name}</p>
            <p className="mt-4 max-w-md text-paper/75">
              {settings.name} is an SEO and AI-search consultant based in {settings.country}. He helps
              businesses get found on Google and named in answers from ChatGPT, Gemini and other AI tools.
            </p>
            <ul className="mt-6 flex gap-5 text-sm">
              {settings.linkedin ? (
                <li>
                  <a href={settings.linkedin} target="_blank" rel="noopener noreferrer me" className={linkCls}>
                    LinkedIn
                  </a>
                </li>
              ) : null}
              {settings.facebook ? (
                <li>
                  <a href={settings.facebook} target="_blank" rel="noopener noreferrer me" className={linkCls}>
                    Facebook
                  </a>
                </li>
              ) : null}
              <li>
                <a href={whatsappUrl(settings)} target="_blank" rel="noopener noreferrer" className={linkCls}>
                  WhatsApp
                </a>
              </li>
            </ul>
          </div>

          <nav aria-label="Services" className="md:col-span-3">
            <h2 className="text-base font-semibold tracking-normal">Services</h2>
            <ul className="mt-4 space-y-2.5 text-paper/75">
              {services.map((s) => (
                <li key={s.slug}>
                  <Link href={s.path} className={linkCls}>
                    {s.navTitle}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="md:col-span-4">
            <h2 className="text-base font-semibold tracking-normal">Get in touch</h2>
            <address className="mt-4 space-y-2.5 not-italic text-paper/75">
              <p>
                <a href={`mailto:${settings.email}`} className={linkCls}>
                  {settings.email}
                </a>
              </p>
              <p>
                <a href={`tel:${settings.phone.replace(/\s/g, "")}`} className={linkCls}>
                  {settings.phone}
                </a>
              </p>
              <p>
                {settings.city}, {settings.country}
              </p>
            </address>
            <ul className="mt-6 space-y-2.5 text-paper/75">
              <li>
                <Link href="/about/" className={linkCls}>
                  About
                </Link>
              </li>
              <li>
                <Link href="/case-study/" className={linkCls}>
                  Case studies
                </Link>
              </li>
              <li>
                <Link href="/blog/" className={linkCls}>
                  Blog
                </Link>
              </li>
              <li>
                <Link href="/free-seo-audit/" className={linkCls}>
                  Free SEO audit
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-paper/15 pt-6 text-sm text-paper/60 md:flex-row md:justify-between">
          <p>
            © {year} {settings.name}. All rights reserved.
          </p>
          <ul className="flex gap-5">
            <li>
              <Link href="/privacy-policy/" className={linkCls}>
                Privacy policy
              </Link>
            </li>
            <li>
              <Link href="/cookie-policy/" className={linkCls}>
                Cookie policy
              </Link>
            </li>
            <li>
              <Link href="/terms/" className={linkCls}>
                Terms
              </Link>
            </li>
            <li>
              <CookieSettingsButton className={linkCls} />
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
