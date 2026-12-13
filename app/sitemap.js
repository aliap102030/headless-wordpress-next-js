import { getProducts, getPosts } from "@/lib/wp-api";

const BASE = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export default async function sitemap() {
  const [products, posts] = await Promise.all([getProducts(), getPosts()]);

  const staticPages = ["", "/products", "/blog", "/about", "/contact"].map((p) => ({
    url: `${BASE}${p}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: p === "" ? 1 : 0.8,
  }));

  return [
    ...staticPages,
    ...products.map((p) => ({
      url: `${BASE}/products/${p.databaseId}`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.7,
    })),
    ...posts.map((p) => ({
      url: `${BASE}/blog/${p.databaseId}`,
      lastModified: p.date ? new Date(p.date) : new Date(),
      changeFrequency: "monthly",
      priority: 0.6,
    })),
  ];
}
