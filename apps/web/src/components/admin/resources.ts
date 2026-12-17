export type FieldType = "text" | "textarea" | "number" | "checkbox" | "tags" | "json" | "image";

export interface Field {
  name: string;
  label: string;
  type: FieldType;
  /** Empty value is sent as null instead of "" or 0 */
  nullable?: boolean;
  help?: string;
  rows?: number;
  placeholder?: string;
}

export interface ResourceConfig {
  path: string;
  title: string;
  singular: string;
  columns: { key: string; label: string }[];
  fields: Field[];
  /** Field whose value seeds the slug when the slug is left empty */
  slugFrom?: string;
}

export const resources: Record<string, ResourceConfig> = {
  "case-studies": {
    path: "/case-studies",
    title: "Case studies",
    singular: "case study",
    slugFrom: "title",
    columns: [
      { key: "title", label: "Title" },
      { key: "industry", label: "Industry" },
      { key: "published", label: "Status" },
    ],
    fields: [
      { name: "title", label: "Title", type: "text" },
      { name: "slug", label: "URL slug", type: "text", help: "Lowercase letters, numbers and hyphens. Leave empty to create it from the title." },
      { name: "industry", label: "Industry", type: "text", placeholder: "Aesthetic clinic" },
      { name: "summary", label: "Summary", type: "textarea", rows: 3 },
      { name: "problem", label: "The problem", type: "textarea", rows: 4 },
      { name: "approach", label: "What you did", type: "textarea", rows: 5 },
      {
        name: "results",
        label: "Results (JSON list)",
        type: "json",
        rows: 9,
        help: 'Each result needs a label and value. Add source and dateRange so the claim can be checked, for example [{"label":"Organic traffic","value":"+230%","source":"Search Console","dateRange":"Jan to Dec 2025"}]. The first result is shown large.',
      },
      { name: "screenshotUrl", label: "Screenshot", type: "image", nullable: true, help: "A Search Console or analytics screenshot that backs up the numbers." },
      { name: "durationMonths", label: "Project length (months)", type: "number", nullable: true },
      { name: "order", label: "Sort order", type: "number", help: "Lower numbers appear first." },
      { name: "published", label: "Published", type: "checkbox" },
    ],
  },
  posts: {
    path: "/posts",
    title: "Articles",
    singular: "article",
    slugFrom: "title",
    columns: [
      { key: "title", label: "Title" },
      { key: "published", label: "Status" },
      { key: "publishedAt", label: "Published" },
    ],
    fields: [
      { name: "title", label: "Title", type: "text" },
      { name: "slug", label: "URL slug", type: "text", help: "Keep the slug of any article moved from the old site so its address stays the same." },
      { name: "excerpt", label: "Excerpt", type: "textarea", rows: 3, help: "One or two sentences shown in lists and search results." },
      { name: "body", label: "Article (Markdown)", type: "textarea", rows: 20, help: "Use ## for headings, - for bullet lists and [text](https://link) for links." },
      { name: "coverUrl", label: "Cover image", type: "image", nullable: true },
      { name: "tags", label: "Tags", type: "tags", help: "Separate with commas." },
      { name: "seoTitle", label: "SEO title", type: "text", nullable: true, help: "Optional. Aim for under 60 characters. Leave empty to use the article title." },
      { name: "seoDescription", label: "SEO description", type: "textarea", rows: 2, nullable: true, help: "Optional. Aim for under 155 characters. Leave empty to use the excerpt." },
      { name: "published", label: "Published", type: "checkbox" },
    ],
  },
  testimonials: {
    path: "/testimonials",
    title: "Testimonials",
    singular: "testimonial",
    columns: [
      { key: "name", label: "Name" },
      { key: "company", label: "Company" },
      { key: "published", label: "Status" },
    ],
    fields: [
      { name: "name", label: "Name", type: "text" },
      { name: "role", label: "Role", type: "text", placeholder: "Founder" },
      { name: "company", label: "Company", type: "text", nullable: true },
      { name: "linkedinUrl", label: "LinkedIn URL", type: "text", nullable: true, help: "Strongly recommended, so visitors can verify the person is real." },
      { name: "photoUrl", label: "Photo", type: "image", nullable: true },
      { name: "quote", label: "Quote", type: "textarea", rows: 5, help: "Only publish words the client has approved." },
      { name: "published", label: "Published", type: "checkbox", help: "The testimonials section stays hidden until at least one is published." },
    ],
  },
  faqs: {
    path: "/faqs",
    title: "FAQs",
    singular: "FAQ",
    columns: [
      { key: "question", label: "Question" },
      { key: "page", label: "Page" },
      { key: "order", label: "Order" },
    ],
    fields: [
      { name: "question", label: "Question", type: "text" },
      { name: "answer", label: "Answer", type: "textarea", rows: 5, help: "Start with the direct answer in the first sentence." },
      { name: "page", label: "Page", type: "text", help: "Use home for the homepage." },
      { name: "order", label: "Sort order", type: "number" },
    ],
  },
};
