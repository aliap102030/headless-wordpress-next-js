"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { toFaDigits } from "@/lib/wp-api";

const STATUS_LABELS = {
  pending: "در انتظار پرداخت",
  processing: "در حال پردازش",
  "on-hold": "در انتظار تأیید",
  completed: "تکمیل شده",
  cancelled: "لغو شده",
  refunded: "مسترد شده",
  failed: "ناموفق",
};

export default function AccountPage() {
  const { user, ready, logout } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!ready) return;
    if (!user) {
      router.replace("/login?next=/account");
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/orders", { cache: "no-store" });
        const data = await res.json();
        if (cancelled) return;
        if (!res.ok) {
          setError(data.message || "خطا در دریافت سفارش‌ها.");
        } else {
          setOrders(Array.isArray(data.orders) ? data.orders : []);
        }
      } catch {
        if (!cancelled) setError("ارتباط برقرار نشد.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [ready, user, router]);

  if (!ready || !user) {
    return (
      <div className="shell py-10">
        <p className="text-sm text-ink-soft">در حال بارگذاری…</p>
      </div>
    );
  }

  return (
    <div className="shell py-10 max-w-3xl">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-extrabold">حساب کاربری</h1>
        <button
          onClick={async () => {
            await logout();
            router.replace("/");
          }}
          className="rounded-full bg-white border border-sand px-4 py-2 text-xs hover:border-brand"
        >
          خروج
        </button>
      </div>

      <div className="rounded-2xl bg-white border border-sand p-5 mb-6">
        <p className="text-sm">
          <span className="text-ink-soft">شماره موبایل: </span>
          <span dir="ltr" className="font-semibold">
            {toFaDigits(user.phone || "")}
          </span>
        </p>
        {user.name && (
          <p className="text-sm mt-1">
            <span className="text-ink-soft">نام: </span>
            <span className="font-semibold">{user.name}</span>
          </p>
        )}
      </div>

      <h2 className="text-lg font-extrabold mb-3">سفارش‌های من</h2>

      {loading && <p className="text-sm text-ink-soft">در حال بارگذاری…</p>}
      {error && <p className="text-sm text-red-500">{error}</p>}

      {!loading && !error && orders.length === 0 && (
        <p className="text-sm text-ink-soft">
          هنوز سفارشی ثبت نکرده‌اید.{" "}
          <Link href="/products" className="text-brand-dark hover:underline">
            شروع خرید
          </Link>
        </p>
      )}

      <div className="space-y-4">
        {orders.map((o) => (
          <div
            key={o.id}
            className="rounded-2xl bg-white border border-sand p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <p className="font-bold">
                سفارش #{toFaDigits(o.number || o.id)}
              </p>
              <span className="text-xs rounded-full bg-brand-light/60 text-brand-dark px-3 py-1">
                {STATUS_LABELS[o.status] || o.statusLabel || o.status}
              </span>
            </div>
            <p className="text-xs text-ink-soft mb-2">
              {toFaDigits(o.date)} · {o.paymentMethod}
            </p>
            <ul className="text-sm space-y-1 mb-3">
              {(o.items || []).map((it, i) => (
                <li key={i} className="flex justify-between gap-2">
                  <span>
                    {it.name} × {toFaDigits(it.quantity)}
                  </span>
                  <span className="text-ink-soft">
                    {toFaDigits(it.total.toLocaleString("fa-IR"))} ریال
                  </span>
                </li>
              ))}
            </ul>
            <div className="flex items-center justify-between border-t border-sand pt-3">
              <span className="text-sm font-bold">جمع کل</span>
              <span className="text-base font-extrabold text-brand-dark">
                {toFaDigits(o.total.toLocaleString("fa-IR"))} ریال
              </span>
            </div>
            {o.status === "pending" && o.orderKey && (
              <p className="mt-3 text-xs text-ink-soft">
                برای پرداخت به پشتیبانی مراجعه کنید یا از لینک پرداخت استفاده
                کنید.
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
