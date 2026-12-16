export interface Stat {
  value: string;
  label: string;
  note?: string;
}

export interface SiteSettings {
  name: string;
  url: string;
  jobTitle: string;
  tagline: string;
  email: string;
  phone: string;
  whatsapp: string;
  city: string;
  country: string;
  bookingUrl: string;
  linkedin: string;
  facebook: string;
  yearsExperience: string;
  heroStats: Stat[];
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface Deliverable {
  title: string;
  text: string;
}

export interface ServiceContent {
  slug: string;
  path: string;
  group: "seo" | "ai" | "growth";
  title: string;
  navTitle: string;
  headline: string;
  summary: string;
  intro: string[];
  deliverables: Deliverable[];
  fit: string[];
  faqs: FaqItem[];
  seoTitle: string;
  seoDescription: string;
}

export interface ResultItem {
  label: string;
  value: string;
  source?: string;
  dateRange?: string;
}

export interface CaseStudyDto {
  id?: number;
  slug: string;
  title: string;
  industry: string;
  summary: string;
  problem: string;
  approach: string;
  results: ResultItem[];
  screenshotUrl?: string | null;
  durationMonths?: number | null;
  published?: boolean;
  order?: number;
}

export interface PostDto {
  id?: number;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  coverUrl?: string | null;
  tags: string[];
  publishedAt?: string | null;
  updatedAt?: string;
  seoTitle?: string | null;
  seoDescription?: string | null;
}

export interface TestimonialDto {
  id?: number;
  name: string;
  role: string;
  company?: string | null;
  linkedinUrl?: string | null;
  photoUrl?: string | null;
  quote: string;
}

export interface FaqDto extends FaqItem {
  id?: number;
  page?: string;
  order?: number;
}
