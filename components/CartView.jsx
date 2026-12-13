"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "@/lib/cart";
import { formatNumber, priceToNumber, toFaDigits } from "@/lib/wp-api";

export default function CartView() {
  const { items, setQuantity, remove, clear, total, count, ready } = useCart();
  const [ship, setShip] = useState({ title: "", cost: null, currency: "" });
  const [shipLoading, setShipLoading] = useState(true);

  // هزینه ارسال از همان روش‌هایی که در ووکامرس فعال است
  useEffect(() => {
    let active = true;
    fetch("/api/shipping-methods")
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        const methods = Array.isArray(data?.methods) ? data.methods : [];
        const first = methods[0] || null;
        setShip({
          title: first?.title || "",
          cost: first ? Number(first.cost) || 0 : null,
          currency: data?.currency ? String(data.currency) : "",
        });
      })
      .catch(() => {})
      .finally(() => {
        if (active) setShipLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (!ready) {
    return <p className="text-sm text-ink-soft py-10">در حال بارگذاری سبد…</p>;
  }

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-sand bg-white p-12 text-center">
        <p className="font-bold text-lg mb-2">سبد خرید خالی است</p>
        <p className="text-sm text-ink-soft mb-6">محصولی به سبد اضافه نکرده‌اید.</p>
        <Link
          href="/products"
          className="inline-block rounded-xl bg-brand px-6 py-3 text-cream font-semibold hover:bg-brand-dark transition"
        >
          رفتن به فروشگاه
        </Link>
      </div>
    );
  }

  // هزینه ارسال فقط از ووکامرس می‌آید، نه از قاعده ثابت فروشگاه
  const shipping = ship.cost ?? 0;

  return (
    <div className="grid lg:grid-cols-[1fr_340px] gap-6 items-start">
      <div className="rounded-2xl bg-white border border-sand overflow-hidden">
        {items.map((item, index) => (
          <div
            key={item.id}
            className={`flex gap-3 sm:gap-4 p-4 ${index > 0 ? "border-t border-sand" : ""}`}
          >
            <Link
              href={`/products/${item.productId || item.id}`}
              className="h-20 w-20 sm:h-24 sm:w-24 shrink-0 rounded-xl bg-sand/40 overflow-hidden"
            >
              {item.image ? (
                <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
              ) : (
                <span className="grid h-full place-items-center text-[10px] text-ink-soft">
                  بدون تصویر
                </span>
              )}
            </Link>

            <div className="flex-1 min-w-0">
              <Link
                href={`/products/${item.productId || item.id}`}
                className="block font-semibold text-sm leading-6 hover:text-brand-dark line-clamp-2"
              >
                {item.name}
              </Link>
              {item.optionLabel && (
                <p className="mt-0.5 text-[11px] text-ink-soft">{item.optionLabel}</p>
              )}
              <p className="mt-1 text-sm font-bold text-brand-dark">{item.price}</p>

              <div className="mt-3 flex items-center justify-between gap-2">
                <div className="flex items-center rounded-lg border border-sand">
                  <button
                    onClick={() => setQuantity(item.id, item.quantity + 1)}
                    className="h-8 w-8 hover:text-brand"
                    aria-label="افزودن"
                  >
                    +
                  </button>
                  <span className="w-8 text-center text-sm font-bold">
                    {toFaDigits(item.quantity)}
                  </span>
                  <button
                    onClick={() => setQuantity(item.id, item.quantity - 1)}
                    disabled={item.quantity <= 1}
                    className="h-8 w-8 hover:text-brand disabled:text-sand"
                    aria-label="کاهش"
                  >
                    −
                  </button>
                </div>

                <button
                  onClick={() => remove(item.id)}
                  className="text-xs text-red-500 hover:underline"
                >
                  حذف
                </button>
              </div>
            </div>

            <div className="hidden sm:block text-sm font-bold text-ink self-center">
              {formatNumber(priceToNumber(item.price) * item.quantity)}
            </div>
          </div>
        ))}

        <div className="flex items-center justify-between p-4 border-t border-sand bg-cream/60">
          <button onClick={clear} className="text-xs text-ink-soft hover:text-red-500">
            خالی کردن سبد
          </button>
          <Link href="/products" className="text-xs text-brand-dark hover:underline">
            ادامه خرید
          </Link>
        </div>
      </div>

      <aside className="rounded-2xl bg-white border border-sand p-5 lg:sticky lg:top-40">
        <h2 className="font-extrabold mb-4">خلاصه سفارش</h2>
        <div className="space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-ink-soft">تعداد اقلام</span>
            <span>{toFaDigits(count)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-ink-soft">جمع کالاها</span>
            <span className="font-bold">{formatNumber(total)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-ink-soft">
              هزینه ارسال{ship.title ? ` (${ship.title})` : ""}
            </span>
            <span>
              {shipLoading
                ? "در حال محاسبه…"
                : ship.cost === null
                  ? "—"
                  : shipping === 0
                    ? "رایگان"
                    : `${formatNumber(shipping)}${ship.currency ? ` ${ship.currency}` : ""}`}
            </span>
          </div>
          <div className="border-t border-sand pt-3 flex justify-between text-base">
            <span className="font-bold">مبلغ قابل پرداخت</span>
            <span className="font-extrabold text-brand-dark">
              {formatNumber(total + shipping)}
            </span>
          </div>
        </div>

        <Link
          href="/checkout"
          className="mt-5 block rounded-xl bg-brand px-5 py-3.5 text-center font-semibold text-cream hover:bg-brand-dark transition"
        >
          ادامه و پرداخت
        </Link>
        <p className="mt-3 text-[11px] text-ink-soft text-center">
          پرداخت امن · ارسال به سراسر ایران
        </p>
      </aside>
    </div>
  );
}
