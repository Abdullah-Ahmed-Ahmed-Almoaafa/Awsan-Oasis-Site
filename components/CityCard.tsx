"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ICity } from "@/types/location";

interface CityCardProps {
  city: ICity;
  countryId: string;
  branchesCount?: number;
}

export default function CityCard({ city, countryId, branchesCount }: CityCardProps) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const images = city.images && city.images.length > 0 ? city.images.slice(0, 4) : [];
  const hasMultipleImages = images.length > 1;

  useEffect(() => {
    if (!hasMultipleImages) return;

    const interval = setInterval(() => {
      setCurrentImageIndex((prevIndex) => (prevIndex + 1) % images.length);
    }, 3000);

    return () => clearInterval(interval);
  }, [hasMultipleImages, images.length]);

  return (
    <Link
      href={`/locations/${countryId}/${city.id}`}
      className="group flex flex-col h-full rounded-2xl border border-amber-200/80 bg-white overflow-hidden shadow-sm hover:shadow-md hover:border-amber-400 hover:-translate-y-1 transition-all duration-300"
    >
      {/* 1. قسم الصورة (Slideshow تلقائي) */}
      <div className="relative h-48 w-full bg-gradient-to-b from-amber-50/90 to-amber-100/40 overflow-hidden flex-shrink-0 border-b border-amber-100">
        {images.length > 0 ? (
          <img
            src={images[currentImageIndex]}
            alt={city.nameAr}
            className="w-full h-full object-cover group-hover:scale-105 transition-all duration-700 ease-in-out"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center p-4">
            <img
              src="/logo.png"
              alt="واحة أوسان"
              className="h-16 w-16 object-contain opacity-60"
            />
            <span className="mt-2 text-xs text-amber-800/70 font-medium">
              لا توجد صورة للمدينة
            </span>
          </div>
        )}

        {/* اسم المدينة في أعلى يسار البطاقة بنفس أسلوب البطاقات */}
        <div className="absolute top-2.5 left-2.5 z-10 rounded-lg bg-white/95 backdrop-blur-sm border border-amber-200 px-3 py-1 shadow-xs">
          <span className="text-sm font-extrabold text-slate-900">
            {city.nameAr}
          </span>
        </div>

        {/* عدد الفروع في أعلى اليمين إن توفر */}
        {typeof branchesCount === "number" && (
          <div className="absolute top-2.5 right-2.5 z-10 rounded-lg bg-amber-500 px-2.5 py-1 text-[11px] font-black text-slate-950 shadow-xs">
            {branchesCount} {branchesCount === 1 ? "فرع" : "فروع"}
          </div>
        )}

        {/* مؤشرات دوائر صغيرة (Dots) */}
        {hasMultipleImages && (
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1 z-10 bg-white/90 backdrop-blur-xs border border-amber-200/70 px-2 py-1 rounded-full shadow-xs">
            {images.map((_, idx) => (
              <span
                key={idx}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  idx === currentImageIndex ? "bg-amber-500 w-3" : "bg-amber-200 w-1.5"
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {/* 2. قسم المحتوى السفلي */}
      <div className="p-4 flex flex-col justify-between flex-1 gap-2.5 bg-white">
        <div>
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-extrabold text-slate-900 group-hover:text-amber-700 transition-colors line-clamp-1">
              {city.nameAr}
            </h3>
            {city.nameEn && (
              <span className="text-[11px] text-amber-800/80 font-semibold">
                {city.nameEn}
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-slate-600 line-clamp-2 leading-relaxed">
            {city.description || `تصفح جميع فروع ومحلات واحة أوسان في مدينة ${city.nameAr}`}
          </p>
        </div>

        <div className="pt-2.5 border-t border-amber-100 mt-auto">
          <div className="w-full text-center rounded-xl bg-amber-500 py-2 text-xs font-extrabold text-slate-950 group-hover:bg-amber-400 transition shadow-2xs">
            عرض المواقع
          </div>
        </div>
      </div>
    </Link>
  );
}