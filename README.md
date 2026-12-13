# 🚀 Headless WordPress + Next.js (REST API)

یک وب‌سایت مدرن و فوق‌سریع که از **وردپرس به‌صورت Headless** (فقط به‌عنوان بک‌اند و منبع محتوا) و **Next.js** (به‌عنوان فرانت‌اند) ساخته شده است. ارتباط بین فرانت‌اند و بک‌اند از طریق **WordPress REST API** برقرار می‌شود.

این معماری به شما امکان می‌دهد محتوا را در پنل آشنای وردپرس مدیریت کنید، در حالی که سایت با عملکرد، امنیت و SEO فوق‌العاده در Next.js رندر می‌شود.

---

## ✨ ویژگی‌ها

- ⚡ رندر سمت سرور (SSR) و تولید استاتیک (SSG) با Next.js
- 🔌 اتصال به محتوا از طریق **WordPress REST API** (`/wp-json/wp/v2/...`)
- 🔍 بهینه‌سازی کامل برای SEO (متادیتای پویا، Open Graph، Sitemap)
- 🖼️ بهینه‌سازی خودکار تصاویر با `next/image`
- 🎨 استایل مدرن و واکنش‌گرا
- 🚀 دیپلوی آسان روی Vercel
- 🔒 استفاده از متغیرهای محیطی برای امنیت
- ♻️ استفاده از ISR برای به‌روزرسانی خودکار محتوا

---

## 🛠️ تکنولوژی‌ها

| لایه | تکنولوژی |
|------|----------|
| فرانت‌اند | [Next.js](https://nextjs.org) (App Router) |
| بک‌اند / CMS | [WordPress](https://wordpress.org) به‌صورت Headless |
| روش اتصال | **WordPress REST API** |
| زبان | JavaScript / TypeScript |
| استایل | Tailwind CSS |
| دیپلوی | [Vercel](https://vercel.com) |

---

## 📋 پیش‌نیازها

- Node.js نسخه‌ی `18.17` یا بالاتر
- npm یا yarn یا pnpm یا bun
- یک نصب وردپرس (محلی یا آنلاین) که **REST API** آن فعال باشد
- (اختیاری) SSL روی دامنه‌ی وردپرس برای امنیت بیشتر

---

## ⚙️ نصب و راه‌اندازی

### ۱. کلون کردن پروژه

```bash
git clone https://github.com/aliap102030/headless-wordpress-next-js.git
cd headless-wordpress-next-js
