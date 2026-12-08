"use client";

import { useState, useEffect, useMemo } from "react";
import { IBranch } from "@/types/location";
import {
  buildGoogleMapsUrl,
  buildBranchWhatsAppUrl,
} from "@/lib/locations.service";

interface BranchDetailsModalProps {
  branch: IBranch | null;
  onClose: () => void;
}

function extractCoordsFromMapsUrl(url?: string | null): { lat: number; lng: number } | null {
  if (!url) return null;

  // مثال: @15.3694,44.1910,15z أو !3d15.3694!4d44.1910 أو q=15.3694,44.1910
  const patterns = [
    /@(-?\d+\.\d+),(-?\d+\.\d+)/,
    /[?&]q=(-?\d+\.\d+),(-?\d+\.\d+)/,
    /[?&]ll=(-?\d+\.\d+),(-?\d+\.\d+)/,
    /!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/,
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) {
      const lat = parseFloat(match[1]);
      const lng = parseFloat(match[2]);
      if (!isNaN(lat) && !isNaN(lng) && (lat !== 0 || lng !== 0)) {
        return { lat, lng };
      }
    }
  }

  return null;
}

export default function BranchDetailsModal({
  branch,
  onClose,
}: BranchDetailsModalProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [copiedPhone, setCopiedPhone] = useState(false);

  const images =
    branch?.images && branch.images.length > 0 ? branch.images.slice(0, 4) : [];

  useEffect(() => {
    setActiveIndex(0);
    setCopiedPhone(false);
  }, [branch?.id]);

  useEffect(() => {
    if (!branch) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [branch, onClose]);

  const resolvedCoords = useMemo(() => {
    if (!branch) return null;

    const hasDirectCoords =
      typeof branch.latitude === "number" &&
      typeof branch.longitude === "number" &&
      !isNaN(branch.latitude) &&
      !isNaN(branch.longitude) &&
      (branch.latitude !== 0 || branch.longitude !== 0);

    if (hasDirectCoords) {
      return { lat: branch.latitude as number, lng: branch.longitude as number };
    }

    return extractCoordsFromMapsUrl(branch.googleMapsUrl);
  }, [branch]);

  if (!branch) return null;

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

  const embedMapUrl = resolvedCoords
    ? `https://maps.google.com/maps?q=${resolvedCoords.lat},${resolvedCoords.lng}&z=15&output=embed`
    : branch.address
    ? `https://maps.google.com/maps?q=${encodeURIComponent(branch.address)}&z=15&output=embed`
    : "";

  const handleCopyPhone = async () => {
    if (!branch.phone) return;
    try {
      await navigator.clipboard.writeText(branch.phone);
      setCopiedPhone(true);
      setTimeout(() => setCopiedPhone(false), 2000);
    } catch {
      setCopiedPhone(false);
    }
  };

  const renderStatusBadge = () => {
    switch (branch.operatingStatus) {
      case "CLOSED":
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-red-50 border border-red-200 px-3 py-1 text-xs font-bold text-red-700">
            <span className="h-2 w-2 rounded-full bg-red-600" />
            مغلق مؤقتاً
          </span>
        );
      case "SOON":
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 border border-amber-300 px-3 py-1 text-xs font-bold text-amber-900">
            <span className="h-2 w-2 rounded-full bg-amber-500" />
            يُفتتح قريباً
          </span>
        );
      case "OPEN":
      default:
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-700">
            <span className="h-2 w-2 rounded-full bg-emerald-600" />
            مفتوح
          </span>
        );
    }
  };

  const handlePrevImage = () => {
    if (images.length <= 1) return;
    setActiveIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const handleNextImage = () => {
    if (images.length <= 1) return;
    setActiveIndex((prev) => (prev + 1) % images.length);
  };

  return (
    <div
      dir="rtl"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 backdrop-blur-xs p-3 sm:p-6 overflow-y-auto animate-fadeIn"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-3xl rounded-3xl bg-white border border-amber-200/90 shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col"
      >
        {/* 1. هيدر النافذة */}
        <div className="flex items-start justify-between gap-4 px-5 py-4 sm:px-6 bg-gradient-to-l from-amber-50/90 via-white to-white border-b border-amber-100">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                {branch.nameAr}
              </h2>
              {renderStatusBadge()}
            </div>
            {branch.nameEn && branch.nameEn !== branch.nameAr && (
              <p className="text-xs font-semibold text-amber-800/80">
                {branch.nameEn}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق نافذة تفاصيل الفرع"
            className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-amber-50 hover:bg-amber-100 border border-amber-200 text-slate-700 hover:text-slate-950 font-bold transition cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* 2. محتوى النافذة القابل للتمرير */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-6">
          {/* معرض صور الفرع التفاعلي */}
          <div className="space-y-2.5">
            <div className="relative h-56 sm:h-72 w-full rounded-2xl bg-gradient-to-b from-amber-50/90 to-amber-100/40 border border-amber-200/70 overflow-hidden">
              {images.length > 0 ? (
                <img
                  src={images[activeIndex]}
                  alt={`${branch.nameAr} - صورة ${activeIndex + 1}`}
                  className="w-full h-full object-cover transition-all duration-500"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
                  <img
                    src="/logo.png"
                    alt="واحة أوسان"
                    className="h-20 w-20 object-contain opacity-70"
                  />
                  <p className="mt-2 text-xs font-semibold text-amber-900/70">
                    لا توجد صور مضافة لهذا الفرع حالياً
                  </p>
                </div>
              )}

              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handleNextImage}
                    aria-label="الصورة التالية"
                    className="absolute right-3 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 hover:bg-white border border-amber-200 text-slate-800 shadow-sm transition cursor-pointer"
                  >
                    ›
                  </button>
                  <button
                    type="button"
                    onClick={handlePrevImage}
                    aria-label="الصورة السابقة"
                    className="absolute left-3 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 hover:bg-white border border-amber-200 text-slate-800 shadow-sm transition cursor-pointer"
                  >
                    ‹
                  </button>
                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-slate-950/70 backdrop-blur-xs px-3 py-1 text-[11px] font-bold text-white">
                    {activeIndex + 1} / {images.length}
                  </div>
                </>
              )}
            </div>

            {/* شريط الصور المصغرة */}
            {images.length > 1 && (
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={`relative h-14 w-20 flex-shrink-0 rounded-xl overflow-hidden border-2 transition cursor-pointer ${
                      idx === activeIndex
                        ? "border-amber-500 ring-2 ring-amber-200"
                        : "border-amber-200/60 opacity-70 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={img}
                      alt={`مصغرة ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* شبكة المعلومات والموقع الجغرافي */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* بطاقة العنوان والتفاصيل والتواصل */}
            <div className="rounded-2xl bg-amber-50/45 border border-amber-200/80 p-4 space-y-3.5">
              <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                <span className="text-amber-600">📋</span>
                <span>معلومات الفرع والعنوان</span>
              </h3>

              <div className="rounded-xl bg-white border border-amber-200/70 p-3 space-y-1">
                <span className="block text-[11px] font-bold text-amber-800">
                  العنوان التفصيلي
                </span>
                <p className="text-xs sm:text-sm text-slate-800 leading-relaxed font-medium">
                  {branch.address}
                </p>
              </div>

              {branch.description && (
                <div className="rounded-xl bg-white border border-amber-200/70 p-3 space-y-1">
                  <span className="block text-[11px] font-bold text-amber-800">
                    نبذة وأوقات العمل
                  </span>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {branch.description}
                  </p>
                </div>
              )}

              {branch.phone && (
                <div className="rounded-xl bg-white border border-amber-200/70 p-3 flex items-center justify-between gap-2">
                  <div>
                    <span className="block text-[11px] font-bold text-amber-800">
                      رقم التواصل
                    </span>
                    <a
                      href={`tel:${branch.phone}`}
                      dir="ltr"
                      className="text-sm font-extrabold text-slate-900 hover:text-amber-700 transition"
                    >
                      {branch.phone}
                    </a>
                  </div>

                  <button
                    type="button"
                    onClick={handleCopyPhone}
                    className="rounded-lg bg-amber-50 hover:bg-amber-100 border border-amber-200 px-2.5 py-1 text-[11px] font-bold text-amber-900 transition cursor-pointer"
                  >
                    {copiedPhone ? "✓ تم النسخ" : "نسخ الرقم"}
                  </button>
                </div>
              )}
            </div>

            {/* بطاقة الموقع الجغرافي والخريطة */}
            <div className="rounded-2xl bg-amber-50/45 border border-amber-200/80 p-4 flex flex-col justify-between gap-3">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                    <span className="text-amber-600">🗺️</span>
                    <span>الموقع الجغرافي</span>
                  </h3>
                  {resolvedCoords && (
                    <span
                      dir="ltr"
                      className="rounded-md bg-white border border-amber-200/80 px-2 py-0.5 text-[10px] font-semibold text-slate-600"
                    >
                      {resolvedCoords.lat.toFixed(4)}, {resolvedCoords.lng.toFixed(4)}
                    </span>
                  )}
                </div>

                {embedMapUrl ? (
                  <div className="h-44 w-full rounded-xl overflow-hidden border border-amber-200/80 bg-white shadow-2xs">
                    <iframe
                      title={`خريطة موقع ${branch.nameAr}`}
                      src={embedMapUrl}
                      className="w-full h-full border-0"
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                    />
                  </div>
                ) : (
                  <div className="h-44 w-full rounded-xl bg-white border border-dashed border-amber-300/80 flex flex-col items-center justify-center p-4 text-center">
                    <span className="text-3xl mb-1.5">📍</span>
                    <p className="text-xs font-bold text-slate-800">
                      {branch.address}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-1">
                      {mapLink
                        ? "اضغط على زر الاتجاهات أدناه لفتح الموقع على الخريطة"
                        : "يمكنك طلب العنوان التفصيلي عبر الواتساب عند توفر رقم الفرع"}
                    </p>
                  </div>
                )}
              </div>

              {mapLink && (
                <a
                  href={mapLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 w-full rounded-xl bg-amber-500 py-2.5 px-4 text-xs font-extrabold text-slate-950 hover:bg-amber-400 transition shadow-2xs"
                >
                  <span>🧭</span>
                  <span>فتح الاتجاهات في Google Maps</span>
                </a>
              )}
            </div>
          </div>
        </div>

        {/* 3. شريط الإجراءات السفلي السريع */}
        <div className="px-5 py-3.5 sm:px-6 bg-amber-50/60 border-t border-amber-100 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-3.5 py-2 text-xs font-bold text-white transition shadow-2xs"
              >
                <span>🟢</span>
                <span>طلب العنوان عبر الواتساب</span>
              </a>
            )}

            {branch.phone && (
              <a
                href={`tel:${branch.phone}`}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white hover:bg-amber-50 border border-amber-200 px-3.5 py-2 text-xs font-bold text-slate-800 transition"
              >
                <span>📞</span>
                <span>اتصال مباشر</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}