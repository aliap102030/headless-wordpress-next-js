import Link from "next/link";
import { toFaDigits } from "@/lib/wp-api";

/* پالت آجیلی */
const P = {
  cream: "#fdfaf3",
  almond: "#d9bd97",
  almondLight: "#efe0c8",
  pistachio: "#7d9e3f",
  pistachioDark: "#4f6b22",
  pistachioSoft: "#e7efd3",
  ink: "#3c3324",
  muted: "#8a7d68",
};

const QUICK_LINKS = [
  { href: "/products", label: "فروشگاه" },
  { href: "/blog", label: "مجله دانه لند" },
  { href: "/about", label: "درباره ما" },
  { href: "/contact", label: "تماس با ما" },
  { href: "/cart", label: "سبد خرید" },
];

const SERVICES = [
  "ارسال به سراسر ایران",
  "پرداخت امن آنلاین",
  "ضمانت اصالت و تازگی",
  "هفت روز بازگشت کالا",
  "بسته‌بندی هدیه",
];

const SOCIALS = [
  {
    label: "اینستاگرام",
    href: "#",
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
        <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17" cy="7" r="1" />
      </svg>
    ),
  },
  {
    label: "تلگرام",
    href: "#",
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="m21 4-4 16-6-4-3 3v-5L4 11 21 4Z" />
      </svg>
    ),
  },
  {
    label: "واتساپ",
    href: "#",
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M20 12a8 8 0 1 1-4-7l4-1-1 4a8 8 0 0 1 1 4Z" />
        <path d="M9 9c0 3 3 5 6 5l1-2-2-1-1 1c-1 0-2-1-2-2l1-1-1-2-2 1Z" />
      </svg>
    ),
  },
];

