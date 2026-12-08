"use client";

import { useState, useEffect } from "react";
import { IBranch } from "@/types/location";
import { buildGoogleMapsUrl, buildBranchWhatsAppUrl } from "@/lib/locations.service";

interface BranchCardProps {
  branch: IBranch;
}

export default function BranchCard({ branch }: BranchCardProps) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const images = branch.images && branch.images.length > 0 ? branch.images.slice(0, 4) : [];
  const hasMultipleImages = images.length > 1;

  const mapLink = buildGoogleMapsUrl(
    branch.latitude,
    branch.longitude,
    branch.googleMapsUrl
  );

  const whatsappUrl = buildBranchWhatsAppUrl(
    branch.phone,
    branch.nameAr,
    branch.address
  );

  useEffect(() => {
    if (!hasMultipleImages) return;

    const interval = setInterval(() => {
      setCurrentImageIndex((prevIndex) => (prevIndex + 1) % images.length);
    }, 3000);

    return () => clearInterval(interval);
  }, [hasMultipleImages, images.length]);

  const renderStatusBadge = () => {
    switch (branch.operatingStatus) {
      case "CLOSED":
        return (
          <span className="rounded-lg bg-red-600/90 backdrop-blur-sm px-2.5 py-1 text-[11px] font-bold text-white shadow">
            🔴 مغلق مؤقتاً
          </span>
        );
      case "SOON":
        return (
          <span className="rounded-lg bg-amber-500/90 backdrop-blur-sm px-2.5 py-1 text-[11px] font-bold text-slate-950 shadow">
            🟡 يُفتتح قريباً
          </span>
        );
      case "OPEN":
      default:
        return (
          <span className="rounded-lg bg-emerald-600/90 backdrop-blur-sm px-2.5 py-1 text-[11px] font-bold text-white shadow">
            🟢 مفتوح
          </span>
        );
    }
  };

  return (
    <div className="group flex flex-col h-full rounded-xl border border-slate-800 bg-slate-900 overflow-hidden shadow-lg hover:border-amber-500/50 transition-all duration-300">
      {/* 1. قسم صور الفرع (Slideshow تلقائي) */}
      <div className="relative h-52 w-full bg-slate-950 overflow-hidden flex-shrink-0">
        {images.length > 0 ? (
          <img
            src={images[currentImageIndex]}
            alt={branch.nameAr}
            className="w-full h-full object-cover group-hover:scale-105 transition-all duration-700 ease-in-out"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-slate-950 p-4">
            <img
              src="/logo.png"
              alt="واحة أوسان"
              className="h-16 w-16 object-contain opacity-40"
            />
            <span className="mt-2 text-xs text-slate-500">لا توجد صورة للفرع</span>
          </div>
        )}

        {/* شارة حالة الفرع (أعلى اليمين) */}
        <div className="absolute top-2.5 right-2.5 z-10">
          {renderStatusBadge()}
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

      {/* 2. قسم تفاصيل الفرع */}
      <div className="p-4 flex flex-col justify-between flex-1 gap-3">
        <div className="space-y-2">
          <div>
            <h3 className="text-base font-extrabold text-amber-300 group-hover:text-amber-400 transition-colors">
              {branch.nameAr}
            </h3>
            {branch.nameEn && branch.nameEn !== branch.nameAr && (
              <span className="text-[11px] text-slate-500">{branch.nameEn}</span>
            )}
          </div>

          {/* العنوان التفصيلي */}
          <div className="flex items-start gap-1.5 text-xs text-slate-300 bg-slate-950/60 p-2.5 rounded-lg border border-slate-800/80">
            <span className="text-amber-400 mt-0.5"></span>
            <span className="leading-relaxed">{branch.address}</span>
          </div>

          {/* وصف الفرع */}
          {branch.description && (
            <p className="text-xs text-slate-400 leading-relaxed">
              {branch.description}
            </p>
          )}

          {/* رقم الهاتف وزر التواصل عبر واتساب عند توفر الرقم */}
          {branch.phone && (
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5">
              <div className="flex items-center gap-1.5 text-xs text-slate-300">
                <span className="text-amber-400">📞</span>
                <a
                  href={`tel:${branch.phone}`}
                  dir="ltr"
                  className="hover:text-amber-400 transition font-bold"
                >
                  {branch.phone}
                </a>
              </div>

              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="طلب العنوان التفصيلي عبر واتساب"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/40 px-2.5 py-1 text-[11px] font-bold text-emerald-300 hover:bg-emerald-500 hover:text-slate-950 transition"
                >
                  <span>🟢</span>
                  <span>طلب العنوان عبر الواتساب</span>
                </a>
              )}
            </div>
          )}
        </div>

        {/* زر الاتجاهات على الخريطة */}
        <div className="pt-3 border-t border-slate-800/80 mt-auto">
          {mapLink ? (
            <a
              href={mapLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full rounded-lg bg-amber-500 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-amber-400 transition shadow-md"
            >
              <span>🌏</span>
              <span>عرض الموقع على الخريطة / الاتجاهات</span>
            </a>
          ) : (
            <div className="w-full text-center rounded-lg bg-slate-800/60 py-2 text-xs text-slate-500">
              رابط الخريطة غير متوفر حالياً
            </div>
          )}
        </div>
      </div>
    </div>
  );
}