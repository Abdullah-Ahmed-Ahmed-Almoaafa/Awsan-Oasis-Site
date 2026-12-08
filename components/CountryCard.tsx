"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ICountry } from "@/types/location";

interface CountryCardProps {
  country: ICountry;
  citiesCount?: number;
}

export default function CountryCard({ country, citiesCount }: CountryCardProps) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const images =
    country.images && country.images.length > 0
      ? country.images.slice(0, 4)
      : [];
  const hasMultipleImages = images.length > 1;

  useEffect(() => {
    if (!hasMultipleImages) return;
    const interval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % images.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [hasMultipleImages, images.length]);

  return (
    <Link
      href={`/locations/${country.id}`}
      className="group flex flex-col h-full rounded-2xl border border-amber-200/80 bg-white overflow-hidden shadow-sm hover:shadow-md hover:border-amber-400 hover:-translate-y-1 transition-all duration-300"
    >
      {/* 1. قسم الصورة أو العلم بخلفية عسلية فاتحة ناعمة */}
      <div className="relative h-48 w-full bg-gradient-to-b from-amber-50/90 to-amber-100/40 overflow-hidden flex-shrink-0 border-b border-amber-100">
        {images.length > 0 ? (
          <img
            src={images[currentImageIndex]}
            alt={country.nameAr}
            className="w-full h-full object-cover group-hover:scale-105 transition-all duration-700 ease-in-out"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center p-4">
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-white border border-amber-200/80 shadow-xs group-hover:scale-105 transition-transform duration-300">
              <span className="text-4xl font-black text-amber-700">
                {country.flag || "🌍"}
              </span>
            </div>
          </div>
        )}

        {/* شارة الاسم الإنجليزي والعلم في أعلى اليسار */}
        <div className="absolute top-2.5 left-2.5 z-10 flex items-center gap-1.5 rounded-lg bg-white/95 backdrop-blur-sm border border-amber-200 px-2.5 py-1 shadow-xs">
          <span className="text-sm font-bold text-amber-800">
            {country.flag}
          </span>
          <span className="text-[11px] font-bold text-slate-700">
            {country.nameEn}
          </span>
        </div>

        {/* مؤشرات دوائر صغيرة (Dots) */}
        {hasMultipleImages && (
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1 z-10 bg-white/90 backdrop-blur-xs border border-amber-200/70 px-2 py-1 rounded-full shadow-xs">
            {images.map((_, idx) => (
              <span
                key={idx}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  idx === currentImageIndex
                    ? "bg-amber-500 w-3"
                    : "bg-amber-200 w-1.5"
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {/* 2. قسم المحتوى السفلي */}
      <div className="p-4 flex flex-col justify-between flex-1 gap-3 bg-white">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-lg font-extrabold text-slate-900 group-hover:text-amber-700 transition-colors">
              {country.nameAr}
            </h3>
            <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
              استكشف المدن والفروع المتوفرة في {country.nameAr}
            </p>
          </div>

          {typeof citiesCount === "number" && (
            <span className="flex-shrink-0 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-1 text-[11px] font-bold text-amber-800">
              {citiesCount} {citiesCount === 1 ? "مدينة" : "مدن"}
            </span>
          )}
        </div>

        <div className="pt-2.5 border-t border-amber-100 mt-auto">
          <div className="w-full text-center rounded-xl bg-amber-500 py-2 text-xs font-extrabold text-slate-950 group-hover:bg-amber-400 transition shadow-2xs">
            عرض المدن ←
          </div>
        </div>
      </div>
    </Link>
  );
}