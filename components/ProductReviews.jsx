"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { faDate, formatNumber, toFaDigits } from "@/lib/wp-api";
import { useAuth } from "./AuthProvider";

function StarRow({ value = 0, className = "h-4 w-4" }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`امتیاز ${value}`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <svg
          key={i}
          viewBox="0 0 20 20"
          className={`${className} ${i <= Math.round(value) ? "fill-brand" : "fill-sand"}`}
        >
          <path d="M10 1.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L1.6 7.7l5.8-.8L10 1.6z" />
        </svg>
      ))}
    </span>
  );
}

export default function ProductReviews({ product }) {
  const { user, ready } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(5);
  const [content, setContent] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const load = useCallback(async () => {
    try {
      const response = await fetch(`/api/reviews?product_id=${product.databaseId}`, {
        cache: "no-store",
      });
      const data = await response.json();
      setReviews(data.reviews || []);
    } catch {
      setReviews([]);
    }
    setLoading(false);
  }, [product.databaseId]);

  useEffect(() => {
    load();
  }, [load]);

  const count = reviews.length;
  const average = count
    ? reviews.reduce((sum, review) => sum + (Number(review.rating) || 0), 0) / count
    : 0;
  const counts = [5, 4, 3, 2, 1].map(
    (star) => reviews.filter((review) => Number(review.rating) === star).length
  );

  async function submit(event) {
    event.preventDefault();
    setError("");
    setDone(false);

    if (!content.trim()) {
      setError("متن نظر را بنویسید.");
      return;
    }

    setBusy(true);
    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.databaseId,
          rating,
          content: content.trim(),
        }),
      });
      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "ثبت نظر ناموفق بود.");
      } else {
        setContent("");
        setRating(5);
        setDone(true);
        await load();
      }
    } catch {
      setError("ارتباط برقرار نشد.");
    }
    setBusy(false);
  }

  return (
    <section id="reviews" className="mt-10 rounded-2xl bg-white border border-sand p-6">
      <h2 className="text-lg font-extrabold mb-5">نظرات کاربران</h2>

      <div className="grid sm:grid-cols-[220px_1fr] gap-6 items-start">
        <div className="text-center sm:border-e border-sand sm:pe-6">
          <p className="text-4xl font-extrabold text-brand-dark">
            {formatNumber(average.toFixed(1))}
          </p>
          <div className="mt-1 flex justify-center">
            <StarRow value={average} />
          </div>
          <p className="mt-2 text-xs text-ink-soft">
            {toFaDigits(count)} نظر
          </p>
        </div>

        <div className="space-y-2">
          {[5, 4, 3, 2, 1].map((star, index) => {
            const share = count ? Math.round((counts[index] / count) * 100) : 0;
            return (
              <div key={star} className="flex items-center gap-2 text-xs text-ink-soft">
                <span className="w-4">{toFaDigits(star)}</span>
                <div className="h-2 flex-1 rounded-full bg-sand overflow-hidden">
                  <div
                    className="h-full rounded-full bg-brand"
                    style={{ width: `${share}%` }}
                  />
                </div>
                <span className="w-6 text-end">{toFaDigits(counts[index])}</span>
              </div>
            );
          })}
        </div>
      </div>

      {loading ? (
        <p className="mt-6 text-sm text-ink-soft">در حال بارگذاری نظرات…</p>
      ) : count === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-sand bg-cream/60 p-6 text-center text-sm text-ink-soft">
          هنوز نظری ثبت نشده است. اولین نفر باشید!
        </div>
      ) : (
        <ul className="mt-6 divide-y divide-sand">
          {reviews.map((review) => (
            <li key={review.id} className="py-4">
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-sm font-semibold">{review.author}</span>
                <StarRow value={review.rating} className="h-3.5 w-3.5" />
                <span className="text-[11px] text-ink-soft">{faDate(review.date)}</span>
              </div>
              <p className="mt-2 text-sm leading-7 text-ink-soft">{review.content}</p>
              {review.reply && (
                <div className="mt-3 ms-4 rounded-xl bg-cream/60 border border-sand p-3">
                  <p className="text-xs font-semibold text-brand-dark">
                    {review.reply.author}
                  </p>
                  <p className="mt-1 text-sm leading-7 text-ink-soft">
                    {review.reply.content}
                  </p>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-6 border-t border-sand pt-5">
        {!ready ? null : !user ? (
          <div className="rounded-xl bg-cream/60 border border-sand p-4 text-sm text-ink-soft">
            برای ثبت نظر باید وارد حساب کاربری شوید.{" "}
            <Link
              href={`/login?next=/products/${product.databaseId}`}
              className="font-semibold text-brand-dark hover:underline"
            >
              ورود یا ثبت‌نام
            </Link>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-3">
            <p className="text-sm font-semibold">ثبت نظر خود</p>
            <p className="text-[11px] text-ink-soft">
              ثبت نظر فقط برای کسانی است که این محصول را خریداری کرده‌اند.
            </p>

            <div className="flex items-center gap-2">
              <span className="text-xs text-ink-soft">امتیاز شما:</span>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    aria-label={`${star} ستاره`}
                    aria-pressed={rating === star}
                    className="p-0.5"
                  >
                    <svg
                      viewBox="0 0 20 20"
                      className={`h-5 w-5 ${star <= rating ? "fill-brand" : "fill-sand"}`}
                    >
                      <path d="M10 1.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L1.6 7.7l5.8-.8L10 1.6z" />
                    </svg>
                  </button>
                ))}
              </div>
            </div>

            <textarea
              rows={3}
              value={content}
              onChange={(event) => setContent(event.target.value)}
              placeholder="تجربه خود از این محصول را بنویسید…"
              className="w-full rounded-xl border border-sand bg-cream/40 px-3 py-2.5 text-sm outline-none focus:border-brand"
            />

            {error && <p className="text-sm text-red-500">{error}</p>}
            {done && <p className="text-sm text-leaf">نظر شما ثبت شد. ممنون!</p>}

            <button
              type="submit"
              disabled={busy}
              className="rounded-xl bg-brand px-5 py-2.5 font-semibold text-cream hover:bg-brand-dark transition disabled:bg-sand disabled:text-ink-soft"
            >
              {busy ? "در حال ثبت…" : "ثبت نظر"}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
