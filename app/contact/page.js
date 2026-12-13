import ContactForm from "@/components/ContactForm";

export const metadata = {
  title: "تماس با ما",
  description: "راه‌های تماس با فروشگاه دانه لند: تلفن، ایمیل و فرم پیام.",
  alternates: { canonical: "/contact" },
};

const ITEMS = [
  { t: "تلفن", v: "۰۲۱-۰۰۰۰۰۰۰۰", d: "همه روزه ۹ تا ۲۱" },
  { t: "موبایل و واتساپ", v: "۰۹۱۲۰۰۰۰۰۰۰", d: "پیگیری سفارش" },
  { t: "ایمیل", v: "support@danehland.ir", d: "پاسخ تا ۲۴ ساعت" },
  { t: "نشانی", v: "تهران، خیابان ولیعصر", d: "شنبه تا پنجشنبه ۹ تا ۱۸" },
];

export default function ContactPage() {
  return (
    <div className="shell py-10">
      <h1 className="text-2xl sm:text-3xl font-extrabold">تماس با ما</h1>
      <p className="text-sm text-ink-soft mt-1 mb-6">
        سؤال یا سفارش خاصی دارید؟ با ما در ارتباط باشید.
      </p>

      <div className="grid lg:grid-cols-[320px_1fr] gap-6 items-start">
        <div className="grid sm:grid-cols-2 lg:grid-cols-1 gap-3">
          {ITEMS.map((i) => (
            <div key={i.t} className="rounded-2xl bg-white border border-sand p-4">
              <p className="text-xs text-ink-soft">{i.t}</p>
              <p className="mt-1 font-bold text-sm">{i.v}</p>
              <p className="text-[11px] text-ink-soft mt-1">{i.d}</p>
            </div>
          ))}
        </div>
        <ContactForm />
      </div>
    </div>
  );
}
