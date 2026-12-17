import Link from "next/link";
import type { PostDto } from "@siam/shared";
import { Section } from "@/components/ui/Section";
import { formatDate } from "@/lib/site";

/** Renders nothing until at least one post is published. */
export function LatestPosts({ posts }: { posts: PostDto[] }) {
  if (posts.length === 0) return null;
  return (
    <Section id="writing" tone="alt" title="Latest writing" intro="Practical notes on SEO, AEO and GEO.">
      <ul className="border-b border-rule">
        {posts.slice(0, 3).map((p) => (
          <li key={p.slug} className="border-t border-rule py-6">
            <p className="text-sm text-muted">{formatDate(p.publishedAt)}</p>
            <h3 className="mt-1 text-xl">
              <Link href={`/blog/${p.slug}/`} className="hover:underline">
                {p.title}
              </Link>
            </h3>
            <p className="mt-2 max-w-xl text-muted">{p.excerpt}</p>
          </li>
        ))}
      </ul>
      <p className="mt-6">
        <Link href="/blog/" className="font-semibold underline decoration-2 underline-offset-[6px] hover:decoration-mark">
          All articles
        </Link>
      </p>
    </Section>
  );
}
