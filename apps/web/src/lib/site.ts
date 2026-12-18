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
 * Cache lifetime for API data. In production, admin edits also trigger an immediate refresh
 * (see /revalidate). In `next dev` the secret is usually not configured, so the default is
 * short and edits made in the admin show up within a couple of seconds.
 */
export const REVALIDATE_SECONDS =
  Number(process.env.API_REVALIDATE_SECONDS) || (process.env.NODE_ENV === "production" ? 300 : 2);

/** Raised when the API cannot be reached or answers with a server error. */
export class ApiUnavailableError extends Error {}

/**
 * While building (or in local development) there may be no API running, so pages fall back to the
 * content shipped with the code. At runtime that fallback would be wrong: an outage would get
 * cached as if it were the real site. There the error is thrown instead, so Next.js keeps serving
 * the last good page and only shows an error page for pages it has never rendered.
 */
const allowFallback =
  process.env.NEXT_PHASE === "phase-production-build" || process.env.NODE_ENV !== "production";

/**
 * Reads from the API. Returns `null` only when the item does not exist (404), or when the API is
 * unreachable and fallbacks are allowed. Throws ApiUnavailableError otherwise.
 */
async function fetchApi<T>(path: string): Promise<T | null> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}/api${path}`, {
      next: { revalidate: REVALIDATE_SECONDS, tags: ["api"] },
      signal: AbortSignal.timeout(8000),
    });
  } catch (cause) {
    if (allowFallback) return null;
    throw new ApiUnavailableError(`API unreachable for ${path}`, { cause });
  }
  if (res.status === 404) return null;
  if (!res.ok) {
    if (allowFallback) return null;
    throw new ApiUnavailableError(`API answered ${res.status} for ${path}`);
  }
  return (await res.json()) as T;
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
