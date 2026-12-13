"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { formatNumber, toFaDigits } from "@/lib/wp-api";
import { useCart } from "@/lib/cart";

export default function PaymentResult() {
  const { clear } = useCart();
  const cleared = useRef(false);
  const params = useSearchParams();
  const order = params.get("order") || "";
  const key = params.get("key") || "";

  const [state, setState] = useState("loading");
  const [orderData, setOrderData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!order || !key) {
      setState("missing");
      return;
    }

    let active = true;
    fetch(
      `/api/order-status?order=${encodeURIComponent(order)}&key=${encodeURIComponent(key)}`
    )
      .then((r) => r.json().then((data) => ({ ok: r.ok, data })))
      .then(({ ok, data }) => {
        if (!active) return;
        if (!ok) {
          setError(data?.message || "وضعیت سفارش خوانده نشد.");
          setState("error");
          return;
        }
        setOrderData(data);
        setState(data.paid ? "paid" : "unpaid");
      })
      .catch(() => {
        if (!active) return;
        setError("ارتباط برقرار نشد. دوباره تلاش کنید.");
        setState("error");
      });

    return () => {
      active = false;
    };
  }, [order, key]);

  // سبد خرید فقط یک بار و بعد از پرداخت موفق پاک می‌شود.
  useEffect(() => {
    if (state === "paid" && !cleared.current) {
      cleared.current = true;
      clear();
    }
  }, [state, clear]);

  const card = "mx-auto max-w-xl rounded-2xl bg-white border border-sand p-8 text-center";

  if (state === "loading") {
    return <p className="text-sm text-ink-soft">در حال بررسی وضعیت پرداخت…</p>;
  }

  if (state === "missing" || state === "error") {
    return (
      <div className={card}>
        <h1 className="text-xl font-extrabold mb-2">وضعیت سفارش مشخص نیست</h1>
        <p className="text-sm text-ink-soft leading-7">
          {state === "missing"
            ? "اطلاعات سفارش در آدرس صفحه نیست. از حساب کاربری سفارش‌ها را ببینید."
            : error}
        </p>
        <Link
          href="/products"
          className="mt-6 inline-block rounded-xl bg-brand px-6 py-3 text-cream font-semibold"
        >
          بازگشت به فروشگاه
        </Link>
      </div>
    );
  }

  const orderId = toFaDigits(orderData?.orderId || order);

  if (state === "paid") {
    return (
      <div className={card}>
        <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-full bg-leaf/10 text-leaf">
          <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2.4">
            <path d="m5 12 4.5 4.5L19 7" />
          </svg>
        </div>
        <h1 className="text-xl font-extrabold mb-2">پرداخت شما انجام شد</h1>
        <p className="text-sm text-ink-soft leading-7">
          شماره سفارش: <span className="font-bold text-ink">{orderId}</span>
          {orderData?.total ? (
            <>
              <br />
              مبلغ: <span className="font-bold text-ink">{formatNumber(orderData.total)}</span>
            </>
          ) : null}
          <br />
          همکاران ما برای هماهنگی ارسال با شما تماس می‌گیرند.
        </p>
        <Link
          href="/products"
          className="mt-6 inline-block rounded-xl bg-brand px-6 py-3 text-cream font-semibold"
        >
          ادامه خرید
        </Link>
      </div>
    );
  }

  return (
    <div className={card}>
      <h1 className="text-xl font-extrabold mb-2">پرداخت کامل نشد</h1>
      <p className="text-sm text-ink-soft leading-7">
        شماره سفارش: <span className="font-bold text-ink">{orderId}</span>
        <br />
        اگر مبلغی از حساب شما کم شده، تا چند دقیقه وضعیت سفارش به‌روز می‌شود.
        <br />
        می‌توانید پرداخت را دوباره انجام دهید.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        {orderData?.paymentUrl ? (
          <a
            href={orderData.paymentUrl}
            className="rounded-xl bg-brand px-6 py-3 text-cream font-semibold"
          >
            پرداخت مجدد
          </a>
        ) : null}
        <Link
          href="/products"
          className="rounded-xl border border-sand px-6 py-3 font-semibold"
        >
          بازگشت به فروشگاه
        </Link>
      </div>
    </div>
  );
}
