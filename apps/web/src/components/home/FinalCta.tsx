import type { SiteSettings } from "@siam/shared";
import { Button } from "@/components/ui/Button";

export function FinalCta({ settings, heading = "Find out where your business is losing searches" }: { settings: SiteSettings; heading?: string }) {
  return (
    <section aria-labelledby="cta-title" className="bg-paper-2 py-20 md:py-28">
      <div className="wrap">
        <div className="max-w-3xl">
          <h2 id="cta-title">{heading}</h2>
          <p className="mt-5 max-w-xl text-lg text-muted">
            Book a free discovery call, or send me your website for a free SEO audit. I’ll tell you honestly what is
            holding you back and whether I can help.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button href={settings.bookingUrl} external>
              Book a free call
            </Button>
            <Button href="/free-seo-audit/" variant="outline">
              Get a free SEO audit
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
