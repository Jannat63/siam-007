import type { Metadata } from "next";
import Link from "next/link";
import { FinalCta } from "@/components/home/FinalCta";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { pageMeta } from "@/lib/seo";
import { formatDate, getPosts, getSettings } from "@/lib/site";

const base = pageMeta({
  title: "SEO, AEO and GEO Blog",
  description: "Practical articles on SEO, answer engine optimization and generative engine optimization from Siam Samin.",
  path: "/blog/",
});

// An empty blog index is thin content, so keep it out of search until there is something to read
export async function generateMetadata(): Promise<Metadata> {
  const posts = await getPosts();
  return posts.length === 0 ? { ...base, robots: { index: false, follow: true } } : base;
}

export default async function BlogIndex() {
  const [posts, settings] = await Promise.all([getPosts(), getSettings()]);
  return (
    <>
      <section className="bg-paper pb-20 pt-10">
        <div className="wrap">
          <Breadcrumbs items={[{ name: "Blog", path: "/blog/" }]} />
          <h1 className="mt-10 max-w-4xl">Blog</h1>
          <p className="mt-6 max-w-2xl text-lg text-muted">Practical notes on SEO, AEO and GEO.</p>

          {posts.length === 0 ? (
            <p className="mt-14 max-w-xl rounded-lg border border-rule bg-white p-6">
              The first articles are on their way. In the meantime, <Link href="/services/" className="font-semibold underline underline-offset-4">see the services</Link> or{" "}
              <Link href="/contact/" className="font-semibold underline underline-offset-4">ask a question</Link>.
            </p>
          ) : (
            <ul className="mt-14 max-w-3xl border-b border-rule">
              {posts.map((p) => (
                <li key={p.slug} className="border-t border-rule py-8">
                  <p className="text-sm text-muted">
                    {formatDate(p.publishedAt)}
                    {p.tags.length ? `, ${p.tags.join(", ")}` : ""}
                  </p>
                  <h2 className="mt-1 text-2xl md:text-3xl">
                    <Link href={`/blog/${p.slug}/`} className="hover:underline">
                      {p.title}
                    </Link>
                  </h2>
                  <p className="mt-3 text-muted">{p.excerpt}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
      <FinalCta settings={settings} />
    </>
  );
}
