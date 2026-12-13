"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { NESHAN_MAP_KEY } from "@/lib/neshan-map-key";

// نقشه فقط در مرورگر بارگذاری می‌شود
const NeshanMap = dynamic(() => import("./NeshanMap"), {
  ssr: false,
  loading: () => (
    <div className="grid h-full place-items-center text-sm text-ink-soft">
      در حال بارگذاری نقشه…
    </div>
  ),
});

const EMPTY_FIELDS = {
  province: "",
  city: "",
  district: "",
  address: "",
  plaque: "",
  unit: "",
  postcode: "",
  note: "",
};

export default function AddressMapPicker() {
  const [coords, setCoords] = useState(null);
  const [flyTo, setFlyTo] = useState(null);
  const [formatted, setFormatted] = useState("");
  const [fields, setFields] = useState(EMPTY_FIELDS);
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [loadingAddress, setLoadingAddress] = useState(false);
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState([]);
  const [geoBusy, setGeoBusy] = useState(false);

  const reverseTimer = useRef(null);
  const reverseAbort = useRef(null);
  const requestId = useRef(0);

  useEffect(() => {
    return () => {
      clearTimeout(reverseTimer.current);
      reverseAbort.current?.abort();
    };
  }, []);

  // بعد از هر تغییر موقعیت، آدرس را با تأخیر کوتاه از نشان می‌گیریم
  const selectPoint = useCallback((lat, lng, { moveMap = false } = {}) => {
    const latitude = Number(lat);
    const longitude = Number(lng);

    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return;

    setCoords({ lat: latitude, lng: longitude });
    setConfirmed(false);
    setError("");
    setStatus("در حال گرفتن آدرس این نقطه…");

    if (moveMap) {
      setFlyTo({ lat: latitude, lng: longitude, zoom: 16, at: Date.now() });
    }

    clearTimeout(reverseTimer.current);
    reverseAbort.current?.abort();

    reverseTimer.current = setTimeout(async () => {
      const id = ++requestId.current;
      const controller = new AbortController();
      reverseAbort.current = controller;
      setLoadingAddress(true);

      try {
        const response = await fetch(
          `/api/geo/reverse?lat=${latitude}&lng=${longitude}`,
          { cache: "no-store", signal: controller.signal }
        );
        const data = await response.json();

        if (id !== requestId.current) return;

        if (!response.ok) {
          setStatus("");
          setError(data.message || "آدرس این نقطه پیدا نشد.");
          return;
        }

        const formattedAddress = data.formattedAddress || "";

        setFormatted(formattedAddress);
        setFields((previous) => ({
          ...previous,
          province: data.state || previous.province,
          city: data.city || previous.city,
          district: data.neighbourhood || data.district || previous.district,
          address: formattedAddress || previous.address,
        }));
        setStatus(
          formattedAddress
            ? ""
            : "برای این نقطه آدرسی پیدا نشد. آدرس را دستی وارد کنید."
        );
      } catch (requestError) {
        if (requestError.name !== "AbortError" && id === requestId.current) {
          setStatus("");
          setError("آدرس این نقطه دریافت نشد. دوباره تلاش کنید.");
        }
      } finally {
        if (id === requestId.current) setLoadingAddress(false);
      }
    }, 700);
  }, []);

  async function searchAddress() {
    const text = query.trim();
    setError("");

    if (text.length < 3) {
      setError("آدرس را کامل‌تر بنویسید.");
      return;
    }

    setSearching(true);
    setResults([]);
    try {
      const response = await fetch(`/api/geo/search?q=${encodeURIComponent(text)}`, {
        cache: "no-store",
      });
      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "آدرسی پیدا نشد.");
        return;
      }

      setResults(data.results || []);
    } catch {
      setError("جستجوی آدرس انجام نشد. اتصال را بررسی کنید.");
    } finally {
      setSearching(false);
    }
  }

  function chooseResult(result) {
    selectPoint(result.lat, result.lng, { moveMap: true });
    setResults([]);
  }

  function useMyLocation() {
    setError("");

    if (!navigator.geolocation) {
      setError("مرورگر شما از موقعیت مکانی پشتیبانی نمی‌کند.");
      return;
    }

    setGeoBusy(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setGeoBusy(false);
        selectPoint(position.coords.latitude, position.coords.longitude, {
          moveMap: true,
        });
      },
      (geoError) => {
        setGeoBusy(false);
        if (geoError.code === 1) {
          setError("دسترسی به موقعیت مکانی رد شد. از تنظیمات مرورگر اجازه دهید.");
        } else if (geoError.code === 2) {
          setError("موقعیت فعلی در دسترس نیست.");
        } else {
          setError("دریافت موقعیت مکانی زمان‌بر شد. دوباره تلاش کنید.");
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  }

  function changeField(name, value) {
    setFields((previous) => ({ ...previous, [name]: value }));
    if (confirmed) setConfirmed(false);
  }

  function confirmAddress() {
    if (!coords) {
      setError("اول موقعیت را روی نقشه انتخاب کنید.");
      return;
    }
    if (!fields.address.trim()) {
      setError("آدرس کامل را وارد کنید.");
      return;
    }

    setError("");
    setConfirmed(true);
  }

  const canConfirm = Boolean(coords) && !loadingAddress && fields.address.trim().length > 0;

  return (
    <section className="rounded-2xl bg-white border border-sand p-4 sm:p-5">
      <div className="mb-4">
        <h2 className="font-extrabold mb-1">آدرس و موقعیت</h2>
        <p className="text-xs text-ink-soft leading-6">
          موقعیت را روی نقشه انتخاب کنید تا آدرس خودکار پر شود. بعد از تأیید،
          سفارش با همین مختصات ثبت می‌شود.
        </p>
      </div>

      <div className="flex gap-2 mb-2">
        <label htmlFor="address-search" className="sr-only">
          جستجوی آدرس
        </label>
        <input
          id="address-search"
          type="text"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              searchAddress();
            }
          }}
          placeholder="جستجوی آدرس، خیابان یا مکان…"
          className="flex-1 min-w-0 rounded-xl border border-sand bg-cream/40 px-3 py-2.5 text-sm outline-none focus:border-brand"
        />
        <button
          type="button"
          onClick={searchAddress}
          disabled={searching}
          className="shrink-0 rounded-xl bg-ink px-4 py-2.5 text-sm font-semibold text-cream hover:bg-brand-dark transition disabled:bg-sand disabled:text-ink-soft"
        >
          {searching ? "…" : "جستجو"}
        </button>
      </div>

      {results.length > 0 && (
        <ul className="mb-3 divide-y divide-sand rounded-xl border border-sand bg-white overflow-hidden">
          {results.map((result, index) => (
            <li key={`${result.lat}-${result.lng}-${index}`}>
              <button
                type="button"
                onClick={() => chooseResult(result)}
                className="w-full px-3 py-2.5 text-start text-sm hover:bg-brand-light/30 transition"
              >
                <span className="block font-semibold">
                  {[result.province, result.city, result.neighbourhood]
                    .filter(Boolean)
                    .join("، ") || "نتیجه جستجو"}
                </span>
                {result.unMatchedTerm && (
                  <span className="mt-1 block text-[11px] text-ink-soft">
                    بخش پیدا نشده در آدرس: {result.unMatchedTerm}
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="relative h-72 sm:h-96 rounded-xl overflow-hidden border border-sand bg-sand/30">
        {NESHAN_MAP_KEY ? (
          <NeshanMap
            mapKey={NESHAN_MAP_KEY}
            marker={coords}
            flyTo={flyTo}
            onPick={(lat, lng) => selectPoint(lat, lng)}
            onError={(message) => setError(message)}
          />
        ) : (
          <div className="grid h-full place-items-center p-6 text-center text-sm text-ink-soft">
            کلید نقشه نشان تنظیم نشده است. فایل lib/neshan-map-key.js را بررسی
            کنید.
          </div>
        )}
      </div>

      <div className="mt-3 flex flex-col sm:flex-row gap-2">
        <button
          type="button"
          onClick={useMyLocation}
          disabled={geoBusy}
          className="flex-1 rounded-xl border border-brand px-4 py-3 text-sm font-semibold text-brand-dark hover:bg-brand-light/40 transition disabled:border-sand disabled:text-ink-soft"
        >
          {geoBusy ? "در حال گرفتن موقعیت…" : "موقعیت من"}
        </button>
        <button
          type="button"
          onClick={confirmAddress}
          disabled={!canConfirm || confirmed}
          className="flex-1 rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-cream hover:bg-brand-dark transition disabled:bg-sand disabled:text-ink-soft"
        >
          {confirmed ? "آدرس تأیید شد ✓" : "تأیید آدرس"}
        </button>
      </div>

      <div className="mt-3 space-y-2 text-xs" aria-live="polite">
        {status && <p className="text-ink-soft">{status}</p>}
        {error && (
          <p role="alert" className="text-red-500">
            {error}
          </p>
        )}
        {coords && (
          <p className="text-ink-soft">
            مختصات انتخاب‌شده:{" "}
            <span dir="ltr" className="font-mono">
              {coords.lat.toFixed(6)}, {coords.lng.toFixed(6)}
            </span>
          </p>
        )}
        {confirmed && formatted && (
          <p className="rounded-lg bg-brand-light/50 px-3 py-2 text-ink">
            آدرس انتخاب‌شده: {formatted}
          </p>
        )}
      </div>

      <div className="mt-5 grid sm:grid-cols-2 gap-4">
        <Field
          label="استان"
          name="province"
          required
          value={fields.province}
          onChange={(value) => changeField("province", value)}
        />
        <Field
          label="شهر"
          name="city"
          required
          value={fields.city}
          onChange={(value) => changeField("city", value)}
        />
        <Field
          label="منطقه / محله"
          name="district"
          value={fields.district}
          onChange={(value) => changeField("district", value)}
        />
        <Field
          label="کد پستی (اختیاری)"
          name="postcode"
          dir="ltr"
          value={fields.postcode}
          onChange={(value) => changeField("postcode", value)}
        />
        <div className="sm:col-span-2">
          <Field
            label="آدرس کامل"
            name="address"
            required
            value={fields.address}
            onChange={(value) => changeField("address", value)}
          />
        </div>
        <Field
          label="شماره پلاک"
          name="plaque"
          value={fields.plaque}
          onChange={(value) => changeField("plaque", value)}
        />
        <Field
          label="واحد"
          name="unit"
          value={fields.unit}
          onChange={(value) => changeField("unit", value)}
        />
        <div className="sm:col-span-2">
          <label className="block text-sm mb-1.5" htmlFor="address-note">
            توضیحات تکمیلی (اختیاری)
          </label>
          <textarea
            id="address-note"
            name="note"
            rows={2}
            value={fields.note}
            onChange={(event) => changeField("note", event.target.value)}
            className="w-full rounded-xl border border-sand bg-cream/40 px-3 py-2.5 text-sm outline-none focus:border-brand"
          />
        </div>
      </div>

      <input type="hidden" name="lat" value={coords ? coords.lat : ""} />
      <input type="hidden" name="lng" value={coords ? coords.lng : ""} />
      <input type="hidden" name="formattedAddress" value={formatted} />
      <input type="hidden" name="addressConfirmed" value={confirmed ? "1" : "0"} />
    </section>
  );
}

function Field({ label, name, value, onChange, required, dir }) {
  return (
    <div>
      <label className="block text-sm mb-1.5" htmlFor={`address-${name}`}>
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <input
        id={`address-${name}`}
        name={name}
        dir={dir}
        required={required}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-xl border border-sand bg-cream/40 px-3 py-2.5 text-sm outline-none focus:border-brand"
      />
    </div>
  );
}
