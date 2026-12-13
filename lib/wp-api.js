// ارتباط با REST API وردپرس و ووکامرس (بدون GraphQL)
const WP_BASE = (
  process.env.WP_API_URL ||
  process.env.NEXT_PUBLIC_WP_URL ||
  "http://localhost:8081/backshop"
).replace(/\/+$/, "");

const WP_JSON = `${WP_BASE}/wp-json`;
const STORE = `${WP_JSON}/wc/store/v1`;
const DANEHLAND = `${WP_JSON}/danehland/v1`;

// پاسخ‌های REST وردپرس گاهی با هشدار PHP شروع می‌شوند؛ از اولین { یا [ به بعد JSON است
function parseJson(text) {
  const start = text.search(/[{\[]/);
  if (start < 0) return null;
  try {
    return JSON.parse(text.slice(start));
  } catch (error) {
    console.error("WP JSON parse failed:", error.message);
    return null;
  }
}

async function restGet(url) {
  try {
    const response = await fetch(url, {
      headers: { Accept: "application/json" },
      next: { revalidate: 60 },
    });

    const text = await response.text();

    if (!response.ok) {
      console.error("WP REST error:", response.status, url);
      return null;
    }

    return parseJson(text);
  } catch (error) {
    console.error("WP connection failed:", error.message);
    return null;
  }
}

// --------------------------------------------
// قیمت
// --------------------------------------------
function priceFromAmount(amount, prices) {
  if (amount === null || amount === undefined || amount === "") return "";
  const value = Number(amount);
  if (!Number.isFinite(value)) return "";

  const symbol = decodeEntities(prices?.currency_symbol || "").trim();
  return `${symbol ? `${symbol} ` : ""}${formatNumber(value)}`;
}

// مبلغ Store API در واحد خرد است؛ با currency_minor_unit به واحد اصلی تبدیل می‌شود
function moneyText(prices, key) {
  if (!prices) return "";
  const raw = prices[key];
  if (raw === null || raw === undefined || raw === "") return "";

  const minor = Number(prices.currency_minor_unit) || 0;
  return priceFromAmount(Number(raw) / 10 ** minor, prices);
}

function stockStatusOf(item) {
  if (!item?.is_in_stock) return "OUT_OF_STOCK";
  if (item.is_on_backorder) return "ON_BACKORDER";
  return "IN_STOCK";
}

function imageOf(images) {
  const image = Array.isArray(images) ? images[0] : null;
  if (!image?.src) return null;
  return { sourceUrl: image.src, altText: image.alt || "" };
}

// --------------------------------------------
// محصولات
// --------------------------------------------
function mapAttributes(attributes, extras) {
  return (attributes || []).map((attribute) => {
    const terms = Array.isArray(attribute.terms) ? attribute.terms : [];
    const images =
      attribute.taxonomy && extras?.termImages
        ? extras.termImages[attribute.taxonomy]
        : null;

    return {
      name: attribute.name,
      label: attribute.name,
      variation: Boolean(attribute.has_variations),
      visible: true,
      options: terms.map((term) => term.slug),
      termImages: images
        ? Object.keys(images).map((slug) => ({
            slug,
            name: images[slug]?.name || slug,
            imageUrl: images[slug]?.imageUrl || null,
          }))
        : [],
    };
  });
}

function mapVariation(variation, prices, extras) {
  return {
    id: `variation-${variation.id}`,
    databaseId: variation.id,
    name: variation.name || "",
    price: priceFromAmount(variation.price, prices),
    regularPrice: priceFromAmount(variation.regularPrice, prices),
    salePrice:
      variation.salePrice === null || variation.salePrice === undefined
        ? ""
        : priceFromAmount(variation.salePrice, prices),
    stockStatus: variation.stockStatus || "IN_STOCK",
    sku: variation.sku || "",
    image: null,
    ownImageUrl: extras?.variationImages?.[variation.id] || null,
    attributes: {
      nodes: (variation.attributes || []).map((attribute) => ({
        name: attribute.name,
        label: attribute.name,
        value: attribute.value ?? "",
      })),
    },
  };
}

function mapProduct(product, extras = {}) {
  if (!product?.id) return null;

  const prices = product.prices || {};
  const type = product.type === "variable" ? "VariableProduct" : "SimpleProduct";

  return {
    __typename: type,
    id: `product-${product.id}`,
    databaseId: product.id,
    name: decodeEntities(product.name),
    slug: product.slug,
    link: product.permalink || "",
    description: product.description || "",
    shortDescription: product.short_description || "",
    image: imageOf(product.images),
    galleryImages: {
      nodes: (product.images || []).map((image) => ({
        sourceUrl: image.src,
        altText: image.alt || "",
      })),
    },
    productCategories: {
      nodes: (product.categories || []).map((category) => ({
        name: decodeEntities(category.name),
        slug: category.slug,
      })),
    },
    stockStatus: stockStatusOf(product),
    price: moneyText(prices, "price"),
    regularPrice: moneyText(prices, "regular_price"),
    salePrice: product.on_sale ? moneyText(prices, "sale_price") : "",
    sku: product.sku || "",
    averageRating: Number(product.average_rating) || 0,
    reviewCount: Number(product.review_count) || 0,
    attributes: { nodes: mapAttributes(product.attributes, extras) },
    variations: {
      nodes: (extras.variations || []).map((variation) =>
        mapVariation(variation, prices, extras)
      ),
    },
  };
}

export async function getProducts() {
  const products = await restGet(
    `${STORE}/products?per_page=100&orderby=date&order=desc`
  );

  if (!Array.isArray(products)) return [];
  return products.map((product) => mapProduct(product)).filter(Boolean);
}

// لیست محصولات با فیلتر دسته، جستجو و ترتیب
export async function getProductList({ category, search, sort } = {}) {
  let products = await getProducts();

  if (category) {
    products = products.filter((p) =>
      p.productCategories.nodes.some((c) => c.slug === category)
    );
  }

  if (search) {
    const q = search.trim().toLowerCase();
    products = products.filter((p) => p.name.toLowerCase().includes(q));
  }

  if (sort === "price-asc") {
    products.sort((a, b) => priceToNumber(a.price) - priceToNumber(b.price));
  } else if (sort === "price-desc") {
    products.sort((a, b) => priceToNumber(b.price) - priceToNumber(a.price));
  } else if (sort === "name") {
    products.sort((a, b) => a.name.localeCompare(b.name, "fa"));
  }

  return products;
}

export async function getProduct(databaseId) {
  const id = Number(databaseId);
  if (!Number.isFinite(id) || id <= 0) return null;

  const product = await restGet(`${STORE}/products/${id}`);
  if (!product?.id) return null;

  // ویژگی‌ها، تصویر مقدارها و جزئیات متغیرها
  const extras = (await restGet(`${DANEHLAND}/product-extras/${id}`)) || {};

  return mapProduct(product, extras);
}

// --------------------------------------------
// دسته‌بندی محصولات
// --------------------------------------------
export async function getProductCategories() {
  const categories = await restGet(
    `${STORE}/products/categories?per_page=100&orderby=name&order=asc`
  );

  if (!Array.isArray(categories)) return [];

  // دسته‌های خالی را نشان نده
  return categories
    .filter((category) => Number(category.count) > 0)
    .map((category) => ({
      id: `category-${category.id}`,
      name: decodeEntities(category.name),
      slug: category.slug,
      count: Number(category.count) || 0,
      image: category.image?.src
        ? {
            sourceUrl: category.image.src,
            altText: category.image.alt || decodeEntities(category.name),
          }
        : null,
    }));
}

// --------------------------------------------
// نوشته‌های بلاگ
// --------------------------------------------
function mapPost(post) {
  if (!post?.id) return null;

  const media = post._embedded?.["wp:featuredmedia"]?.[0];
  const terms = (post._embedded?.["wp:term"] || [])
    .flat()
    .filter((term) => term && term.taxonomy === "category");

  return {
    id: `post-${post.id}`,
    databaseId: post.id,
    title: decodeEntities(stripHtml(post.title?.rendered || "")),
    slug: post.slug,
    link: post.link || "",
    content: post.content?.rendered || "",
    excerpt: post.excerpt?.rendered || "",
    date: post.date || "",
    featuredImage: media
      ? {
          node: {
            sourceUrl: media.source_url,
            altText: media.alt_text || "",
          },
        }
      : null,
    categories: {
      nodes: terms.map((term) => ({
        name: decodeEntities(term.name),
        slug: term.slug,
      })),
    },
  };
}

export async function getPosts() {
  const posts = await restGet(`${WP_JSON}/wp/v2/posts?per_page=12&_embed=1`);

  if (!Array.isArray(posts)) return [];
  return posts.map(mapPost).filter(Boolean);
}

export async function getPost(databaseId) {
  const id = Number(databaseId);
  if (!Number.isFinite(id) || id <= 0) return null;

  const post = await restGet(`${WP_JSON}/wp/v2/posts/${id}?_embed=1`);
  return mapPost(post);
}

// --------------------------------------------
// توابع کمکی
// --------------------------------------------
export function translateStockStatus(status) {
  const map = {
    IN_STOCK: "موجود",
    OUT_OF_STOCK: "ناموجود",
    ON_BACKORDER: "پیش‌خرید",
  };
  return map[status] || "نامشخص";
}

export function stripHtml(html) {
  if (!html) return "";
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// کدهای HTML مثل &nbsp; را به متن ساده تبدیل می‌کند
export function decodeEntities(value) {
  if (!value) return "";
  return String(value)
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&times;/gi, "×")
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/\s+/g, " ")
    .trim();
}

// نماد پول را از اول قیمت به آخر آن می‌برد
export function moveCurrencyToEnd(value) {
  const text = String(value || "");
  return text
    .split(/\s+-\s+/)
    .map((part) => {
      const match = part.match(/^([^\d۰-۹]+?)\s+([\d۰-۹].*)$/);
      if (!match) return part.trim();
      return `${match[2]} ${match[1].trim()}`;
    })
    .join(" - ");
}

// متن قیمت آماده نمایش: ارقام فارسی (نماد پول سمت چپ عدد می‌ماند)
export function priceText(value) {
  return toFaDigits(decodeEntities(value));
}

// «﷼1.000.000» → 1000000
export function priceToNumber(price) {
  if (!price) return 0;
  const latin = String(price)
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
  const digits = latin.replace(/\D/g, "");
  return digits ? Number(digits) : 0;
}

// ارقام لاتین را به فارسی تبدیل می‌کند
export function toFaDigits(value) {
  if (value === null || value === undefined) return value;
  return String(value).replace(/[0-9]/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);
}

// عدد را با جداکننده هزارگان و ارقام فارسی نشان بده
export function formatNumber(value) {
  return toFaDigits(Number(value || 0).toLocaleString("fa-IR"));
}

// قیمت را با واحد پول ووکامرس نگه می‌دارد
export function priceLabel(product) {
  return priceText(product?.price || product?.regularPrice) || "استعلام قیمت";
}

export function faDate(iso) {
  if (!iso) return "";
  try {
    return new Intl.DateTimeFormat("fa-IR", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}
