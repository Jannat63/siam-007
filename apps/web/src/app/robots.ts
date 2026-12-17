import type { MetadataRoute } from "next";
import { abs } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    // AI crawlers are intentionally not blocked: being cited by them is part of the service.
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin/", "/api/"] }],
    sitemap: abs("/sitemap.xml"),
  };
}
