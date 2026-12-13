import Link from "next/link";
import { getPosts, faDate, stripHtml } from "@/lib/wp-api";

export const metadata = {
  title: "مجله دانه لند",
  description: "مقاله‌ها و راهنمای خرید آجیل، خشکبار و دانه در مجله دانه لند.",
  alternates: { canonical: "/blog" },
};

export default async function BlogPage() {
  const posts = await getPosts();

  return (
    <div className="shell py-8">
      <h1 className="text-2xl sm:text-3xl font-extrabold">مجله دانه لند</h1>
      <p className="text-sm text-ink-soft mt-1 mb-6">
        نکته‌ها و راهنمای انتخاب آجیل و خشکبار
      </p>

      {posts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-sand bg-white p-12 text-center text-ink-soft">
          هنوز نوشته‌ای در وردپرس منتشر نشده است.
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {posts.map((post) => (
            <Link
              key={post.id}
              href={`/blog/${post.databaseId}`}
              className="group rounded-2xl bg-white border border-sand overflow-hidden hover:shadow-md transition"
            >
              <div className="aspect-[16/9] bg-sand/50 overflow-hidden">
                {post.featuredImage?.node?.sourceUrl ? (
                  <img
                    src={post.featuredImage.node.sourceUrl}
                    alt={post.title}
                    className="h-full w-full object-cover group-hover:scale-105 transition duration-500"
                  />
                ) : (
                  <div className="grid h-full place-items-center text-xs text-ink-soft">
                    مجله دانه لند
                  </div>
                )}
              </div>
              <div className="p-4">
                <p className="text-[11px] text-ink-soft">{faDate(post.date)}</p>
                <h2 className="mt-1 font-bold leading-7 line-clamp-2 group-hover:text-brand-dark">
                  {post.title}
                </h2>
                <p className="mt-2 text-sm text-ink-soft leading-6 line-clamp-3">
                  {stripHtml(post.excerpt)}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
