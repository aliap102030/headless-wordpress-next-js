import { Vazirmatn } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/lib/cart";
import { AuthProvider } from "@/components/AuthProvider";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { getProductCategories } from "@/lib/wp-api";
import { wpRest } from "@/lib/wp-rest";

const vazir = Vazirmatn({
  subsets: ["arabic", "latin"],
  variable: "--font-vazir",
  display: "swap",
});

export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: {
    default: "دانه لند | فروشگاه آجیل، خشکبار و دانه",
    template: "%s | دانه لند",
  },
  description:
    "دانه لند فروشگاه اینترنتی آجیل، خشکبار، دانه و سوغات است. خرید آنلاین با ضمانت اصالت، بسته‌بندی بهداشتی و ارسال سریع به سراسر ایران.",
  keywords: ["آجیل", "خشکبار", "دانه", "خرید آجیل آنلاین", "دانه لند"],
  openGraph: {
    type: "website",
    locale: "fa_IR",
    siteName: "دانه لند",
    title: "دانه لند | فروشگاه آجیل و خشکبار",
  },
};

export default async function RootLayout({ children }) {
  const categories = await getProductCategories();
  const brandingResult = await wpRest("/branding", { revalidate: 300 });
  const branding = brandingResult.ok ? brandingResult.data || {} : {};
  const logoUrl = branding.logo || null;
  const faviconUrl = branding.favicon || null;

  return (
    <html lang="fa" dir="rtl" data-scroll-behavior="smooth" className={`${vazir.variable} h-full`}>
      <head>
        {faviconUrl && <link rel="icon" href={faviconUrl} />}
        {/* اتصال زودتر به سرور نقشه، بارگذاری کاشی‌ها را سریع‌تر می‌کند */}
        <link rel="preconnect" href="https://static.neshan.org" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://api.neshan.org" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://static.neshan.org" />
        <link rel="dns-prefetch" href="https://api.neshan.org" />
      </head>
      <body className="min-h-full flex flex-col font-sans">
        <AuthProvider>
          <CartProvider>
            <Header categories={categories} logoUrl={logoUrl} />
            <main className="flex-1">{children}</main>
            <Footer logoUrl={logoUrl} />
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
