import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import { getProductList, getProductCategories, toFaDigits } from "@/lib/wp-api";

export const metadata = {
  title: "فروشگاه",
  description: "لیست محصولات آجیل، خشکبار و دانه در فروشگاه دانه لند.",
  alternates: { canonical: "/products" },
};

const SORTS = [
  { value: "new", label: "جدیدترین" },
  { value: "price-asc", label: "ارزان‌ترین" },
  { value: "price-desc", label: "گران‌ترین" },
  { value: "name", label: "الفبا" },
];

function buildHref(params) {
  const q = new URLSearchParams();
  if (params.category) q.set("category", params.category);
  if (params.search) q.set("search", params.search);
  if (params.sort) q.set("sort", params.sort);
  const s = q.toString();
  return s ? `/products?${s}` : "/products";
}

export default async function ProductsPage({ searchParams }) {
  const sp = (await searchParams) || {};
  const category = sp.category || "";
  const search = sp.search || "";
  const sort = sp.sort || "new";

  const [products, categories] = await Promise.all([
    getProductList({ category, search, sort }),
    getProductCategories(),
  ]);

  const activeCategory = categories.find((c) => c.slug === category);

  return (
    <div className="shell py-8">
      <nav className="text-xs text-ink-soft mb-4">
        <Link href="/" className="hover:text-brand-dark">خانه</Link>
        <span className="mx-2">/</span>
        <Link href="/products" className="hover:text-brand-dark">فروشگاه</Link>
        {activeCategory && (
          <>
            <span className="mx-2">/</span>
            <span>{activeCategory.name}</span>
          </>
        )}
      </nav>

      <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold">
            {activeCategory ? activeCategory.name : "همه محصولات"}
          </h1>
          <p className="text-sm text-ink-soft mt-1">
            {search ? `نتیجه جستجو برای «${search}» · ` : ""}
            {toFaDigits(products.length)} محصول
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-ink-soft">ترتیب:</span>
          <div className="flex gap-1 rounded-full bg-white border border-sand p-1">
            {SORTS.map((s) => (
              <Link
                key={s.value}
                href={buildHref({ category, search, sort: s.value })}
                className={`rounded-full px-3 py-1.5 text-xs transition ${
                  sort === s.value ? "bg-brand text-cream" : "hover:bg-brand-light/60"
                }`}
              >
                {s.label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-[260px_1fr] gap-6 items-start">
        {/* فیلترها */}
        <aside className="rounded-2xl bg-white border border-sand p-4 lg:sticky lg:top-40">
          <form action="/products" className="flex items-center bg-cream border border-sand rounded-full px-3 h-10 mb-5">
            {category && <input type="hidden" name="category" value={category} />}
            <input
              name="search"
              defaultValue={search}
              placeholder="جستجو…"
              className="flex-1 bg-transparent outline-none text-sm"
            />
            <button type="submit" className="text-ink-soft hover:text-brand" aria-label="جستجو">⌕</button>
          </form>

          <p className="text-xs font-bold text-ink-soft mb-2">دسته‌بندی</p>
          <div className="flex flex-col gap-1">
            <Link
              href={buildHref({ search, sort })}
              className={`rounded-lg px-3 py-2 text-sm hover:bg-brand-light/50 ${
                !category ? "bg-brand-light/60 font-semibold" : ""
              }`}
            >
              همه محصولات
            </Link>
            {categories.map((c) => (
              <Link
                key={c.slug}
                href={buildHref({ category: c.slug, search, sort })}
                className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm hover:bg-brand-light/50 ${
                  category === c.slug ? "bg-brand-light/60 font-semibold" : ""
                }`}
              >
                <span className="truncate">{c.name}</span>
                <span className="text-[11px] text-ink-soft">{toFaDigits(c.count)}</span>
              </Link>
            ))}
          </div>

          {categories.length === 0 && (
            <p className="text-xs text-ink-soft mt-2">دسته‌بندی ثبت نشده است.</p>
          )}
        </aside>

        {/* محصولات */}
        <section>
          {products.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-sand bg-white p-12 text-center">
              <p className="font-bold mb-2">محصولی پیدا نشد</p>
              <p className="text-sm text-ink-soft mb-4">
                فیلتر را تغییر دهید یا همه محصولات را ببینید.
              </p>
              <Link
                href="/products"
                className="inline-block rounded-xl bg-brand px-5 py-2.5 text-cream font-semibold"
              >
                همه محصولات
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
