import { z } from "zod";
import type { SiteSettings } from "./types";

/** Text that must stay on one line (names, titles, email subjects). */
const singleLine = (min: number, max: number, minMessage?: string) =>
  z
    .string()
    .trim()
    .min(min, minMessage)
    .max(max)
    .regex(/^[^\r\n]*$/, "Use a single line");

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
  name: singleLine(2, 100, "Enter your name"),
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
  email: z.string().trim().toLowerCase().email().max(200),
  password: z.string().min(1).max(200),
});

// bcrypt only uses the first 72 bytes, so longer passwords would be silently truncated
export const passwordChangeInput = z
  .object({
    currentPassword: z.string().min(1).max(200),
    newPassword: z.string().min(12, "Use at least 12 characters").max(72, "Use 72 characters or fewer"),
  })
  .refine((v) => v.currentPassword !== v.newPassword, {
    message: "The new password must be different",
    path: ["newPassword"],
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

const httpsUrl = z
  .string()
  .trim()
  .max(300)
  .refine((v) => {
    try {
      return new URL(v).protocol === "https:";
    } catch {
      return false;
    }
  }, "Enter a full address starting with https://");

/** What each site setting may contain. Anything else is rejected before it can reach the website. */
export const siteSettingSchemas = {
  name: singleLine(2, 80),
  url: httpsUrl,
  jobTitle: singleLine(2, 120),
  tagline: singleLine(10, 300),
  email: z.string().trim().toLowerCase().email().max(200),
  phone: singleLine(5, 40),
  whatsapp: z.string().trim().regex(/^\d{8,15}$/, "Digits only, with country code and no + sign"),
  city: singleLine(2, 80),
  country: singleLine(2, 80),
  bookingUrl: httpsUrl,
  linkedin: z.union([z.literal(""), httpsUrl]),
  facebook: z.union([z.literal(""), httpsUrl]),
  yearsExperience: singleLine(1, 10),
  heroStats: z
    .array(
      z.object({
        value: singleLine(1, 20),
        label: singleLine(2, 80),
        note: z.string().trim().max(160).optional(),
      }),
    )
    .max(6),
} satisfies Record<keyof SiteSettings, z.ZodType>;
