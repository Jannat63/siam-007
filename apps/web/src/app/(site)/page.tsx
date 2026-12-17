import type { Metadata } from "next";
import { CaseStudyCards } from "@/components/home/CaseStudyCards";
import { FinalCta } from "@/components/home/FinalCta";
import { Hero } from "@/components/home/Hero";
import { LatestPosts } from "@/components/home/LatestPosts";
import { Process } from "@/components/home/Process";
import { ProofStrip } from "@/components/home/ProofStrip";
import { ServiceRows } from "@/components/home/ServiceRows";
import { ShiftStages } from "@/components/home/ShiftStages";
import { Testimonials } from "@/components/home/Testimonials";
import { Tools } from "@/components/home/Tools";
import { FaqList } from "@/components/seo/FaqList";
import { Section } from "@/components/ui/Section";
import { abs } from "@/lib/seo";
import { getCaseStudies, getFaqs, getPosts, getSettings, getTestimonials } from "@/lib/site";

const title = "SEO Expert in Bangladesh | Siam Samin | AEO & GEO Consultant";
const description =
  "Siam Samin helps businesses improve Google rankings and AI visibility, attracting qualified traffic, leads and sales.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: abs("/") },
  openGraph: { title, description, url: abs("/"), type: "website", siteName: "Siam Samin", locale: "en_US" },
  twitter: { card: "summary_large_image", title, description },
};

export default async function HomePage() {
  const [settings, caseStudies, faqs, testimonials, posts] = await Promise.all([
    getSettings(),
    getCaseStudies(),
    getFaqs("home"),
    getTestimonials(),
    getPosts(),
  ]);

  return (
    <>
      <Hero settings={settings} />
      <ProofStrip stats={settings.heroStats} />
      <ShiftStages />
      <ServiceRows />
      <CaseStudyCards items={caseStudies} />
      <Process />
      <Testimonials items={testimonials} />
      <Tools />
      <LatestPosts posts={posts} />
      <Section id="faq" title="Questions people ask before we start">
        <FaqList items={faqs} />
      </Section>
      <FinalCta settings={settings} />
    </>
  );
}
