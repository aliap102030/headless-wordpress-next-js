"use client";

import { useEffect, useState } from "react";

export default function ProductGallery({ main, gallery, name }) {
  const images = [main, ...(gallery || [])].filter((i) => i?.sourceUrl);
  const [active, setActive] = useState(0);

  // با تغییر تصویر متغیر انتخاب‌شده، تصویر اصلی دوباره نشان داده شود
  useEffect(() => {
    setActive(0);
  }, [main?.sourceUrl]);

  if (images.length === 0) {
    return (
      <div className="aspect-square rounded-2xl bg-white border border-sand grid place-items-center text-ink-soft text-sm">
        بدون تصویر
      </div>
    );
  }

  return (
    <div>
      <div className="aspect-square rounded-2xl bg-white border border-sand overflow-hidden">
        <img
          src={images[active].sourceUrl}
          alt={images[active].altText || name}
          className="h-full w-full object-cover"
        />
      </div>

      {images.length > 1 && (
        <div className="mt-3 grid grid-cols-5 gap-2">
          {images.map((img, i) => (
            <button
              key={i}
              onClick={() => setActive(i)}
              className={`aspect-square rounded-xl overflow-hidden border-2 transition ${
                i === active ? "border-brand" : "border-transparent opacity-80 hover:opacity-100"
              }`}
            >
              <img
                src={img.sourceUrl}
                alt={img.altText || name}
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
