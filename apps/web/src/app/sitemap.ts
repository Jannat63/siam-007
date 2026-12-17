import type { MetadataRoute } from "next";
import { services } from "@siam/shared";
import { abs } from "@/lib/seo";
import { getCaseStudies, getPosts } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [caseStudies, posts] = await Promise.all([getCaseStudies(), getPosts()]);

  const staticPaths = [
    { path: "/", priority: 1 },
    { path: "/about/", priority: 0.8 },
    { path: "/services/", priority: 0.9 },
    ...services.map((s) => ({ path: s.path, priority: 0.9 })),
    { path: "/case-study/", priority: 0.8 },
    { path: "/blog/", priority: 0.7 },
    { path: "/contact/", priority: 0.7 },
    { path: "/free-seo-audit/", priority: 0.7 },
    { path: "/privacy-policy/", priority: 0.2 },
    { path: "/cookie-policy/", priority: 0.2 },
    { path: "/terms/", priority: 0.2 },
  ];

  return [
    // No lastModified for pages whose content only changes with a deploy: a made-up date teaches Google to ignore the field
    ...staticPaths.map((p) => ({ url: abs(p.path), priority: p.priority })),
    ...caseStudies.map((c) => ({ url: abs(`/case-study/${c.slug}/`), priority: 0.7 })),
    ...posts.map((p) => ({
      url: abs(`/blog/${p.slug}/`),
      ...(p.updatedAt ? { lastModified: new Date(p.updatedAt) } : {}),
      priority: 0.6,
    })),
  ];
}
