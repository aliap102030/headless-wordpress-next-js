"use client";

import { useEffect, useRef } from "react";
import nmp_mapboxgl from "@neshan-maps-platform/mapbox-gl";
import "@neshan-maps-platform/mapbox-gl/dist/NeshanMapboxGl.css";

// نقشه تعاملی نشان. SDK رسمی: @neshan-maps-platform/mapbox-gl
export default function NeshanMap({ mapKey, marker, flyTo, onPick, onError }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const pickRef = useRef(onPick);
  const errorRef = useRef(onError);
  const errorShown = useRef(false);

  pickRef.current = onPick;
  errorRef.current = onError;

  useEffect(() => {
    if (!mapKey || !containerRef.current) return;

    let map;
    try {
      map = new nmp_mapboxgl.Map({
        mapType: nmp_mapboxgl.Map.mapTypes.neshanVector,
        container: containerRef.current,
        zoom: 12,
        pitch: 0,
        center: [51.389, 35.6892],
        minZoom: 2,
        maxZoom: 21,
        trackResize: true,
        // چرخش و شیب برای انتخاب آدرس لازم نیست و روی موبایل لمس را روان‌تر می‌کند
        dragRotate: false,
        touchPitch: false,
        pitchWithRotate: false,
        fadeDuration: 150,
        mapKey,
        poi: true,
        traffic: false,
        mapTypeControllerOptions: { show: false, position: "bottom-left" },
      });
    } catch {
      errorRef.current?.("نقشه بارگذاری نشد. کلید نقشه را بررسی کنید.");
      return;
    }

    errorShown.current = false;
    mapRef.current = map;

    // کلیک روی نقشه، مارکر را همان‌جا می‌گذارد
    map.on("click", (event) => {
      pickRef.current?.(event.lngLat.lat, event.lngLat.lng);
    });

    // پایان جابه‌جایی نقشه: مارکر روی مرکز نقشه قرار می‌گیرد
    map.on("dragend", () => {
      const center = map.getCenter();
      pickRef.current?.(center.lat, center.lng);
    });

    // یک بار پیام خطا کافی است؛ خطاهای تکراری کاشی‌ها صفحه را شلوغ نکنند
    map.on("error", (event) => {
      if (errorShown.current) return;
      const message = String(event?.error?.message || "").toLowerCase();
      if (message.includes("abor") || message.includes("cancel")) return;
      errorShown.current = true;
      errorRef.current?.("خطا در بارگذاری لایه‌های نقشه. اتصال را بررسی کنید.");
    });

    return () => {
      markerRef.current?.remove();
      markerRef.current = null;
      map.remove();
      mapRef.current = null;
    };
  }, [mapKey]);

  // ساخت و جابه‌جایی مارکر
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (!marker) {
      markerRef.current?.remove();
      markerRef.current = null;
      return;
    }

    if (!markerRef.current) {
      markerRef.current = new nmp_mapboxgl.Marker({
        draggable: true,
        color: "#26a14f",
      })
        .setLngLat([marker.lng, marker.lat])
        .addTo(map);

      markerRef.current.on("dragend", () => {
        const position = markerRef.current.getLngLat();
        pickRef.current?.(position.lat, position.lng);
      });
    } else {
      markerRef.current.setLngLat([marker.lng, marker.lat]);
    }
  }, [marker]);

  // حرکت نقشه به نقطه انتخاب‌شده
  useEffect(() => {
    if (!flyTo || !mapRef.current) return;
    mapRef.current.flyTo({
      center: [flyTo.lng, flyTo.lat],
      zoom: flyTo.zoom || 16,
      speed: 1.8,
      curve: 1.3,
    });
  }, [flyTo]);

  return (
    <div
      ref={containerRef}
      className="h-full w-full"
      role="application"
      aria-label="نقشه انتخاب موقعیت"
    />
  );
}
