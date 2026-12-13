// خواندن داده سئوی رنک‌مث از REST API وردپرس
const SITE = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

const WP_ORIGIN = (
  process.env.WP_API_URL ||
  process.env.NEXT_PUBLIC_WP_URL ||
  "http://localhost:8081/backshop"
).replace(/\/+$/, "");

const WP_JSON = `${WP_ORIGIN}/wp-json`;

async function fetchSeo(kind, id) {
  const url = `${WP_JSON}/danehland/v1/seo?type=${encodeURIComponent(kind)}&id=${encodeURIComponent(id)}`;

  try {
    const response = await fetch(url, {
      headers: { Accept: "application/json" },
      next: { revalidate: 60 },
    });

    const text = await response.text();

    if (!response.ok) {
      console.error("WP SEO error:", response.status);
      return null;
    }

    // پاسخ REST ممکن است با هشدار PHP شروع شود
    const start = text.search(/[{\[]/);
    if (start < 0) return null;

    return JSON.parse(text.slice(start));
  } catch (error) {
    console.error("WP SEO failed:", error.message);
    return null;
  }
}

// kind: "product" | "post"
export async function getSeo(kind, databaseId) {
  const seo = await fetchSeo(kind, databaseId);
  if (!seo) return null;

  const openGraph = seo.openGraph || {};
  const twitter = openGraph.twitterMeta || {};

  return {
    title: seo.title || "",
    description: seo.description || "",
    canonicalUrl: seo.canonicalUrl || "",
    robots: Array.isArray(seo.robots) ? seo.robots : [],
    focusKeywords: Array.isArray(seo.focusKeywords) ? seo.focusKeywords : [],
    jsonLd: seo.jsonLd ? { raw: seo.jsonLd } : null,
    openGraph: {
      title: openGraph.title || "",
      description: openGraph.description || "",
      url: openGraph.url || "",
      siteName: openGraph.siteName || "دانه لند",
      type: openGraph.type || "website",
      twitterMeta: {
        card: twitter.card || "summary_large_image",
        title: twitter.title || "",
        description: twitter.description || "",
      },
    },
  };
}

// ساخت آبجکت metadata نکست از داده رنک‌مث
export function buildMetadata(seo, options = {}) {
  const path = options.path || "/";
  const url = `${SITE}${path}`;

  const title = seo?.title || options.title || "دانه لند";
  const description = seo?.description || options.description || "";

  const robots = seo?.robots || [];
  const noindex = robots.includes("noindex");
  const nofollow = robots.includes("nofollow");

  const og = seo?.openGraph || {};
  const twitter = og.twitterMeta || {};
  const images = options.image ? [options.image] : [];

  const ogType = og.type === "product" ? "website" : og.type || "website";

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    keywords: seo?.focusKeywords?.length ? seo.focusKeywords : options.keywords,
    robots: {
      index: !noindex,
      follow: !nofollow,
      googleBot: {
        index: !noindex,
        follow: !nofollow,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    openGraph: {
      title: og.title || title,
      description: og.description || description,
      url,
      siteName: "دانه لند",
      locale: "fa_IR",
      type: ogType,
      images,
    },
    twitter: {
      card: "summary_large_image",
      title: twitter.title || og.title || title,
      description: twitter.description || og.description || description,
      images,
    },
  };
}

// اسکیمای رنک‌مث را آماده کن و آدرس‌های وردپرس را با آدرس فرانت جایگزین کن
export function buildJsonLd(seo, options = {}) {
  const raw = seo?.jsonLd?.raw;
  if (!raw) return null;

  let text = String(raw)
    .replace(/<script[^>]*>/gi, "")
    .replace(/<\/script>/gi, "")
    .trim();

  if (!text) return null;

  const url = `${SITE}${options.path || "/"}`;

  if (seo.canonicalUrl) text = text.split(seo.canonicalUrl).join(url);
  if (seo.openGraph?.url) text = text.split(seo.openGraph.url).join(url);
  text = text.split(WP_ORIGIN).join(SITE);

  // تصویر و فایل‌های وردپرس باید از خود وردپرس بارگذاری شوند
  text = text.split(`${SITE}/wp-content`).join(`${WP_ORIGIN}/wp-content`);
  text = text.split(`${SITE}/wp-includes`).join(`${WP_ORIGIN}/wp-includes`);

  try {
    JSON.parse(text);
    return text;
  } catch {
    return null;
  }
}
