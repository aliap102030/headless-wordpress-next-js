import Link from "next/link";
import { notFound } from "next/navigation";
import { getPost, faDate, stripHtml } from "@/lib/wp-api";
import { getSeo, buildMetadata, buildJsonLd } from "@/lib/seo";

export async function generateMetadata({ params }) {
  const { id } = await params;
  const post = await getPost(id);
  if (!post) return { title: "نوشته پیدا نشد", robots: { index: false } };

  const seo = await getSeo("post", post.databaseId);

  return buildMetadata(seo, {
    path: `/blog/${post.databaseId}`,
    title: `${post.title} | مجله دانه لند`,
    description: stripHtml(post.excerpt).slice(0, 160),
    image: post.featuredImage?.node?.sourceUrl,
  });
}

export default async function BlogPostPage({ params }) {
  const { id } = await params;
  const post = await getPost(id);
  if (!post) notFound();

  const seo = await getSeo("post", post.databaseId);
  const jsonLd = buildJsonLd(seo, { path: `/blog/${post.databaseId}` });

  return (
    <article className="shell py-8 max-w-3xl">
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLd }}
        />
      )}
      <nav className="text-xs text-ink-soft mb-4">
        <Link href="/" className="hover:text-brand-dark">خانه</Link>
        <span className="mx-2">/</span>
        <Link href="/blog" className="hover:text-brand-dark">مجله</Link>
      </nav>

      <h1 className="text-2xl sm:text-3xl font-extrabold leading-10">{post.title}</h1>
      <div className="mt-2 flex items-center gap-3 text-xs text-ink-soft">
        <span>{faDate(post.date)}</span>
        {post.categories?.nodes?.length > 0 && (
          <span>· {post.categories.nodes.map((c) => c.name).join("، ")}</span>
        )}
      </div>

      {post.featuredImage?.node?.sourceUrl && (
        <img
          src={post.featuredImage.node.sourceUrl}
          alt={post.title}
          className="mt-5 w-full rounded-2xl border border-sand object-cover"
        />
      )}

      <div
        className="mt-6 text-[15px] leading-8 text-ink-soft [&_h2]:text-ink [&_h2]:font-extrabold [&_h2]:text-xl [&_h2]:mt-6 [&_h2]:mb-2 [&_h3]:font-bold [&_p]:mb-4 [&_ul]:list-disc [&_ul]:pr-5 [&_ul]:mb-4 [&_a]:text-brand-dark [&_a]:underline [&_img]:rounded-xl [&_img]:my-4"
        dangerouslySetInnerHTML={{ __html: post.content }}
      />

      <div className="mt-8">
        <Link href="/blog" className="text-sm text-brand-dark hover:underline">
          ← بازگشت به مجله
        </Link>
      </div>
    </article>
  );
}
