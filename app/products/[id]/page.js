import Link from "next/link";
import { notFound } from "next/navigation";
import ProductHero from "@/components/ProductHero";
import ProductCard from "@/components/ProductCard";
import ProductReviews from "@/components/ProductReviews";
import { getProduct, getProducts, priceToNumber, toFaDigits } from "@/lib/wp-api";
import { getSeo, buildMetadata, buildJsonLd } from "@/lib/seo";

export async function generateMetadata({ params }) {
  const { id } = await params;
  const product = await getProduct(id);
  if (!product) return { title: "محصول پیدا نشد", robots: { index: false } };

  // عنوان و توضیح از رنک‌مث در وردپرس خوانده می‌شود
  const seo = await getSeo("product", product.databaseId);
  const description =
    product.shortDescription?.replace(/<[^>]*>/g, " ").slice(0, 160) ||
    `${product.name} در فروشگاه دانه لند`;

  return buildMetadata(seo, {
    path: `/products/${product.databaseId}`,
    title: `${product.name} | دانه لند`,
    description,
    image: product.image?.sourceUrl,
  });
}

export default async function ProductDetailPage({ params }) {
  const { id } = await params;
  const product = await getProduct(id);

  if (!product) notFound();

  const [all, seo] = await Promise.all([
    getProducts(),
    getSeo("product", product.databaseId),
  ]);
  const related = all
    .filter(
      (p) =>
        p.databaseId !== product.databaseId &&
        p.productCategories.nodes.some((c) =>
          product.productCategories.nodes.some((pc) => pc.slug === c.slug)
        )
    )
    .slice(0, 8);

  const outOfStock = product.stockStatus === "OUT_OF_STOCK";
  const variations = product.variations?.nodes ?? [];
  const variationPrices = variations
    .map((v) => priceToNumber(v.price))
    .filter((n) => n > 0);

  const fallbackJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: product.image?.sourceUrl ? [product.image.sourceUrl] : undefined,
    description: product.shortDescription?.replace(/<[^>]*>/g, " ") || product.name,
    sku: product.sku || String(product.databaseId),
    offers:
      variationPrices.length > 0
        ? {
            "@type": "AggregateOffer",
            priceCurrency: "IRR",
            lowPrice: Math.min(...variationPrices),
            highPrice: Math.max(...variationPrices),
            offerCount: variations.length,
            availability: outOfStock
              ? "https://schema.org/OutOfStock"
              : "https://schema.org/InStock",
          }
        : {
            "@type": "Offer",
            priceCurrency: "IRR",
            price: priceToNumber(product.price) || undefined,
            availability: outOfStock
              ? "https://schema.org/OutOfStock"
              : "https://schema.org/InStock",
          },
  };

  // اسکیمای رنک‌مث؛ اگر نبود، اسکیمای ساده خودمان
  const rankMathJsonLd = buildJsonLd(seo, {
    path: `/products/${product.databaseId}`,
  });

  return (
    <div className="shell py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: rankMathJsonLd || JSON.stringify(fallbackJsonLd),
        }}
      />

      <nav className="mb-5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-soft">
        <Link href="/" className="hover:text-brand-dark">صفحه نخست</Link>
        <span>/</span>
        <Link href="/products" className="hover:text-brand-dark">فروشگاه</Link>
        {product.productCategories?.nodes?.map((c) => (
          <span key={c.slug} className="flex items-center gap-2">
            <span>/</span>
            <Link
              href={`/products?category=${encodeURIComponent(c.slug)}`}
              className="hover:text-brand-dark"
            >
              {c.name}
            </Link>
          </span>
        ))}
        <span>/</span>
        <span className="text-ink">{toFaDigits(product.name)}</span>
      </nav>

      <ProductHero product={product} />

      {product.description && (
        <section className="mt-10 rounded-2xl bg-white border border-sand p-6">
          <h2 className="text-lg font-extrabold mb-4">توضیحات محصول</h2>
          <div
            className="text-sm leading-8 text-ink-soft prose-neutral max-w-none [&_ul]:list-disc [&_ul]:pr-5 [&_p]:mb-3"
            dangerouslySetInnerHTML={{ __html: product.description }}
          />
        </section>
      )}

      {(product.attributes?.nodes?.length > 0 || product.shortDescription) && (
        <section className="mt-6 rounded-2xl bg-white border border-sand p-6">
          <h2 className="text-lg font-extrabold mb-4">توضیحات تکمیلی</h2>
          <h3 className="mb-2 text-sm font-semibold text-brand-dark">درباره محصول</h3>
          <dl className="divide-y divide-sand text-sm">
            {product.attributes?.nodes?.map((attr) => (
              <div key={attr.name} className="flex gap-4 py-2">
                <dt className="w-28 shrink-0 text-ink-soft">{attr.label || attr.name}</dt>
                <dd className="text-ink">
                  {(attr.options || [])
                    .map((o) => {
                      try {
                        return toFaDigits(decodeURIComponent(o).replace(/-/g, " "));
                      } catch {
                        return toFaDigits(o);
                      }
                    })
                    .join("، ") || "نامعلوم"}
                </dd>
              </div>
            ))}
            {product.sku && (
              <div className="flex gap-4 py-2">
                <dt className="w-28 shrink-0 text-ink-soft">کد کالا</dt>
                <dd className="text-ink">{toFaDigits(product.sku)}</dd>
              </div>
            )}
          </dl>
        </section>
      )}

      {related.length > 0 && (
        <section className="mt-10">
          <h2 className="text-xl font-extrabold mb-5">محصولات مشابه</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      <ProductReviews product={product} />
    </div>
  );
}
