import CartView from "@/components/CartView";

export const metadata = {
  title: "سبد خرید",
  description: "سبد خرید شما در فروشگاه دانه لند.",
};

export default function CartPage() {
  return (
    <div className="shell py-8">
      <h1 className="text-2xl sm:text-3xl font-extrabold mb-6">سبد خرید</h1>
      <CartView />
    </div>
  );
}
