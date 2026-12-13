"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import ProductGallery from "./ProductGallery";
import { useCart } from "@/lib/cart";
import {
  formatNumber,
  priceLabel,
  priceText,
  priceToNumber,
  toFaDigits,
  translateStockStatus,
} from "@/lib/wp-api";

// درگاه‌های اقساطی؛ فقط درگاه‌هایی نمایش داده می‌شوند که افزونه‌شان در ووکامرس فعال است
const INSTALLMENT_GATEWAYS = [
  {
    key: "snapppay",
    name: "اسنپ‌پی",
    note: "۴ قسط ماهانه، بدون سود و ضامن",
    image: "/payments/snapppay.webp",
    match: /snapp/i,
  },
  {
    key: "torobpay",
    name: "ترب‌پی",
    note: "۴ قسط ماهانه، بدون کارمزد",
    image: "/payments/torobpay.webp",
    match: /torob/i,
  },
  {
    key: "digipay",
    name: "دیجی‌پی",
    note: "۴ قسط ماهانه",
    image: "/payments/digipay.webp",
    match: /digipay|wc_?digi/i,
  },
];

// مبلغ هر قسط بر اساس قیمت واحد محصول و درگاه‌های فعال
function installmentFor(value, priceTextValue, enabledKeys = []) {
  const amount = priceToNumber(value);
  if (!amount) return null;

  const active = INSTALLMENT_GATEWAYS.filter((gateway) =>
    enabledKeys.includes(gateway.key)
  );

  if (active.length === 0) return null;

  const currency = (String(priceTextValue || "").match(/[^\d۰-۹.,٬،\s\u00a0-]+/g) || [])
    .join("")
    .trim();

  return {
    perInstallment: `${formatNumber(Math.round(amount / 4))}${currency ? ` ${currency}` : ""}`,
    gateways: active,
  };
}

// ووکامرس نام و مقدار ویژگی‌ها را به صورت URL-encoded می‌فرستد
function decode(value) {
  if (typeof value !== "string") return value ?? "";
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function pretty(value) {
  return toFaDigits(
    decode(value).replace(/-/g, " ").replace(/%20/g, " ").trim()
  );
}

function ScaleIcon() {
  return (
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.4" className="h-full w-full">
      <path d="M10 15h28l-4 11H14L10 15Z" strokeLinejoin="round" />
      <path d="M23 26h2v4h-2z" />
      <path d="M15 40h18l3-10H12l3 10Z" strokeLinejoin="round" />
      <circle cx="24" cy="35" r="5" />
      <path d="M24 35l2.5-3" strokeLinecap="round" />
    </svg>
  );
}

function Stars({ value = 0 }) {
  return (
    <span className="inline-flex items-center gap-0.5 text-brand" aria-label={`امتیاز ${value}`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <svg
          key={i}
          viewBox="0 0 20 20"
          className={`h-3.5 w-3.5 ${i <= Math.round(value) ? "fill-brand" : "fill-sand"}`}
        >
          <path d="M10 1.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L1.6 7.7l5.8-.8L10 1.6z" />
        </svg>
      ))}
    </span>
  );
}

