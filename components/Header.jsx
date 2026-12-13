"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useCart } from "@/lib/cart";
import { useAuth } from "./AuthProvider";
import { toFaDigits } from "@/lib/wp-api";

const NAV = [
  { href: "/", label: "خانه" },
  { href: "/products", label: "محصولات" },
  { href: "/blog", label: "مجله" },
  { href: "/about", label: "درباره ما" },
  { href: "/contact", label: "تماس با ما" },
];

export default function Header({ categories = [], logoUrl = null }) {
  const { count, ready } = useCart();
  const { user, ready: authReady, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef(null);

  useEffect(() => {
    if (!accountOpen) return;

    function handleClick(e) {
      if (accountRef.current && !accountRef.current.contains(e.target)) {
        setAccountOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [accountOpen]);

  useEffect(() => {
    if (!open) return;

    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-50">
      {/* نوار بالایی */}
      <div className="bg-ink text-cream/90 text-[11px] sm:text-xs">
        <div className="shell flex items-center justify-between h-8">
          <p className="truncate">
            ارسال به سراسر ایران · پشتیبانی همه روزه ۹ تا ۲۱
          </p>
          <a
            href="tel:02100000000"
            className="hidden sm:block hover:text-white"
          >
            ۰۲۱-۰۰۰۰۰۰۰۰
          </a>
        </div>
      </div>

      {/* نوار اصلی */}
      <div className="bg-cream/95 backdrop-blur border-b border-sand">
        <div className="shell relative flex items-center gap-3 sm:gap-6 h-16 sm:h-20">
          {/* همبرگر موبایل: سمت راست / شروع */}
          <button
            onClick={() => setOpen((v) => !v)}
            aria-label="منو"
            className="lg:hidden grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white border border-sand"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>

          {/* لوگو: موبایل وسط، دسکتاپ سمت راست/شروع */}
          <Link
            href="/"
            className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 shrink-0 lg:static lg:translate-x-0 lg:translate-y-0"
          >
            {logoUrl ? (
              <img
                src={logoUrl}
                alt="لوگوی دانه لند"
                className="h-10 w-auto object-contain"
              />
            ) : null}
          </Link>

          <form
            action="/products"
            className="hidden md:flex flex-1 items-center bg-white border border-sand rounded-full px-4 h-11 focus-within:border-brand"
          >
            <input
              name="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="جستجو در محصولات…"
              className="flex-1 bg-transparent outline-none text-sm placeholder:text-ink-soft/70"
            />
            <button
              type="submit"
              aria-label="جستجو"
              className="text-ink-soft hover:text-brand"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
            </button>
          </form>

          {/* اکشن‌ها: سمت چپ / پایان */}
          <div className="ms-auto flex items-center gap-2">
            {/* حساب کاربری دسکتاپ */}
            {authReady && user && (
              <div ref={accountRef} className="relative hidden sm:block">
                <button
                  type="button"
                  onClick={() => setAccountOpen((v) => !v)}
                  className="inline-flex items-center rounded-full bg-white border border-sand px-3 h-10 text-xs hover:border-brand"
                >
                  {toFaDigits(user.phone || "")} عزیز
                </button>

                {accountOpen && (
                  <div className="absolute end-0 top-full mt-2 w-44 rounded-xl bg-white border border-sand shadow-lg overflow-hidden z-50">
                    <Link
                      href="/account"
                      onClick={() => setAccountOpen(false)}
                      className="block px-4 py-2.5 text-xs hover:bg-brand-light/60 hover:text-brand-dark"
                    >
                      حساب کاربری
                    </Link>
                    <button
                      type="button"
                      onClick={async () => {
                        setAccountOpen(false);
                        await logout();
                      }}
                      className="w-full text-start px-4 py-2.5 text-xs text-ink-soft hover:bg-brand-light/60 hover:text-brand-dark"
                    >
                      خروج
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* ورود دسکتاپ */}
            {authReady && !user && (
              <Link
                href="/login"
                className="hidden sm:inline-flex items-center rounded-full bg-white border border-sand px-3 h-10 text-xs hover:border-brand"
              >
                ورود | ثبت‌نام
              </Link>
            )}

            {/* سبد خرید */}
            <Link
              href="/cart"
              className="relative flex items-center gap-2 rounded-full bg-white border border-sand px-3 h-10 hover:border-brand transition"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5 text-ink"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
              >
                <path d="M6 7h12l-1 12H7L6 7Z" />
                <path d="M9 7a3 3 0 0 1 6 0" />
              </svg>
              <span className="hidden sm:inline text-sm">سبد خرید</span>
              {ready && count > 0 && (
                <span className="absolute -top-1 -start-1 grid h-5 min-w-5 place-items-center rounded-full bg-brand px-1 text-[11px] font-bold text-cream">
                  {toFaDigits(count)}
                </span>
              )}
            </Link>

            {/* ورود / حساب کاربری موبایل: سمت چپ گروه */}
            {authReady && (
              <Link
                href={user ? "/account" : "/login"}
                aria-label={user ? "حساب کاربری" : "ورود | ثبت‌نام"}
                className="sm:hidden grid h-10 w-10 place-items-center rounded-full bg-white border border-sand hover:border-brand transition"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5 text-ink"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                >
                  <circle cx="12" cy="8" r="3.5" />
                  <path d="M5 20c1.2-3.5 3.8-5 7-5s5.8 1.5 7 5" />
                </svg>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* منوی دسته‌بندی دسکتاپ */}
      <div className="hidden lg:block bg-white border-b border-sand">
        <nav className="shell flex items-center gap-1 h-12 text-sm">
          <div className="relative group">
            <button className="flex items-center gap-2 rounded-t-lg bg-brand px-4 h-12 font-semibold text-cream">
              <svg
                viewBox="0 0 24 24"
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M4 6h16M4 12h16M4 18h10" />
              </svg>
              دسته‌بندی‌ها
            </button>

            <div className="invisible opacity-0 group-hover:visible group-hover:opacity-100 transition absolute start-0 top-full z-40 w-64 rounded-b-xl bg-white shadow-xl border border-sand overflow-hidden">
              {categories.length === 0 ? (
                <p className="px-4 py-3 text-xs text-ink-soft">
                  دسته‌بندی ثبت نشده است
                </p>
              ) : (
                categories.map((c) => (
                  <Link
                    key={c.slug}
                    href={`/products?category=${encodeURIComponent(c.slug)}`}
                    className="flex items-center justify-between px-4 py-2.5 hover:bg-brand-light/60 hover:text-brand-dark"
                  >
                    <span>{c.name}</span>
                    <span className="text-xs text-ink-soft">
                      {c.count ? toFaDigits(c.count) : ""}
                    </span>
                  </Link>
                ))
              )}
            </div>
          </div>

          {NAV.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="px-4 py-2 rounded-lg hover:bg-brand-light/60 hover:text-brand-dark"
            >
              {l.label}
            </Link>
          ))}

          <span className="ms-auto text-xs text-ink-soft">
            ارسال به سراسر ایران
          </span>
        </nav>
      </div>

      {/* منوی موبایل */}
      {open && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-ink/40"
          onClick={() => setOpen(false)}
        >
          <div
            className="absolute inset-y-0 start-0 w-72 max-w-[85%] bg-cream p-4 overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <span className="font-extrabold text-lg">دانه لند</span>
              <button
                onClick={() => setOpen(false)}
                className="h-9 w-9 grid place-items-center rounded-full bg-white border border-sand"
              >
                ✕
              </button>
            </div>

            <form
              action="/products"
              className="flex items-center bg-white border border-sand rounded-full px-4 h-10 mb-4"
            >
              <input
                name="search"
                placeholder="جستجو…"
                className="flex-1 bg-transparent outline-none text-sm"
              />
              <button type="submit" className="text-ink-soft">
                ⌕
              </button>
            </form>

            <p className="text-xs text-ink-soft mb-2">دسته‌بندی‌ها</p>
            <div className="flex flex-col gap-1 mb-4">
              {categories.map((c) => (
                <Link
                  key={c.slug}
                  href={`/products?category=${encodeURIComponent(c.slug)}`}
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm hover:bg-white"
                >
                  {c.name}
                </Link>
              ))}
            </div>

            <div className="mb-4 border-t border-sand pt-3">
              {user ? (
                <>
                  <p className="px-3 py-2 text-sm font-semibold">
                    {toFaDigits(user.phone || "")} عزیز
                  </p>
                  <Link
                    href="/account"
                    onClick={() => setOpen(false)}
                    className="block rounded-lg px-3 py-2 text-sm hover:bg-white"
                  >
                    حساب کاربری
                  </Link>
                  <button
                    onClick={async () => {
                      setOpen(false);
                      await logout();
                    }}
                    className="w-full rounded-lg px-3 py-2 text-start text-sm text-ink-soft hover:bg-white"
                  >
                    خروج
                  </button>
                </>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setOpen(false)}
                  className="block rounded-lg px-3 py-2 text-sm font-semibold hover:bg-white"
                >
                  ورود | ثبت‌نام
                </Link>
              )}
            </div>

            <p className="text-xs text-ink-soft mb-2">صفحه‌ها</p>
            <div className="flex flex-col gap-1">
              {NAV.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm hover:bg-white"
                >
                  {l.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}