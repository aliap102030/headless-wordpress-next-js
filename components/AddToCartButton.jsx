"use client";

import { useState } from "react";
import { useCart } from "@/lib/cart";

// دکمه کوچک افزودن به سبد برای کارت محصول
export default function AddToCartButton({ item, compact = false }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);
  const outOfStock = item.stockStatus === "OUT_OF_STOCK";

  function handleAdd() {
    add(item, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  }

  if (compact) {
    return (
      <button
        onClick={handleAdd}
        disabled={outOfStock}
        aria-label="افزودن به سبد"
        className="grid h-9 w-9 place-items-center rounded-full bg-brand text-cream transition hover:bg-brand-dark disabled:bg-sand disabled:text-ink-soft"
      >
        {added ? (
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.4">
            <path d="m5 12 4.5 4.5L19 7" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2">
            <path d="M12 5v14M5 12h14" />
          </svg>
        )}
      </button>
    );
  }

  return (
    <button
      onClick={handleAdd}
      disabled={outOfStock}
      className="w-full rounded-xl bg-brand px-4 py-3 text-cream font-semibold transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:bg-sand disabled:text-ink-soft"
    >
      {outOfStock ? "ناموجود" : added ? "به سبد اضافه شد ✓" : "افزودن به سبد خرید"}
    </button>
  );
}
