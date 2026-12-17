import type { Metadata } from "next";
import type { CaseStudyDto, FaqItem, PostDto, ServiceContent, SiteSettings } from "@siam/shared";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://siamsamin.com").replace(/\/$/, "");
export const BRAND = "Siam Samin";

export const abs = (path: string) => `${SITE_URL}${path}`;

interface MetaInput {
  title: string;
  description: string;
  path: string;
  article?: { publishedTime?: string; modifiedTime?: string; tags?: string[] };
  noindex?: boolean;
}

/** `title` excludes the brand: the root layout title template appends " | Siam Samin". */
export function pageMeta({ title, description, path, article, noindex }: MetaInput): Metadata {
  const fullTitle = `${title} | ${BRAND}`;
  const base = { title: fullTitle, description, url: abs(path), siteName: BRAND, locale: "en_US" };
  return {
    title,
    description,
    alternates: { canonical: abs(path) },
    robots: noindex ? { index: false, follow: false } : undefined,
    openGraph: article
      ? { ...base, type: "article", publishedTime: article.publishedTime, modifiedTime: article.modifiedTime, tags: article.tags }
      : { ...base, type: "website" },
    twitter: { card: "summary_large_image", title: fullTitle, description },
  };
}

const personId = `${SITE_URL}/#person`;
const businessId = `${SITE_URL}/#business`;
const websiteId = `${SITE_URL}/#website`;

export function sameAs(s: SiteSettings): string[] {
  return [s.linkedin, s.facebook].filter(Boolean);
}

export function siteGraph(s: SiteSettings) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": personId,
        name: s.name,
        jobTitle: s.jobTitle,
        url: SITE_URL,
        email: s.email,
        telephone: s.phone,
        address: { "@type": "PostalAddress", addressLocality: s.city, addressCountry: "BD" },
        sameAs: sameAs(s),
        knowsAbout: [
          "Search engine optimization",
          "Answer engine optimization",
          "Generative engine optimization",
          "Technical SEO",
          "Local SEO",
        ],
      },
      {
        "@type": "ProfessionalService",
        "@id": businessId,
        name: `${s.name} SEO Consulting`,
        url: SITE_URL,
        description:
          "SEO, AEO and GEO consulting that helps businesses get found on Google and cited in AI search.",
        email: s.email,
        telephone: s.phone,
        founder: { "@id": personId },
        areaServed: "Worldwide",
        address: { "@type": "PostalAddress", addressLocality: s.city, addressCountry: "BD" },
        sameAs: sameAs(s),
      },
      {
        "@type": "WebSite",
        "@id": websiteId,
        url: SITE_URL,
        name: BRAND,
        publisher: { "@id": personId },
        inLanguage: "en",
      },
    ],
  };
}

export function profilePageSchema(url: string) {
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url,
    mainEntity: { "@id": personId },
  };
}

export function breadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: abs(it.path),
    })),
  };
}

export function faqSchema(items: FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };
}

export function serviceSchema(svc: ServiceContent) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: svc.title,
    description: svc.summary,
    url: abs(svc.path),
    provider: { "@id": businessId },
    areaServed: "Worldwide",
    serviceType: svc.title,
  };
}

export function articleSchema(post: PostDto, path: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt,
    mainEntityOfPage: abs(path),
    datePublished: post.publishedAt ?? undefined,
    dateModified: post.updatedAt ?? post.publishedAt ?? undefined,
    image: post.coverUrl ? abs(post.coverUrl) : undefined,
    author: { "@id": personId },
    publisher: { "@id": personId },
  };
}

export function caseStudySchema(cs: CaseStudyDto, path: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: cs.title,
    description: cs.summary,
    mainEntityOfPage: abs(path),
    articleSection: "Case study",
    author: { "@id": personId },
    publisher: { "@id": personId },
  };
}
