import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import { FinalCta } from "@/components/home/FinalCta";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { articleSchema, pageMeta } from "@/lib/seo";
import { formatDate, getPost, getPosts, getSettings } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const posts = await getPosts();
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return {};
  return pageMeta({
    title: post.seoTitle || post.title,
    description: post.seoDescription || post.excerpt,
    path: `/blog/${post.slug}/`,
    article: {
      publishedTime: post.publishedAt ?? undefined,
      modifiedTime: post.updatedAt ?? undefined,
      tags: post.tags,
    },
  });
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const [post, settings] = await Promise.all([getPost(slug), getSettings()]);
  if (!post) notFound();

  const path = `/blog/${post.slug}/`;

  return (
    <>
      <JsonLd data={articleSchema(post, path)} />
      <article className="bg-paper pb-20 pt-10">
        <div className="wrap">
          <Breadcrumbs items={[{ name: "Blog", path: "/blog/" }, { name: post.title, path }]} />
          <header className="mt-10 max-w-3xl">
            <h1 className="text-[clamp(2.1rem,5vw,3.6rem)]">{post.title}</h1>
            <p className="mt-5 text-muted">
              By {settings.name}
              {post.publishedAt ? `, ${formatDate(post.publishedAt)}` : ""}
              {post.updatedAt && post.publishedAt && post.updatedAt.slice(0, 10) !== post.publishedAt.slice(0, 10)
                ? `. Updated ${formatDate(post.updatedAt)}`
                : ""}
            </p>
          </header>
          <div className="prose-article mt-10">
            <ReactMarkdown>{post.body}</ReactMarkdown>
          </div>
        </div>
      </article>
      <FinalCta settings={settings} />
    </>
  );
}
