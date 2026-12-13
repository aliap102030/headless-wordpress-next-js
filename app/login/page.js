"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { refresh } = useAuth();
  const next = params.get("next") || "/";

  const [step, setStep] = useState("phone");
  const [mobile, setMobile] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function sendCode(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const response = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mobile }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.message || "ارسال کد ناموفق بود.");
      } else {
        setStep("code");
      }
    } catch {
      setError("ارتباط برقرار نشد.");
    }
    setBusy(false);
  }

  async function verifyCode(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const response = await fetch("/api/auth/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mobile, code }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.message || "کد درست نیست.");
      } else {
        await refresh();
        router.replace(next);
        router.refresh();
      }
    } catch {
      setError("ارتباط برقرار نشد.");
    }
    setBusy(false);
  }

  return (
    <div className="mx-auto max-w-md rounded-2xl bg-white border border-sand p-6 sm:p-8">
      <h1 className="text-xl font-extrabold mb-1">ورود یا ثبت‌نام</h1>
      <p className="text-xs text-ink-soft mb-6">
        شماره موبایل را وارد کنید. کد ورود پیامک می‌شود.
      </p>

      {step === "phone" ? (
        <form onSubmit={sendCode} className="space-y-3">
          <label className="block text-sm mb-1.5" htmlFor="mobile">
            شماره موبایل
          </label>
          <input
            id="mobile"
            name="mobile"
            dir="ltr"
            inputMode="tel"
            autoComplete="tel"
            required
            placeholder="09123456789"
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            className="w-full rounded-xl border border-sand bg-cream/40 px-3 py-2.5 text-sm outline-none focus:border-brand"
          />
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-xl bg-brand px-5 py-3 font-semibold text-cream hover:bg-brand-dark transition disabled:bg-sand disabled:text-ink-soft"
          >
            {busy ? "در حال ارسال…" : "دریافت کد ورود"}
          </button>
        </form>
      ) : (
        <form onSubmit={verifyCode} className="space-y-3">
          <p className="text-xs text-ink-soft">
            کد پیامک‌شده به <span className="font-semibold text-ink">{mobile}</span> را وارد کنید.
          </p>
          <input
            name="code"
            dir="ltr"
            inputMode="numeric"
            autoComplete="one-time-code"
            required
            placeholder="کد ۵ رقمی"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="w-full rounded-xl border border-sand bg-cream/40 px-3 py-2.5 text-center text-lg tracking-[0.3em] outline-none focus:border-brand"
          />
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-xl bg-brand px-5 py-3 font-semibold text-cream hover:bg-brand-dark transition disabled:bg-sand disabled:text-ink-soft"
          >
            {busy ? "در حال بررسی…" : "ورود به حساب"}
          </button>
          <button
            type="button"
            onClick={() => {
              setStep("phone");
              setCode("");
              setError("");
            }}
            className="w-full text-xs text-ink-soft hover:text-brand-dark"
          >
            تغییر شماره یا دریافت کد جدید
          </button>
        </form>
      )}

      {error && <p className="mt-4 text-sm text-red-500">{error}</p>}

      <p className="mt-6 text-[11px] text-ink-soft text-center leading-6">
        با ورود، شماره موبایل شما در حساب کاربری ذخیره می‌شود.
        <br />
        <Link href="/" className="text-brand-dark hover:underline">
          بازگشت به فروشگاه
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="shell py-10">
      <Suspense fallback={<p className="text-sm text-ink-soft">در حال بارگذاری…</p>}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
