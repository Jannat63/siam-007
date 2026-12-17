import type { SiteSettings } from "@siam/shared";
import { Button } from "@/components/ui/Button";
import { SearchAnswerDemo } from "./SearchAnswerDemo";

export function Hero({ settings }: { settings: SiteSettings }) {
  return (
    <section className="bg-paper">
      <div className="wrap grid items-center gap-14 py-14 md:py-20 lg:grid-cols-12 lg:gap-12 lg:py-24">
        <div className="lg:col-span-7">
          <h1>When customers ask Google or ChatGPT, your business should be the answer.</h1>
          <p className="mt-7 max-w-xl text-lg text-muted">
            I’m {settings.name}, an SEO, AEO and GEO consultant in {settings.country}. I help businesses get found
            on Google, named in AI answers and chosen by customers.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Button href={settings.bookingUrl} external>
              Book a free call
            </Button>
            <Button href="/free-seo-audit/" variant="outline">
              Get a free SEO audit
            </Button>
          </div>
        </div>
        <div className="lg:col-span-5">
          <SearchAnswerDemo />
        </div>
      </div>
    </section>
  );
}
