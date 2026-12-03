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
      className="group flex flex-col h-full rounded-xl border border-slate-800 bg-slate-900 overflow-hidden shadow-lg hover:border-amber-500/50 hover:-translate-y-1 transition-all duration-300"
    >
      {/* 1. قسم الصورة (Slideshow تلقائي) */}
      <div className="relative h-48 w-full bg-slate-950 overflow-hidden flex-shrink-0">
        {images.length > 0 ? (
          <img
            src={images[currentImageIndex]}
            alt={city.nameAr}
            className="w-full h-full object-cover group-hover:scale-105 transition-all duration-700 ease-in-out"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-slate-950 p-4">
            <img
              src="/logo.png"
              alt="واحة أوسان"
              className="h-16 w-16 object-contain opacity-40"
            />
            <span className="mt-2 text-xs text-slate-500">لا توجد صورة للمدينة</span>
          </div>
        )}

        {/* اسم المدينة في أعلى يسار البطاقة بنفس أسلوب البطاقات */}
        <div className="absolute top-2.5 left-2.5 z-10 rounded-lg bg-slate-950/85 backdrop-blur-md border border-amber-500/40 px-3 py-1 shadow-md">
          <span className="text-sm font-extrabold text-amber-300">
            {city.nameAr}
          </span>
        </div>

        {/* عدد الفروع في أعلى اليمين إن توفر */}
        {typeof branchesCount === "number" && (
          <div className="absolute top-2.5 right-2.5 z-10 rounded-lg bg-amber-500/90 px-2.5 py-1 text-[11px] font-black text-slate-950 shadow">
            {branchesCount} {branchesCount === 1 ? "فرع" : "فروع"}
          </div>
        )}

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
      <div className="p-3.5 flex flex-col justify-between flex-1 gap-2.5">
        <div>
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-bold text-amber-300 line-clamp-1">
              {city.nameAr}
            </h3>
            {city.nameEn && (
              <span className="text-[11px] text-slate-500 font-medium">
                {city.nameEn}
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-slate-400 line-clamp-2 leading-relaxed">
            {city.description || `تصفح جميع فروع ومحلات واحة أوسان في مدينة ${city.nameAr}`}
          </p>
        </div>

        <div className="pt-2 border-t border-slate-800/80 mt-auto">
          <div className="w-full text-center rounded-lg bg-slate-800 py-2 text-xs font-bold text-amber-400 group-hover:bg-amber-500 group-hover:text-slate-950 transition">
            عرض المواقع
          </div>
        </div>
      </div>
    </Link>
  );
}