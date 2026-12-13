import CheckoutView from "@/components/CheckoutView";

export const metadata = {
  title: "تسویه حساب",
  description: "ثبت سفارش و پرداخت در فروشگاه دانه لند.",
};

export default function CheckoutPage() {
  return (
    <div className="shell py-8">
      <h1 className="text-2xl sm:text-3xl font-extrabold mb-6">تسویه حساب</h1>
      <CheckoutView />
    </div>
  );
}
