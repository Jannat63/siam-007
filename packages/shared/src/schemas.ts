import { z } from "zod";

const slug = z
  .string()
  .trim()
  .min(2)
  .max(120)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens only");

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => (v ? v : undefined));

export const leadSources = ["contact", "audit", "whatsapp"] as const;

export const leadInput = z.object({
  name: z.string().trim().min(2, "Enter your name").max(100),
  email: z.string().trim().email("Enter a valid email address").max(200),
  phone: optionalText(40),
  website: optionalText(300),
  service: optionalText(100),
  message: z.string().trim().min(10, "Tell me a little more (10 characters minimum)").max(4000),
  source: z.enum(leadSources).default("contact"),
  // Honeypot. Real visitors never fill this in.
  hp: z.string().optional(),
});
export type LeadInput = z.infer<typeof leadInput>;

export const leadStatuses = ["NEW", "CONTACTED", "WON", "LOST"] as const;
export const leadStatusInput = z.object({ status: z.enum(leadStatuses) });

export const adminLoginInput = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1).max(200),
});

export const resultItemInput = z.object({
  label: z.string().trim().min(1).max(120),
  value: z.string().trim().min(1).max(60),
  source: z.string().trim().max(200).optional(),
  dateRange: z.string().trim().max(120).optional(),
});

export const caseStudyInput = z.object({
  slug,
  title: z.string().trim().min(3).max(200),
  industry: z.string().trim().min(2).max(120),
  summary: z.string().trim().min(10).max(1000),
  problem: z.string().trim().max(4000).default(""),
  approach: z.string().trim().max(4000).default(""),
  results: z.array(resultItemInput).max(12).default([]),
  screenshotUrl: z.string().trim().max(500).nullish(),
  durationMonths: z.number().int().min(1).max(120).nullish(),
  published: z.boolean().default(false),
  order: z.number().int().default(0),
});
export type CaseStudyInput = z.infer<typeof caseStudyInput>;

export const postInput = z.object({
  slug,
  title: z.string().trim().min(3).max(200),
  excerpt: z.string().trim().min(10).max(400),
  body: z.string().trim().min(1),
  coverUrl: z.string().trim().max(500).nullish(),
  tags: z.array(z.string().trim().min(1).max(40)).max(12).default([]),
  seoTitle: z.string().trim().max(70).nullish(),
  seoDescription: z.string().trim().max(170).nullish(),
  published: z.boolean().default(false),
  publishedAt: z.coerce.date().nullish(),
});
export type PostInput = z.infer<typeof postInput>;

export const testimonialInput = z.object({
  name: z.string().trim().min(2).max(100),
  role: z.string().trim().min(2).max(120),
  company: z.string().trim().max(120).nullish(),
  linkedinUrl: z.string().trim().url().max(300).nullish(),
  photoUrl: z.string().trim().max(500).nullish(),
  quote: z.string().trim().min(20).max(1500),
  published: z.boolean().default(false),
});
export type TestimonialInput = z.infer<typeof testimonialInput>;

export const faqInput = z.object({
  question: z.string().trim().min(5).max(300),
  answer: z.string().trim().min(10).max(3000),
  page: z.string().trim().min(1).max(80).default("home"),
  order: z.number().int().default(0),
});
export type FaqInput = z.infer<typeof faqInput>;

export const settingValueInput = z.object({ value: z.unknown() });
