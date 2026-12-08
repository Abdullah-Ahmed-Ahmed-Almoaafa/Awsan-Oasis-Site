"use client";

import { useState, useEffect } from "react";
import { IBranch } from "@/types/location";
import { buildGoogleMapsUrl, buildBranchWhatsAppUrl } from "@/lib/locations.service";
import BranchDetailsModal from "@/components/BranchDetailsModal";

interface BranchCardProps {
  branch: IBranch;
}

export default function BranchCard({ branch }: BranchCardProps) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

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
    if (!hasMultipleImages || isDetailsOpen) return;

    const interval = setInterval(() => {
      setCurrentImageIndex((prevIndex) => (prevIndex + 1) % images.length);
    }, 3000);

    return () => clearInterval(interval);
  }, [hasMultipleImages, images.length, isDetailsOpen]);

  const renderStatusBadge = () => {
    switch (branch.operatingStatus) {
      case "CLOSED":
        return (
          <span className="rounded-lg bg-red-600 px-2.5 py-1 text-[11px] font-bold text-white shadow-xs">
            🔴 مغلق مؤقتاً
          </span>
        );
      case "SOON":
        return (
          <span className="rounded-lg bg-amber-500 px-2.5 py-1 text-[11px] font-bold text-slate-950 shadow-xs">
            🟡 يُفتتح قريباً
          </span>
        );
      case "OPEN":
      default:
        return (
          <span className="rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white shadow-xs">
            🟢 مفتوح
          </span>
        );
    }
  };

  return (
    <>
      <div
        role="button"
        tabIndex={0}
        onClick={() => setIsDetailsOpen(true)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setIsDetailsOpen(true);
          }
        }}
        aria-label={`عرض تفاصيل الفرع ${branch.nameAr}`}
        className="group flex flex-col h-full rounded-2xl border border-amber-200/80 bg-white overflow-hidden shadow-sm hover:shadow-md hover:border-amber-400 hover:-translate-y-0.5 transition-all duration-300 cursor-pointer focus:outline-none focus:ring-2 focus:ring-amber-400"
      >
        {/* 1. قسم صور الفرع (Slideshow تلقائي) */}
        <div className="relative h-52 w-full bg-gradient-to-b from-amber-50/90 to-amber-100/40 overflow-hidden flex-shrink-0 border-b border-amber-100">
          {images.length > 0 ? (
            <img
              src={images[currentImageIndex]}
              alt={branch.nameAr}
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
                لا توجد صورة للفرع
              </span>
            </div>
          )}

          {/* شارة حالة الفرع (أعلى اليمين) */}
          <div className="absolute top-2.5 right-2.5 z-10">
            {renderStatusBadge()}
          </div>

          {/* شارة عرض التفاصيل (أعلى اليسار) */}
          <div className="absolute top-2.5 left-2.5 z-10 rounded-lg bg-white/95 backdrop-blur-xs border border-amber-200/90 px-2.5 py-1 text-[11px] font-bold text-amber-900 shadow-2xs opacity-95 group-hover:bg-amber-50 transition">
            عرض التفاصيل
          </div>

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

        {/* 2. قسم تفاصيل الفرع */}
        <div className="p-4 flex flex-col justify-between flex-1 gap-3 bg-white">
          <div className="space-y-2.5">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="text-base font-extrabold text-slate-900 group-hover:text-amber-700 transition-colors">
                {branch.nameAr}
              </h3>
              {branch.nameEn && branch.nameEn !== branch.nameAr && (
                <span
                  dir="ltr"
                  className="text-[11px] text-amber-800/80 font-medium text-left flex-shrink-0"
                >
                  {branch.nameEn}
                </span>
              )}
            </div>

            {/* العنوان التفصيلي */}
            <div className="flex items-start gap-1.5 text-xs text-slate-700 bg-amber-50/60 p-2.5 rounded-xl border border-amber-200/70">
              <span className="text-amber-600 mt-0.5 font-bold"></span>
              <span className="leading-relaxed">{branch.address}</span>
            </div>

            {/* وصف الفرع */}
            {branch.description && (
              <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                {branch.description}
              </p>
            )}

            {/* رقم الهاتف وزر التواصل عبر واتساب عند توفر الرقم */}
            {branch.phone && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="flex flex-wrap items-center justify-between gap-2 pt-1.5"
              >
                <div className="flex items-center gap-1.5 text-xs text-slate-800">
                  <span className="text-amber-600">📞</span>
                  <a
                    href={`tel:${branch.phone}`}
                    dir="ltr"
                    className="hover:text-amber-700 transition font-bold"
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
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 border border-emerald-300 px-2.5 py-1 text-[11px] font-bold text-emerald-800 hover:bg-emerald-600 hover:text-white hover:border-emerald-600 transition"
                  >
                    <span>💬</span>
                    <span>طلب العنوان عبر الواتساب</span>
                  </a>
                )}
              </div>
            )}
          </div>

          {/* زر الاتجاهات على الخريطة */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="pt-3 border-t border-amber-100 mt-auto"
          >
            {mapLink ? (
              <a
                href={mapLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 w-full rounded-xl bg-amber-500 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-amber-400 transition shadow-2xs"
              >
                <span>🌍</span>
                <span>عرض الموقع على الخريطة / الاتجاهات</span>
              </a>
            ) : (
              <div className="w-full text-center rounded-xl bg-amber-50/70 border border-amber-200/60 py-2 text-xs text-slate-500">
                رابط الخريطة غير متوفر حالياً
              </div>
            )}
          </div>
        </div>
      </div>

      <BranchDetailsModal
        branch={isDetailsOpen ? branch : null}
        onClose={() => setIsDetailsOpen(false)}
      />
    </>
  );
}