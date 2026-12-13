import Link from "next/link";

export default function NotFound() {
  return (
    <div className="shell py-20 text-center">
      <p className="text-6xl font-extrabold text-brand">۴۰۴</p>
      <h1 className="mt-3 text-xl font-extrabold">صفحه پیدا نشد</h1>
      <p className="mt-2 text-sm text-ink-soft">
        آدرس اشتباه است یا این صفحه حذف شده است.
      </p>
      <Link
        href="/"
        className="mt-6 inline-block rounded-xl bg-brand px-6 py-3 font-semibold text-cream hover:bg-brand-dark transition"
      >
        بازگشت به خانه
      </Link>
    </div>
  );
}
