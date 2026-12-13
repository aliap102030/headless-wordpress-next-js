"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "@/lib/cart";
import { formatNumber, toFaDigits } from "@/lib/wp-api";
import { useAuth } from "./AuthProvider";
import AddressMapPicker from "./AddressMapPicker";

const DEFAULT_PAYMENTS = [
  { value: "cod", label: "پرداخت در محل" },
];

export default function CheckoutView() {
  const { items, total, clear, ready } = useCart();
  const { user, ready: authReady } = useAuth();
  const [done, setDone] = useState(false);
  const [orderId, setOrderId] = useState("");
  const [payError, setPayError] = useState("");
  const [shipping, setShipping] = useState("");
  const [payments, setPayments] = useState(DEFAULT_PAYMENTS);
  const [paymentsLoading, setPaymentsLoading] = useState(true);
  const [shipMethods, setShipMethods] = useState([]);
  const [shipCurrency, setShipCurrency] = useState("");
  const [shipKey, setShipKey] = useState("");
  const [shipLoading, setShipLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetch("/api/payment-methods")
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        const methods = Array.isArray(data?.methods) ? data.methods : [];
        if (methods.length) {
          setPayments(methods.map((m) => ({ value: m.id, label: m.title })));
          setShipping(methods[0].id);
        } else {
          setPayments(DEFAULT_PAYMENTS);
          setShipping("cod");
        }
      })
      .catch(() => {
        if (active) {
          setPayments(DEFAULT_PAYMENTS);
          setShipping("cod");
        }
      })
      .finally(() => {
        if (active) setPaymentsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // روش ارسال: فقط چیزی که در ووکامرس فعال است.
  useEffect(() => {
    let active = true;
    fetch("/api/shipping-methods")
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        const methods = Array.isArray(data?.methods) ? data.methods : [];
        setShipMethods(methods);
        if (data?.currency) setShipCurrency(String(data.currency));
        if (methods.length) setShipKey(methods[0].id);
      })
      .catch(() => {
        if (active) setShipMethods([]);
      })
      .finally(() => {
        if (active) setShipLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const selectedShip = shipMethods.find((m) => m.id === shipKey) || null;
  // هزینه ارسال فقط از ووکامرس می‌آید؛ اگر روشی نباشد، هزینه‌ای اضافه نمی‌شود.
  const shippingFee = selectedShip ? Number(selectedShip.cost) || 0 : 0;

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    const form = new FormData(e.currentTarget);
    const lat = Number(form.get("lat"));
    const lng = Number(form.get("lng"));

    if (form.get("addressConfirmed") !== "1" || !Number.isFinite(lat) || !Number.isFinite(lng)) {
      setError("موقعیت را روی نقشه انتخاب کنید و دکمه «تأیید آدرس» را بزنید.");
      return;
    }

    if (!shipLoading && shipMethods.length === 0) {
      setError("هیچ روش ارسالی در ووکامرس فعال نیست.");
      return;
    }

    setBusy(true);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((item) => ({
            productId: item.productId || item.id,
            variationId: item.productId ? item.id : 0,
            quantity: item.quantity,
          })),
          fullName: form.get("fullName"),
          phone: form.get("phone"),
          province: form.get("province"),
          city: form.get("city"),
          district: form.get("district"),
          postcode: form.get("postcode"),
          email: form.get("email"),
          address: form.get("address"),
          plaque: form.get("plaque"),
          unit: form.get("unit"),
          note: form.get("note"),
          lat,
          lng,
          formattedAddress: form.get("formattedAddress"),
          shipping: shippingFee,
          shippingMethod: selectedShip ? selectedShip.id : "",
          paymentMethod: shipping,
        }),
      });
      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "ثبت سفارش ناموفق بود.");
        setBusy(false);
        return;
      }

      // درگاه آنلاین: کاربر مستقیم به خود درگاه می‌رود
      // سبد خرید را پاک نمی‌کنیم تا صفحه «سبد خالی» نیاید و با برگشت از درگاه، سبد سر جایش باشد.
      if (data.paymentUrl) {
        window.location.href = data.paymentUrl;
        return;
      }

      // سفارش آنلاین ثبت شد ولی آدرس درگاه نیامد؛ کاربر را به وردپرس نمی‌فرستیم
      if (data.paymentError) {
        setOrderId(String(data.orderId || ""));
        setPayError(String(data.paymentError));
        setDone(true);
        clear();
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }

      setOrderId(String(data.orderId || ""));
      setDone(true);
      clear();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setError("ارتباط برقرار نشد. دوباره تلاش کنید.");
    }
    setBusy(false);
  }

  if (!ready) return <p className="text-sm text-ink-soft">در حال بارگذاری…</p>;

  if (done) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl bg-white border border-sand p-8 text-center">
        <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-full bg-leaf/10 text-leaf">
          <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2.4">
            <path d="m5 12 4.5 4.5L19 7" />
          </svg>
        </div>
        <h2 className="text-xl font-extrabold mb-2">سفارش شما ثبت شد</h2>
        <p className="text-sm text-ink-soft leading-7">
          شماره پیگیری سفارش: <span className="font-bold text-ink">{toFaDigits(orderId)}</span>
          <br />
          همکاران ما برای هماهنگی با شما تماس می‌گیرند.
          <br />
          پیامک تأیید سفارش برای شما ارسال می‌شود.
        </p>
        {payError ? (
          <p className="mt-4 rounded-xl bg-red-50 border border-red-200 p-3 text-sm text-red-700 leading-7">
            {payError}
          </p>
        ) : null}
        <Link
          href="/products"
          className="mt-6 inline-block rounded-xl bg-brand px-6 py-3 text-cream font-semibold"
        >
          ادامه خرید
        </Link>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-sand bg-white p-12 text-center">
        <p className="font-bold mb-2">سبد خرید خالی است</p>
        <p className="text-sm text-ink-soft mb-6">برای پرداخت، ابتدا محصولی اضافه کنید.</p>
        <Link href="/products" className="inline-block rounded-xl bg-brand px-6 py-3 text-cream font-semibold">
          رفتن به فروشگاه
        </Link>
      </div>
    );
  }

  if (!authReady) return <p className="text-sm text-ink-soft">در حال بارگذاری…</p>;

  if (!user) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl bg-white border border-sand p-8 text-center">
        <p className="font-bold text-lg mb-2">برای ثبت سفارش وارد شوید</p>
        <p className="text-sm text-ink-soft mb-6">
          ورود و ثبت‌نام با شماره موبایل و کد پیامکی انجام می‌شود.
        </p>
        <Link
          href="/login?next=/checkout"
          className="inline-block rounded-xl bg-brand px-6 py-3 text-cream font-semibold hover:bg-brand-dark transition"
        >
          ورود یا ثبت‌نام
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="grid lg:grid-cols-[1fr_340px] gap-6 items-start">
      <div className="space-y-6">
        <section className="rounded-2xl bg-white border border-sand p-5">
          <h2 className="font-extrabold mb-4">اطلاعات گیرنده</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="نام و نام خانوادگی" name="fullName" required defaultValue={user.name} />
            <Field label="شماره موبایل" name="phone" required dir="ltr" placeholder="09xxxxxxxxx" defaultValue={user.phone} />
            <div className="sm:col-span-2">
              <Field label="ایمیل (اختیاری)" name="email" dir="ltr" type="email" />
            </div>
          </div>
        </section>

        <AddressMapPicker />

        <section className="rounded-2xl bg-white border border-sand p-5">
          <h2 className="font-extrabold mb-4">روش ارسال</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            {shipLoading ? (
              <p className="text-sm text-ink-soft col-span-2">در حال بارگذاری روش‌های ارسال…</p>
            ) : shipMethods.length ? (
              shipMethods.map((m) => (
                <label
                  key={m.id}
                  className={`flex items-center justify-between gap-3 rounded-xl border p-4 cursor-pointer transition ${
                    shipKey === m.id ? "border-brand bg-brand-light/30" : "border-sand"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="ship"
                      value={m.id}
                      checked={shipKey === m.id}
                      onChange={() => setShipKey(m.id)}
                      className="accent-brand"
                    />
                    <span className="text-sm font-semibold">{m.title}</span>
                  </span>
                  <span className="text-xs text-ink-soft">
                    {Number(m.cost) > 0
                      ? `${formatNumber(Number(m.cost) || 0)}${shipCurrency ? ` ${shipCurrency}` : ""}`
                      : "رایگان"}
                  </span>
                </label>
              ))
            ) : (
              <p className="text-sm text-ink-soft col-span-2">
                هیچ روش ارسالی در ووکامرس فعال نیست.
              </p>
            )}
          </div>
        </section>

        <section className="rounded-2xl bg-white border border-sand p-5">
          <h2 className="font-extrabold mb-4">روش پرداخت</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            {paymentsLoading ? (
              <p className="text-sm text-ink-soft col-span-2">در حال بارگذاری روش‌های پرداخت…</p>
            ) : (
              payments.map((p) => (
              <label
                key={p.value}
                className={`flex items-center gap-3 rounded-xl border p-4 cursor-pointer transition ${
                  shipping === p.value ? "border-brand bg-brand-light/30" : "border-sand"
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  value={p.value}
                  checked={shipping === p.value}
                  onChange={() => setShipping(p.value)}
                  className="accent-brand"
                />
                <span className="text-sm font-semibold">{p.label}</span>
              </label>
            ))
            )}
          </div>
        </section>
      </div>

      <aside className="rounded-2xl bg-white border border-sand p-5 lg:sticky lg:top-40">
        <h2 className="font-extrabold mb-4">سفارش شما</h2>
        <div className="space-y-3 max-h-64 overflow-y-auto pe-1">
          {items.map((item) => (
            <div key={item.id} className="flex items-center gap-2 text-sm">
              <span className="h-10 w-10 shrink-0 rounded-lg bg-sand/50 overflow-hidden">
                {item.image && (
                  <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                )}
              </span>
              <span className="flex-1 truncate">{item.name}</span>
              <span className="text-xs text-ink-soft">×{toFaDigits(item.quantity)}</span>
            </div>
          ))}
        </div>

        <div className="mt-4 border-t border-sand pt-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <span>هزینه ارسال{selectedShip ? ` (${selectedShip.title})` : ""}</span>
            <span>
              {shipLoading
                ? "در حال محاسبه…"
                : shippingFee > 0
                  ? `${formatNumber(shippingFee)}${shipCurrency ? ` ${shipCurrency}` : ""}`
                  : selectedShip
                    ? "رایگان"
                    : "—"}
            </span>
          </div>
        </div>

        <div className="mt-3 border-t border-sand pt-3 flex justify-between text-base">
          <span className="font-bold">مبلغ کل</span>
          <span className="font-extrabold text-brand-dark">{formatNumber(total + shippingFee)}</span>
        </div>

        {error && <p className="mt-3 text-sm text-red-500">{error}</p>}

        <button
          type="submit"
          disabled={busy}
          className="mt-5 w-full rounded-xl bg-brand px-5 py-3.5 font-semibold text-cream hover:bg-brand-dark transition disabled:bg-sand disabled:text-ink-soft"
        >
          {busy ? "در حال ثبت سفارش…" : "ثبت سفارش"}
        </button>
      </aside>
    </form>
  );
}

function Field({ label, name, required, dir, type = "text", placeholder, defaultValue }) {
  return (
    <div>
      <label className="block text-sm mb-1.5">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <input
        name={name}
        type={type}
        required={required}
        dir={dir}
        placeholder={placeholder}
        defaultValue={defaultValue}
        className="w-full rounded-xl border border-sand bg-cream/40 px-3 py-2.5 text-sm outline-none focus:border-brand"
      />
    </div>
  );
}
