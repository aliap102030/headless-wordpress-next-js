import Link from "next/link";
import AddToCartButton from "./AddToCartButton";
import { priceLabel, toFaDigits, translateStockStatus } from "@/lib/wp-api";

export default function ProductCard({ product }) {
  const outOfStock = product.stockStatus === "OUT_OF_STOCK";
  const isVariable = product.__typename === "VariableProduct";
  const sale =
    product.salePrice && product.regularPrice && product.salePrice !== product.regularPrice;

  const cartItem = {
    id: product.databaseId,
    name: product.name,
    slug: product.slug,
    price: priceLabel(product),
    image: product.image?.sourceUrl || null,
    stockStatus: product.stockStatus,
  };

  return (
    <div className="group relative flex flex-col rounded-2xl bg-white border border-sand overflow-hidden hover:shadow-[0_12px_30px_-12px_rgba(31,42,35,0.25)] hover:border-brand/40 transition">
      <Link href={`/products/${product.databaseId}`} className="block">
        <div className="relative aspect-square bg-sand/40 overflow-hidden">
          {product.image?.sourceUrl ? (
            <img
              src={product.image.sourceUrl}
              alt={product.image.altText || product.name}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="grid h-full place-items-center text-ink-soft text-xs">
              بدون تصویر
            </div>
          )}
          {sale && (
            <span className="absolute top-2 start-2 rounded-full bg-brand px-2 py-0.5 text-[11px] font-bold text-cream">
              تخفیف
            </span>
          )}
          {outOfStock && (
            <span className="absolute inset-0 grid place-items-center bg-white/60 text-sm font-bold text-ink-soft">
              ناموجود
            </span>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-3 sm:p-4">
        {product.productCategories?.nodes?.length > 0 && (
          <p className="mb-1 text-[11px] text-ink-soft truncate">
            {toFaDigits(product.productCategories.nodes.map((c) => c.name).join(" / "))}
          </p>
        )}

        <Link
          href={`/products/${product.databaseId}`}
          className="line-clamp-2 text-sm sm:text-[15px] font-semibold leading-6 hover:text-brand-dark"
        >
          {toFaDigits(product.name)}
        </Link>

        <div className="mt-auto pt-3 flex items-end justify-between gap-2">
          <div>
            <p className="woo-price text-base font-extrabold text-brand-dark">
              {priceLabel(product)}
            </p>
            <p className={`text-[11px] ${outOfStock ? "text-red-500" : "text-leaf"}`}>
              {translateStockStatus(product.stockStatus)}
            </p>
          </div>
          {isVariable ? (
            <Link
              href={`/products/${product.databaseId}`}
              aria-label="انتخاب گزینه‌ها"
              className="grid h-9 w-9 place-items-center rounded-full bg-brand text-cream transition hover:bg-brand-dark"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M9 6h9M9 12h9M9 18h9M5 6h.01M5 12h.01M5 18h.01" strokeLinecap="round" />
              </svg>
            </Link>
          ) : (
            <AddToCartButton item={cartItem} compact />
          )}
        </div>
      </div>
    </div>
  );
}