export default function ProductHero({ product }) {
  const { add } = useCart();

  const variations = product.variations?.nodes ?? [];
  const isVariable = variations.length > 0;
  const variationAttrs = useMemo(
    () => (product.attributes?.nodes ?? []).filter((a) => a.variation),
    [product.attributes]
  );

  const varAttrs = (variation) => {
    const map = {};
    (variation.attributes?.nodes ?? []).forEach((a) => {
      map[decode(a.name)] = decode(a.value);
    });
    return map;
  };

  const [chosen, setChosen] = useState(() => {
    const first =
      variations.find((v) => v.stockStatus !== "OUT_OF_STOCK") || variations[0];
    return first ? varAttrs(first) : {};
  });
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  // فقط درگاه‌های اقساطی که افزونه‌شان در ووکامرس فعال است
  const [enabledGateways, setEnabledGateways] = useState(null);

  useEffect(() => {
    let alive = true;
    fetch("/api/payment-methods")
      .then((res) => res.json())
      .then((data) => {
        if (!alive) return;
        const ids = (data?.methods ?? []).map((m) => String(m.id || ""));
        setEnabledGateways(
          INSTALLMENT_GATEWAYS.filter((gateway) =>
            ids.some((id) => gateway.match.test(id))
          ).map((gateway) => gateway.key)
        );
      })
      .catch(() => {
        if (alive) setEnabledGateways([]);
      });
    return () => {
      alive = false;
    };
  }, []);

  const attrNames = variationAttrs.map((a) => decode(a.name));

  const selectedVariation = isVariable
    ? variations.find((v) => {
        const attrs = varAttrs(v);
        return attrNames.every((name) => attrs[name] === chosen[name]);
      })
    : null;

  // گزینه‌های هر ویژگی + تصویر و موجودی
  const groups = variationAttrs.map((attr) => {
    const name = decode(attr.name);
    const labels = new Set((attr.options || []).map(decode));
    variations.forEach((v) => {
      const value = varAttrs(v)[name];
      if (value) labels.add(value);
    });

    // تصویرهایی که در وردپرس برای هر مقدار ویژگی گذاشته شده‌اند
    const termImages = {};
    (attr.termImages || []).forEach((term) => {
      if (term?.imageUrl) termImages[decode(term.slug)] = term.imageUrl;
    });

    return {
      name,
      label: attr.label || pretty(attr.name),
      isWeight: /وزن|weight/i.test(`${attr.label} ${attr.name}`),
      options: [...labels].map((value) => {
        const match = variations.find((v) => varAttrs(v)[name] === value);
        return {
          value,
          label: pretty(value),
          price: priceText(match?.price),
          image: match?.ownImageUrl || null,
          termImage: termImages[value] || null,
          outOfStock: match?.stockStatus === "OUT_OF_STOCK",
        };
      }),
    };
  });

  // ویژگی‌های غیرمتغیر و قابل نمایش (مثل جنس یا توضیح بسته‌بندی)
  const infoAttrs = (product.attributes?.nodes ?? []).filter(
    (a) => !a.variation && a.visible && a.options?.length > 0
  );

  // تصویر مقدار انتخاب‌شده از وردپرس (اگر تصویر متغیر خالی باشد)
  const selectedTermImage = groups.reduce((found, group) => {
    if (found) return found;
    const option = group.options.find((o) => o.value === chosen[group.name]);
    return option?.termImage || null;
  }, null);

  const selectedImage =
    (selectedVariation?.ownImageUrl
      ? { sourceUrl: selectedVariation.ownImageUrl }
      : null) ||
    (selectedTermImage ? { sourceUrl: selectedTermImage } : null) ||
    product.image;
  const outOfStock =
    (selectedVariation?.stockStatus || product.stockStatus) === "OUT_OF_STOCK";
  const price = priceText(selectedVariation?.price) || priceLabel(product);
  const regularPrice = priceText(
    selectedVariation?.regularPrice || product.regularPrice
  );
  const salePrice = selectedVariation?.salePrice;
  const sale = Boolean(salePrice) && salePrice !== selectedVariation?.regularPrice;
  const sku = selectedVariation?.sku || product.sku;
  const installment = enabledGateways
    ? installmentFor(selectedVariation?.price || product.price, price, enabledGateways)
    : null;

  const optionLabel = attrNames
    .map((name) => pretty(chosen[name]))
    .filter(Boolean)
    .join("، ");

  const faName = toFaDigits(product.name);
  const faSku = toFaDigits(sku);

  function select(name, value) {
    setChosen((prev) => ({ ...prev, [name]: value }));
  }

  function changeQty(delta) {
    setQty((q) => Math.min(99, Math.max(1, q + delta)));
  }

  function handleAdd() {
    const item = {
      id: selectedVariation ? selectedVariation.databaseId : product.databaseId,
      productId: product.databaseId,
      name: optionLabel ? `${faName} - ${optionLabel}` : faName,
      optionLabel,
      slug: product.slug,
      price,
      image: selectedImage?.sourceUrl || null,
      stockStatus: selectedVariation?.stockStatus || product.stockStatus,
    };

    add(item, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  }

  return (
    <div className="grid lg:grid-cols-2 gap-8">
      <ProductGallery
        main={selectedImage}
        gallery={product.galleryImages?.nodes || []}
        name={product.name}
      />

      <div>
        {product.productCategories?.nodes?.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-3">
            {product.productCategories.nodes.map((c) => (
              <Link
                key={c.slug}
                href={`/products?category=${encodeURIComponent(c.slug)}`}
                className="rounded-full bg-brand-light/70 px-3 py-1 text-[11px] text-brand-dark"
              >
                {c.name}
              </Link>
            ))}
          </div>
        )}

        <h1 className="text-2xl sm:text-3xl font-extrabold leading-10">
          {faName}
        </h1>

        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-soft">
          <span className="flex items-center gap-1">
            <Stars value={product.averageRating || 0} />
            <span className="font-semibold text-ink">
              {toFaDigits(product.averageRating || 0)}
            </span>
          </span>
          <span className="text-sand">|</span>
          <a href="#reviews" className="hover:text-brand-dark">
            {product.reviewCount > 0
              ? `${toFaDigits(product.reviewCount)} نظر`
              : "(بدون نظر)"}
          </a>
          {sku && (
            <>
              <span className="text-sand">|</span>
              <span>کد: {faSku}</span>
            </>
          )}
          <span className="text-sand">|</span>
          <span className={outOfStock ? "text-red-500" : "text-leaf"}>
            {translateStockStatus(selectedVariation?.stockStatus || product.stockStatus)}
          </span>
        </div>

        <div className="mt-5">
          {groups.map((group) => (
            <div
              key={group.name}
              className="rounded-2xl bg-white border border-sand p-4 mb-3"
            >
              <div className="mb-3 flex items-center justify-between gap-2">
                <p className="text-sm font-semibold">
                  {group.isWeight ? "وزن را انتخاب کنید" : `${group.label} را انتخاب کنید`}
                </p>
                <span className="text-[11px] text-ink-soft">{group.label}</span>
              </div>

              {group.isWeight ? (
                <div className="grid grid-cols-3 gap-2">
                  {group.options.map((opt) => {
                    const active = chosen[group.name] === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => select(group.name, opt.value)}
                        aria-pressed={active}
                        className={`flex flex-col items-center gap-1 rounded-xl border-2 p-2 transition ${
                          active
                            ? "border-brand bg-brand-light/40"
                            : "border-sand bg-white hover:border-brand/50"
                        } ${opt.outOfStock ? "opacity-50" : ""}`}
                      >
                        <span className="text-[12px] font-semibold leading-5">
                          {opt.label}
                        </span>
                        <span className="h-12 w-12 text-ink">
                          {opt.image || opt.termImage ? (
                            <img
                              src={opt.image || opt.termImage}
                              alt={opt.label}
                              className="h-full w-full object-contain"
                            />
                          ) : (
                            <ScaleIcon />
                          )}
                        </span>
                        {opt.price && (
                          <span className="woo-price text-[11px] text-ink-soft">
                            {opt.price}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  {group.options.map((opt) => {
                    const active = chosen[group.name] === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => select(group.name, opt.value)}
                        aria-pressed={active}
                        disabled={opt.outOfStock}
                        className={`rounded-xl border px-4 py-2.5 text-sm transition disabled:cursor-not-allowed disabled:opacity-50 ${
                          active
                            ? "border-brand bg-brand-light/50 font-semibold text-brand-dark"
                            : "border-sand bg-white hover:border-brand/50"
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          ))}

          {infoAttrs.map((attr) => (
            <div key={attr.name} className="mt-2 text-sm">
              <span className="font-semibold">{attr.label || pretty(attr.name)}: </span>
              <span className="text-ink-soft">{attr.options.map(pretty).join("، ")}</span>
            </div>
          ))}

          {isVariable && !selectedVariation && (
            <p className="mt-2 text-xs text-red-500">
              این ترکیب موجود نیست. گزینه دیگری انتخاب کنید.
            </p>
          )}
        </div>

        <div className="mt-4 rounded-2xl border border-sand bg-white p-4">
          <div className="flex items-center justify-between gap-2 text-xs text-ink-soft">
            <span className="font-semibold text-ink">قیمت نهایی</span>
            <span className="text-start">{optionLabel}</span>
          </div>
          <div className="mt-2 flex items-end justify-between gap-3">
            <div>
              <span className="woo-price text-2xl font-extrabold text-brand-dark">
                {price}
              </span>
              {sale && (
                <span className="ms-2 text-sm text-ink-soft line-through">
                  {regularPrice}
                </span>
              )}
            </div>
            <span className="text-[11px] text-ink-soft">
              قیمت با احتساب بسته‌بندی
            </span>
          </div>
        </div>

        {installment && !outOfStock && (
          <div className="mt-3 rounded-2xl border border-sand bg-cream/40 p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-semibold">پرداخت اقساطی</p>
              <span className="text-[11px] text-ink-soft">
                هر قسط: <span className="font-bold text-ink">{installment.perInstallment}</span>
              </span>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {installment.gateways.map((gateway) => (
                <div
                  key={gateway.key}
                  className="overflow-hidden rounded-xl border border-sand bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <img
                    src={gateway.image}
                    alt={`پرداخت اقساطی ${gateway.name}`}
                    loading="lazy"
                    className="aspect-[16/9] w-full object-cover"
                  />
                  <p className="px-1.5 py-2 text-center text-[10px] leading-4 text-ink-soft sm:text-[11px]">
                    {gateway.note}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-4 flex items-stretch gap-3">
          <div className="flex items-center rounded-xl border border-sand bg-white">
            <button
              onClick={() => changeQty(1)}
              disabled={outOfStock}
              className="h-12 w-10 text-lg hover:text-brand disabled:text-sand"
              aria-label="افزودن تعداد"
            >
              +
            </button>
            <span className="w-8 text-center font-bold">{toFaDigits(qty)}</span>
            <button
              onClick={() => changeQty(-1)}
              disabled={outOfStock}
              className="h-12 w-10 text-lg hover:text-brand disabled:text-sand"
              aria-label="کاهش تعداد"
            >
              −
            </button>
          </div>
          <button
            onClick={handleAdd}
            disabled={outOfStock || !price}
            className="flex-1 rounded-xl bg-brand px-5 py-3 font-semibold text-cream hover:bg-brand-dark transition disabled:cursor-not-allowed disabled:bg-sand disabled:text-ink-soft"
          >
            {outOfStock
              ? "ناموجود"
              : added
                ? "به سبد اضافه شد ✓"
                : "افزودن به سبد خرید"}
          </button>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-2 text-center text-[11px] text-ink-soft">
          <div className="rounded-xl bg-white border border-sand py-3">ضمانت اصالت</div>
          <div className="rounded-xl bg-white border border-sand py-3">ارسال سریع</div>
          <div className="rounded-xl bg-white border border-sand py-3">بازگشت ۷ روزه</div>
        </div>
      </div>
    </div>
  );
}
