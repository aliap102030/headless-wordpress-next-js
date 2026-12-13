import Link from "next/link";

export const metadata = {
  title: "درباره ما",
  description:
    "دانه لند فروشگاه اینترنتی آجیل، خشکبار و دانه با تکیه بر کیفیت، تازگی و اعتماد مشتری.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <div className="shell py-10 max-w-4xl">
      <h1 className="text-2xl sm:text-3xl font-extrabold">درباره دانه لند</h1>
      <p className="mt-4 text-ink-soft leading-8">
        دانه لند با هدف عرضه آجیل، خشکبار و دانه‌های مرغوب کار خود را آغاز کرد. ما
        محصولات را از تأمین‌کنندگان شناخته‌شده تهیه می‌کنیم و پیش از بسته‌بندی، کیفیت و
        تازگی آن‌ها را بررسی می‌کنیم.
      </p>

      <div className="mt-8 grid sm:grid-cols-3 gap-4">
        {[
          { t: "کیفیت", d: "انتخاب محصول تازه و درجه یک" },
          { t: "اعتماد", d: "قیمت شفاف و بدون واسطه" },
          { t: "سرعت", d: "ارسال سریع به سراسر ایران" },
        ].map((x) => (
          <div key={x.t} className="rounded-2xl bg-white border border-sand p-5">
            <p className="font-extrabold text-brand-dark">{x.t}</p>
            <p className="mt-1 text-sm text-ink-soft leading-6">{x.d}</p>
          </div>
        ))}
      </div>

      <h2 className="mt-10 text-xl font-extrabold">بسته‌بندی و ارسال</h2>
      <p className="mt-3 text-ink-soft leading-8">
        همه محصولات در بسته‌بندی بهداشتی و مقاوم ارسال می‌شوند. سفارش‌های داخل تهران در
        کمتر از ۲۴ ساعت و سفارش‌های شهرستان با پست پیشتاز یا تیپاکس فرستاده می‌شوند.
      </p>

      <h2 className="mt-8 text-xl font-extrabold">ضمانت بازگشت</h2>
      <p className="mt-3 text-ink-soft leading-8">
        اگر از کیفیت محصول راضی نبودید، تا هفت روز پس از دریافت سفارش می‌توانید با
        پشتیبانی تماس بگیرید.
      </p>

      <Link
        href="/products"
        className="mt-8 inline-block rounded-xl bg-brand px-6 py-3 font-semibold text-cream hover:bg-brand-dark transition"
      >
        مشاهده محصولات
      </Link>
    </div>
  );
}
