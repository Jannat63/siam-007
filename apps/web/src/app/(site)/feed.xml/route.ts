import { SITE_URL, abs } from "@/lib/seo";
import { getPosts, getSettings } from "@/lib/site";

export const revalidate = 300;

const escape = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

export async function GET() {
  const [posts, settings] = await Promise.all([getPosts(), getSettings()]);
  const items = posts
    .map((p) => {
      const url = abs(`/blog/${p.slug}/`);
      const date = p.publishedAt ? `<pubDate>${new Date(p.publishedAt).toUTCString()}</pubDate>` : "";
      return `<item><title>${escape(p.title)}</title><link>${url}</link><guid isPermaLink="true">${url}</guid>${date}<description>${escape(p.excerpt)}</description></item>`;
    })
    .join("");

  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${escape(settings.name)}: SEO, AEO and GEO articles</title><link>${SITE_URL}/blog/</link><description>${escape(settings.tagline)}</description><language>en</language><atom:link href="${abs("/feed.xml")}" rel="self" type="application/rss+xml"/>${items}</channel></rss>`;

  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8", "Cache-Control": "public, max-age=300" },
  });
}
