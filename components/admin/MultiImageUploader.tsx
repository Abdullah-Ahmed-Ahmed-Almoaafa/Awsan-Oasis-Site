"use client";

import { useState } from "react";

interface MultiImageUploaderProps {
  images: string[];
  onChange: (newImages: string[]) => void;
  maxImages?: number;
  label?: string;
}

export default function MultiImageUploader({
  images,
  onChange,
  maxImages = 4,
  label = "الصور (4 صور كحد أعلى)",
}: MultiImageUploaderProps) {
  const [compressing, setCompressing] = useState(false);

  // ضغط الصورة وتحويلها إلى Base64 بنفس معيار المشروع (800x800, 0.7)
  const compressImage = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new window.Image();
        img.src = event.target?.result as string;
        img.onload = () => {
          const canvas = document.createElement("canvas");
          const MAX_WIDTH = 800;
          const MAX_HEIGHT = 800;
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > MAX_WIDTH) {
              height *= MAX_WIDTH / width;
              width = MAX_WIDTH;
            }
          } else {
            if (height > MAX_HEIGHT) {
              width *= MAX_HEIGHT / height;
              height = MAX_HEIGHT;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          ctx?.drawImage(img, 0, 0, width, height);
          const dataUrl = canvas.toDataURL("image/jpeg", 0.7);
          resolve(dataUrl);
        };
        img.onerror = (err) => reject(err);
      };
      reader.onerror = (err) => reject(err);
    });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const remainingSlots = maxImages - images.length;
    if (remainingSlots <= 0) {
      alert(`الحد الأقصى المسموح به هو ${maxImages} صور.`);
      return;
    }

    setCompressing(true);
    try {
      const selectedFiles = Array.from(files).slice(0, remainingSlots);
      const compressedList = await Promise.all(
        selectedFiles.map((file) => compressImage(file))
      );
      onChange([...images, ...compressedList]);
    } catch (error) {
      console.error("Image compression error:", error);
      alert("حدث خطأ أثناء معالجة الصور.");
    } finally {
      setCompressing(false);
      e.target.value = "";
    }
  };

  const handleRemove = (index: number) => {
    const updated = images.filter((_, idx) => idx !== index);
    onChange(updated);
  };

  // تعيين الصورة كصورة رئيسية (نقلها للمركز الأول 0)
  const handleSetPrimary = (index: number) => {
    if (index === 0) return;
    const updated = [...images];
    const [selected] = updated.splice(index, 1);
    updated.unshift(selected);
    onChange(updated);
  };

  // تحريك الصورة يميناً أو يساراً لتغيير الترتيب
  const handleMove = (index: number, direction: "left" | "right") => {
    const targetIndex = direction === "right" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= images.length) return;
    const updated = [...images];
    const temp = updated[index];
    updated[index] = updated[targetIndex];
    updated[targetIndex] = temp;
    onChange(updated);
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <label className="text-xs font-bold text-slate-300">{label}</label>
        <span className="text-[11px] font-bold text-amber-400">
          {images.length} / {maxImages} صور
        </span>
      </div>

      {/* زر اختيار الملفات */}
      {images.length < maxImages && (
        <label className="flex items-center justify-center gap-2 w-full rounded-xl border border-dashed border-slate-700 bg-slate-950/60 p-3 text-xs font-bold text-amber-400 hover:border-amber-500/60 hover:bg-slate-900 transition cursor-pointer">
          <span>{compressing ? "⏳ جاري ضغط الصور..." : "📷 اختر صوراً من جهازك"}</span>
          <input
            type="file"
            accept="image/*"
            multiple
            disabled={compressing}
            onChange={handleFileChange}
            className="hidden"
          />
        </label>
      )}

      {/* شبكة معاينة الصور والتحكم بالترتيب */}
      {images.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
          {images.map((src, idx) => (
            <div
              key={idx}
              className={`relative group rounded-xl overflow-hidden border ${
                idx === 0 ? "border-amber-400 ring-1 ring-amber-400/50" : "border-slate-700"
              } bg-slate-950 aspect-square`}
            >
              <img
                src={src}
                alt={`صورة ${idx + 1}`}
                className="w-full h-full object-cover"
              />

              {/* شارة الصورة الرئيسية */}
              {idx === 0 && (
                <span className="absolute top-1.5 right-1.5 bg-amber-500 text-slate-950 text-[10px] font-black px-1.5 py-0.5 rounded shadow">
                  رئيسية
                </span>
              )}

              {/* أزرار التحكم بالصورة */}
              <div className="absolute inset-x-0 bottom-0 bg-slate-950/85 backdrop-blur-sm p-1 flex items-center justify-between gap-1">
                <div className="flex items-center gap-1">
                  {idx > 0 && (
                    <button
                      type="button"
                      onClick={() => handleMove(idx, "right")}
                      title="تقديم"
                      className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-200 hover:bg-amber-500 hover:text-slate-950 text-[10px] font-bold"
                    >
                      →
                    </button>
                  )}
                  {idx < images.length - 1 && (
                    <button
                      type="button"
                      onClick={() => handleMove(idx, "left")}
                      title="تأخير"
                      className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-200 hover:bg-amber-500 hover:text-slate-950 text-[10px] font-bold"
                    >
                      ←
                    </button>
                  )}
                  {idx !== 0 && (
                    <button
                      type="button"
                      onClick={() => handleSetPrimary(idx)}
                      title="تعيين كصورة رئيسية"
                      className="px-1.5 py-0.5 rounded bg-slate-800 text-amber-400 hover:bg-amber-500 hover:text-slate-950 text-[10px] font-bold"
                    >
                      ★
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => handleRemove(idx)}
                  title="حذف الصورة"
                  className="px-1.5 py-0.5 rounded bg-red-950 text-red-300 hover:bg-red-600 hover:text-white text-[10px] font-bold"
                >
                  ✕
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}