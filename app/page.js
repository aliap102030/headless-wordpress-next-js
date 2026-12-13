import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import { getProducts, getProductCategories, getPosts, faDate, stripHtml } from "@/lib/wp-api";

export const metadata = {
  alternates: { canonical: "/" },
};

function FeatureIcon({ name }) {
  const common = { className: "h-6 w-6", fill: "none", stroke: "currentColor", strokeWidth: 1.7 };
  if (name === "truck")
    return (
      <svg viewBox="0 0 24 24" {...common}>
        <path d="M3 7h10v9H3zM13 10h4l3 3v3h-7" />
        <circle cx="7" cy="18" r="1.6" />
        <circle cx="17" cy="18" r="1.6" />
      </svg>
    );
  if (name === "lock")
    return (
      <svg viewBox="0 0 24 24" {...common}>
        <rect x="5" y="10" width="14" height="10" rx="2" />
        <path d="M8 10V7a4 4 0 0 1 8 0v3" />
      </svg>
    );
  if (name === "phone")
    return (
      <svg viewBox="0 0 24 24" {...common}>
        <path d="M5 4h4l2 5-2 2a12 12 0 0 0 4 4l2-2 5 2v4c0 1-1 2-2 2A16 16 0 0 1 3 6c0-1 1-2 2-2Z" />
      </svg>
    );
  return (
    <svg viewBox="0 0 24 24" {...common}>
      <path d="M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6l7-3Z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

export default async function HomePage() {
  const [products, categories, posts] = await Promise.all([
    getProducts(),
    getProductCategories(),
    getPosts(),
  ]);

  const featured = products.slice(0, 8);

  return (
    <>
      {/* هیرو */}
      <section className="bg-sand/50">
        <div className="shell grid lg:grid-cols-2 items-center gap-8 pt-2 pb-10 lg:py-16">
          <div>
       
            <h1 className="mt-5 text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-[1.35] text-ink">
              طعم اصیل آجیل و خشکبار
              <span className="text-brand"> دانه لند</span>
            </h1>
            <p className="mt-4 text-ink-soft leading-8 max-w-lg">
              دانه‌های دست‌چین، خشکبار تازه و بسته‌بندی بهداشتی. سفارش آنلاین با ارسال
              سریع به همه شهرهای ایران.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/products"
                className="rounded-xl bg-brand px-6 py-3 font-semibold text-cream hover:bg-brand-dark transition"
              >
                خرید از فروشگاه
              </Link>
              <Link
                href="/about"
                className="rounded-xl border border-brand/30 bg-white px-6 py-3 font-semibold text-brand-dark hover:border-brand transition"
              >
                درباره دانه لند
              </Link>
            </div>
           
          </div>

          <div className="relative">
            <div className="overflow-hidden rounded-3xl border border-white shadow-xl">
              <img
                src="/hero.jpg"
                alt="آجیل و خشکبار دانه لند"
                className="h-64 sm:h-80 lg:h-[420px] w-full object-cover"
              />
            </div>
            <div className="absolute -bottom-4 start-4 rounded-2xl bg-white px-4 py-3 shadow-lg border border-sand">
              <p className="text-xs text-ink-soft">ارسال</p>
              <p className="text-sm font-bold">به سراسر ایران</p>
            </div>
          </div>
        </div>
      </section>

      {/* دسته‌بندی‌ها */}
      {categories.length > 0 && (
        <section className="shell pb-4">
          <div className="flex items-end justify-between mb-5">
            <h2 className="text-xl sm:text-2xl font-extrabold">خرید بر اساس دسته</h2>
            <Link href="/products" className="text-sm text-brand-dark hover:underline">
              همه محصولات
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
            {categories.slice(0, 6).map((c) => (
              <Link
                key={c.slug}
                href={`/products?category=${encodeURIComponent(c.slug)}`}
                className="group rounded-2xl bg-white border border-sand overflow-hidden hover:border-brand/40 hover:shadow-md transition"
              >
                <div className="aspect-square bg-sand/50 overflow-hidden">
                  {c.image?.sourceUrl ? (
                    <img
                      src={c.image.sourceUrl}
                      alt={c.name}
                      className="h-full w-full object-cover group-hover:scale-105 transition duration-500"
                    />
                  ) : (
                    <div className="grid h-full place-items-center text-2xl font-extrabold text-brand/40">
                      {c.name.slice(0, 1)}
                    </div>
                  )}
                </div>
                <p className="p-3 text-center text-sm font-semibold truncate">{c.name}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* محصولات */}
      <section className="shell py-8">
        <div className="flex items-end justify-between mb-5">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold">محصولات دانه لند</h2>
            <p className="text-sm text-ink-soft mt-1">تازه‌ترین محصولات فروشگاه</p>
          </div>
          <Link href="/products" className="text-sm text-brand-dark hover:underline">
            مشاهده همه
          </Link>
        </div>

        {featured.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-sand bg-white p-10 text-center text-ink-soft">
            هنوز محصولی در وردپرس ثبت نشده است. از پنل ووکامرس محصول اضافه کنید.
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {featured.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>

      {/* بنر کادویی */}
      <section className="shell py-6">
        <div className="grid md:grid-cols-2 overflow-hidden rounded-3xl bg-ink text-cream">
          <div className="p-8 sm:p-10 flex flex-col justify-center">
            <span className="text-xs text-brand-light">هدیه‌ای به یاد ماندنی</span>
            <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-white">
              پک‌های کادویی دانه لند
            </h2>
            <p className="mt-3 text-cream/70 leading-7 text-sm">
              ترکیبی از بهترین آجیل و خشکبار در جعبه‌های شیک، مناسب هدیه سازمانی و
              مناسبت‌ها.
            </p>
            <Link
              href="/products"
              className="mt-6 w-fit rounded-xl bg-brand px-6 py-3 font-semibold text-cream hover:bg-brand-dark transition"
            >
              مشاهده پک‌ها
            </Link>
          </div>
          <div className="min-h-56">
            <img
              src="/gift-box.jpg"
              alt="پک کادویی آجیل"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* بلاگ */}
      <section className="shell py-8">
        <div className="flex items-end justify-between mb-5">
          <h2 className="text-xl sm:text-2xl font-extrabold">مجله دانه لند</h2>
          <Link href="/blog" className="text-sm text-brand-dark hover:underline">
            همه نوشته‌ها
          </Link>
        </div>

        {posts.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {posts.slice(0, 3).map((post) => (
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
                    <div className="grid h-full place-items-center text-ink-soft text-xs">
                      مجله دانه لند
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <p className="text-[11px] text-ink-soft">{faDate(post.date)}</p>
                  <h3 className="mt-1 font-bold leading-7 line-clamp-2 group-hover:text-brand-dark">
                    {post.title}
                  </h3>
                  <p className="mt-2 text-sm text-ink-soft leading-6 line-clamp-2">
                    {stripHtml(post.excerpt)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-sand bg-white p-10 text-center text-ink-soft">
            هنوز نوشته‌ای منتشر نشده است.
          </div>
        )}
      </section>
    </>
  );
}
