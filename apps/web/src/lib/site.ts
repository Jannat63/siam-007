import {
  caseStudies as fallbackCaseStudies,
  homeFaqs,
  siteDefaults,
  type CaseStudyDto,
  type FaqDto,
  type PostDto,
  type SiteSettings,
  type TestimonialDto,
} from "@siam/shared";

const API_URL = process.env.API_URL ?? "http://localhost:4000";

/**
 * Reads from the API. Returns `null` when the API cannot be reached or errors,
 * so each caller can decide on a fallback (the site still builds and renders without a database).
 */
async function fetchApi<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${API_URL}/api${path}`, { next: { revalidate: 300 } });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function getSettings(): Promise<SiteSettings> {
  const overrides = await fetchApi<Partial<SiteSettings>>("/settings/public/");
  return { ...siteDefaults, ...(overrides ?? {}) };
}

export async function getCaseStudies(): Promise<CaseStudyDto[]> {
  const rows = await fetchApi<CaseStudyDto[]>("/case-studies/");
  return rows ?? fallbackCaseStudies;
}

export async function getCaseStudy(slug: string): Promise<CaseStudyDto | undefined> {
  const all = await getCaseStudies();
  return all.find((c) => c.slug === slug);
}

export async function getFaqs(page = "home"): Promise<FaqDto[]> {
  const rows = await fetchApi<FaqDto[]>(`/faqs/?page=${encodeURIComponent(page)}`);
  if (rows) return rows;
  return page === "home" ? homeFaqs : [];
}

export async function getTestimonials(): Promise<TestimonialDto[]> {
  return (await fetchApi<TestimonialDto[]>("/testimonials/")) ?? [];
}

export async function getPosts(): Promise<PostDto[]> {
  return (await fetchApi<PostDto[]>("/posts/")) ?? [];
}

export async function getPost(slug: string): Promise<PostDto | null> {
  return fetchApi<PostDto>(`/posts/${encodeURIComponent(slug)}/`);
}

export function whatsappUrl(settings: SiteSettings, text = "Hi Siam, I found you through your website."): string {
  return `https://wa.me/${settings.whatsapp}?text=${encodeURIComponent(text)}`;
}

export function formatDate(iso?: string | null): string {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}
