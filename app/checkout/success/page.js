import { Suspense } from "react";
import PaymentResult from "@/components/PaymentResult";

export const metadata = {
  title: "نتیجه پرداخت",
  description: "نتیجه پرداخت سفارش در فروشگاه دانه لند.",
};

export default function PaymentSuccessPage() {
  return (
    <div className="shell py-10">
      <Suspense fallback={<p className="text-sm text-ink-soft">در حال بارگذاری…</p>}>
        <PaymentResult />
      </Suspense>
    </div>
  );
}
