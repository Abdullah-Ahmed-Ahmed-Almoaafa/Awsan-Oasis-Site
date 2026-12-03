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
  const images = country.images && country.images.length > 0 ? country.images.slice(0, 4) : [];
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
      className="group flex flex-col h-full rounded-xl border border-slate-800 bg-slate-900 overflow-hidden shadow-lg hover:border-amber-500/50 hover:-translate-y-1 transition-all duration-300"
    >
      {/* 1. قسم الصورة أو العلم */}
      <div className="relative h-48 w-full bg-slate-950 overflow-hidden flex-shrink-0">
        {images.length > 0 ? (
          <img
            src={images[currentImageIndex]}
            alt={country.nameAr}
            className="w-full h-full object-cover group-hover:scale-105 transition-all duration-700 ease-in-out"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-amber-950/20 p-4">
            <span className="text-6xl drop-shadow-md group-hover:scale-110 transition-transform duration-300">
              {country.flag || "🌍"}
            </span>
          </div>
        )}

        {/* شارة العلم في أعلى اليسار */}
        <div className="absolute top-2.5 left-2.5 z-10 flex items-center gap-1.5 rounded-lg bg-slate-950/80 backdrop-blur-md border border-amber-500/30 px-2.5 py-1 shadow">
          <span className="text-base leading-none">{country.flag}</span>
          <span className="text-[11px] font-bold text-amber-300">{country.nameEn}</span>
        </div>

        {/* مؤشرات دوائر صغيرة (Dots) */}
        {hasMultipleImages && (
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1 z-10 bg-slate-950/60 backdrop-blur-sm px-2 py-1 rounded-full">
            {images.map((_, idx) => (
              <span
                key={idx}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  idx === currentImageIndex ? "bg-amber-400 w-3" : "bg-slate-500/50 w-1.5"
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {/* 2. قسم المحتوى السفلي */}
      <div className="p-4 flex flex-col justify-between flex-1 gap-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-extrabold text-amber-300 group-hover:text-amber-400 transition-colors">
              {country.nameAr}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              استكشف المدن والفروع المتوفرة في {country.nameAr}
            </p>
          </div>

          {typeof citiesCount === "number" && (
            <span className="rounded-full bg-amber-500/10 border border-amber-500/30 px-2.5 py-1 text-[11px] font-bold text-amber-400">
              {citiesCount} {citiesCount === 1 ? "مدينة" : "مدن"}
            </span>
          )}
        </div>

        <div className="pt-2 border-t border-slate-800/80 mt-auto">
          <div className="w-full text-center rounded-lg bg-slate-800 py-2 text-xs font-bold text-amber-400 group-hover:bg-amber-500 group-hover:text-slate-950 transition">
            عرض المدن ←
          </div>
        </div>
      </div>
    </Link>
  );
}