export default function Footer({ logoUrl = null }) {
  return (
    <footer className="mt-20" style={{ background: P.cream }}>
      <div
        className="relative overflow-hidden border-t"
        style={{ borderColor: P.almondLight }}
      >
        {/* الگوی تکرارشونده‌ی دانه‌ها (پسته، بادام، برگ) */}
        <svg
          aria-hidden
          className="pointer-events-none absolute inset-0 h-full w-full"
          style={{ opacity: 0.14 }}
        >
          <defs>
            <pattern
              id="seedTexture"
              x="0"
              y="0"
              width="180"
              height="180"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(20)"
            >
              {/* پسته */}
              <g transform="translate(34 44)">
                <ellipse rx="13" ry="7.5" fill={P.pistachio} />
                <ellipse rx="5" ry="2.5" fill="#fff" opacity="0.5" />
              </g>
              {/* بادام */}
              <g transform="translate(120 30) rotate(35)">
                <ellipse rx="15" ry="6.5" fill={P.almond} />
                <ellipse rx="6" ry="2" fill="#fff" opacity="0.35" />
              </g>
              {/* برگ */}
              <g transform="translate(70 110)">
                <path
                  d="M0 0 Q 14 -14 28 0 Q 14 14 0 0Z"
                  fill={P.pistachio}
                  opacity="0.85"
                />
                <path
                  d="M0 0 Q 14 -14 28 0"
                  stroke={P.pistachioDark}
                  strokeWidth="1"
                  fill="none"
                />
              </g>
              {/* دانه‌ی کوچک */}
              <circle cx="160" cy="150" r="3.2" fill={P.almond} />
              <circle cx="150" cy="90" r="2" fill={P.pistachioDark} opacity="0.6" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#seedTexture)" />
        </svg>

        {/* محتوای فوتر */}
        <div className="shell relative z-10 py-12 md:py-14 grid gap-10 md:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* برند + خبرنامه */}
          <div className="md:col-span-2 lg:col-span-5">
            <div
              className="inline-flex items-center justify-center rounded-2xl px-4 py-2 shadow-sm mb-5 border"
              style={{ background: "#ffffff", borderColor: P.almondLight }}
            >
              <img
                src={logoUrl || "/daneh.png"}
                alt="لوگوی دانه لند"
                className="h-10 w-auto object-contain"
              />
            </div>

            <p className="text-sm leading-7 max-w-md" style={{ color: P.muted }}>
              دانه لند، فروشگاه تخصصی آجیل، خشکبار و دانه‌های مرغوب؛
              انتخاب دستی، بسته‌بندی بهداشتی و ارسال سریع به سراسر ایران.
            </p>

            <div className="mt-6 max-w-md">
              <p className="text-sm font-bold mb-2.5" style={{ color: P.ink }}>
                از تخفیف‌ها و محصولات جدید باخبر شوید
              </p>
              <form className="flex items-center gap-2">
                <div
                  className="flex-1 flex items-center rounded-full px-4 h-11 border transition focus-within:shadow-sm"
                  style={{ background: "#fff", borderColor: P.almondLight }}
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="h-4 w-4 me-2"
                    fill="none"
                    stroke={P.muted}
                    strokeWidth="1.7"
                  >
                    <rect x="3" y="5" width="18" height="14" rx="2" />
                    <path d="m3 7 9 6 9-6" />
                  </svg>
                  <input
                    type="email"
                    placeholder="ایمیل شما…"
                    className="flex-1 bg-transparent outline-none text-sm"
                    style={{ color: P.ink }}
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-full px-5 h-11 text-sm font-bold text-white whitespace-nowrap shadow-sm hover:opacity-90 transition"
                  style={{ background: P.pistachio }}
                >
                  عضویت
                </button>
              </form>
            </div>
          </div>

          {/* دو ستون لینک‌ها - در موبایل کنار هم */}
          <div className="md:col-span-2 lg:col-span-4 grid grid-cols-2 gap-6 lg:gap-8">
            {/* دسترسی سریع */}
            <div>
              <h3 className="font-extrabold mb-4 text-sm" style={{ color: P.ink }}>
                دسترسی سریع
              </h3>
              <ul className="space-y-2.5 text-sm">
                {QUICK_LINKS.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      className="inline-flex items-center gap-2 transition hover:text-[#4f6b22]"
                      style={{ color: P.muted }}
                    >
                      <span
                        className="h-1.5 w-1.5 rounded-full shrink-0"
                        style={{ background: P.almond }}
                      />
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* خدمات مشتریان */}
            <div>
              <h3 className="font-extrabold mb-4 text-sm" style={{ color: P.ink }}>
                خدمات مشتریان
              </h3>
              <ul className="space-y-2.5 text-sm" style={{ color: P.muted }}>
                {SERVICES.map((s) => (
                  <li key={s} className="flex items-start gap-2">
                    <svg
                      viewBox="0 0 24 24"
                      className="h-4 w-4 mt-0.5 shrink-0"
                      fill="none"
                      stroke={P.pistachio}
                      strokeWidth="2.2"
                    >
                      <path d="m5 12 4 4 10-10" />
                    </svg>
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* تماس + سوشال + اینماد */}
          <div className="md:col-span-2 lg:col-span-3">
            <h3 className="font-extrabold mb-4 text-sm" style={{ color: P.ink }}>
              تماس با ما
            </h3>
            <ul className="space-y-3 text-sm" style={{ color: P.muted }}>
              <li className="flex items-center gap-3">
                <span
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-full"
                  style={{ background: P.pistachioSoft, color: P.pistachioDark }}
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" />
                  </svg>
                </span>
                <a href="tel:02100000000" className="hover:opacity-80 transition" dir="ltr">
                  {toFaDigits("021-00000000")}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <span
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-full"
                  style={{ background: "#fbeed6", color: "#a6791f" }}
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <rect x="3" y="5" width="18" height="14" rx="2" />
                    <path d="m3 7 9 6 9-6" />
                  </svg>
                </span>
                <a href="mailto:support@danehland.ir" className="hover:opacity-80 transition" dir="ltr">
                  support@danehland.ir
                </a>
              </li>
              <li className="flex items-start gap-3">
                <span
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-full"
                  style={{ background: "#f6e7d6", color: "#9a6b2a" }}
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11Z" />
                    <circle cx="12" cy="10" r="2.5" />
                  </svg>
                </span>
                <span className="pt-1.5">تهران، خیابان ولیعصر</span>
              </li>
            </ul>

            {/* سوشال + اینماد کنار هم */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <div className="flex gap-2.5">
                {SOCIALS.map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    aria-label={s.label}
                    className="grid h-10 w-10 place-items-center rounded-full transition hover:-translate-y-0.5"
                    style={{
                      background: "#fff",
                      color: P.pistachioDark,
                      border: `1px solid ${P.almondLight}`,
                      boxShadow: "0 1px 2px rgba(0,0,0,0.03)",
                    }}
                  >
                    {s.icon}
                  </a>
                ))}
              </div>

              {/*
                بج اینماد — آیکون سپر به‌عنوان placeholder.
                برای نسخه‌ی رسمی، کد اسکریپت/تصویر اینماد را از
                پنل enamad.ir بگیرید و به‌جای این <a> قرار دهید:
                <a referrerPolicy="origin" target="_blank"
                   href="https://trustseal.enamad.ir/?id=XXXXX&Code=YYYY">
                  <img referrerPolicy="origin"
                       src="https://trustseal.enamad.ir/logo.aspx?id=XXXXX&Code=YYYY"
                       alt="نماد اعتماد الکترونیکی" style={{ height: 60 }} />
                </a>
              */}
              <a
                href="https://trustseal.enamad.ir"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="نماد اعتماد الکترونیکی"
                className="inline-flex items-center gap-2.5 rounded-2xl px-3 py-2 transition hover:shadow-md"
                style={{
                  background: "#fff",
                  border: `1px solid ${P.almondLight}`,
                  boxShadow: "0 1px 2px rgba(0,0,0,0.03)",
                }}
              >
                <span
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-xl"
                  style={{ background: P.pistachioSoft }}
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="h-6 w-6"
                    fill="none"
                    stroke={P.pistachioDark}
                    strokeWidth="1.8"
                    strokeLinejoin="round"
                  >
                    <path d="M12 3l7 3v5c0 4.2-3 7.4-7 8.6C8 18.4 5 15.2 5 11V6l7-3Z" />
                    <path d="m9 12 2 2 4-4" />
                  </svg>
                </span>
                <span className="text-[11px] leading-tight">
                  <span className="block font-extrabold" style={{ color: P.ink }}>
                    نماد اعتماد
                  </span>
                  <span className="block" style={{ color: P.muted }}>
                    الکترونیکی
                  </span>
                </span>
              </a>
            </div>
          </div>
        </div>

        {/* کپی‌رایت */}
        <div
          className="relative z-10 border-t"
          style={{ borderColor: P.almondLight, background: "rgba(253,250,243,0.55)" }}
        >
          <div
            className="shell py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs"
            style={{ color: P.muted }}
          >
            <p>
              © {toFaDigits(new Date().getFullYear())} دانه لند · تمامی حقوق محفوظ است.
            </p>
            <p className="inline-flex items-center gap-1.5">
              طراحی با
              <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill={P.pistachio} stroke="none">
                <path d="M12 21c-5-2-8-6.2-8-11 0-3 2-5 5-5 3 0 5 2.2 5 5v11Z" />
              </svg>
              در دانه لند
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}