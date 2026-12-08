"use client";
import { findCountryFlag } from "@/lib/countryFlags";
import { useState, useEffect } from "react";
import {
  ICountry,
  ICity,
  IBranch,
  BranchOperatingStatus,
} from "@/types/location";
import {
  getAllCountriesAdmin,
  createCountry,
  updateCountry,
  deleteCountryCascade,
  getAllCitiesAdmin,
  createCity,
  updateCity,
  deleteCityCascade,
  getAllBranchesAdmin,
  createBranch,
  updateBranch,
  deleteBranch,
  buildGoogleMapsUrl,
  validateBranchPhone,
} from "@/lib/locations.service";
import MultiImageUploader from "./MultiImageUploader";
import ConfirmDeleteModal from "@/components/ConfirmDeleteModal";

type SubTab = "countries" | "cities" | "branches";

export default function LocationsManager() {
  const [subTab, setSubTab] = useState<SubTab>("countries");
  const [loading, setLoading] = useState(true);

  // البيانات
  const [countries, setCountries] = useState<ICountry[]>([]);
  const [cities, setCities] = useState<ICity[]>([]);
  const [branches, setBranches] = useState<IBranch[]>([]);

  // فلاتر العرض في لوحة الإدارة
  const [filterCountryId, setFilterCountryId] = useState<string>("");
  const [filterCityId, setFilterCityId] = useState<string>("");

  // حالات النوافذ المنبثقة (Modals)
  const [countryModalOpen, setCountryModalOpen] = useState(false);
  const [editingCountry, setEditingCountry] = useState<ICountry | null>(null);

  const [cityModalOpen, setCityModalOpen] = useState(false);
  const [editingCity, setEditingCity] = useState<ICity | null>(null);

  const [branchModalOpen, setBranchModalOpen] = useState(false);
  const [editingBranch, setEditingBranch] = useState<IBranch | null>(null);

  // حالة الحذف
  const [deleteTarget, setDeleteTarget] = useState<{
    id: string;
    type: "country" | "city" | "branch";
  } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // تحميل جميع البيانات
  const loadAllData = async () => {
    setLoading(true);
    const [cList, ctList, bList] = await Promise.all([
      getAllCountriesAdmin(),
      getAllCitiesAdmin(),
      getAllBranchesAdmin(),
    ]);
    setCountries(cList);
    setCities(ctList);
    setBranches(bList);
    setLoading(false);
  };

  useEffect(() => {
    loadAllData();
  }, []);

  // ==========================================
  // دوال المساعدة للأسماء
  // ==========================================
  const getCountryName = (id: string) =>
    countries.find((c) => c.id === id)?.nameAr || "غير محدد";

  const getCityName = (id: string) =>
    cities.find((c) => c.id === id)?.nameAr || "غير محدد";

  // ==========================================
  // تنفيذ الحذف المؤكد
  // ==========================================
  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      if (deleteTarget.type === "country") {
        await deleteCountryCascade(deleteTarget.id);
      } else if (deleteTarget.type === "city") {
        await deleteCityCascade(deleteTarget.id);
      } else {
        await deleteBranch(deleteTarget.id);
      }
      await loadAllData();
    } finally {
      setIsDeleting(false);
      setDeleteTarget(null);
    }
  };

  // البيانات المفلترة للعرض
  const filteredCities = filterCountryId
    ? cities.filter((c) => c.countryId === filterCountryId)
    : cities;

  const filteredBranches = branches.filter((b) => {
    if (filterCityId) return b.cityId === filterCityId;
    if (filterCountryId) return b.countryId === filterCountryId;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* شريط التنقل الفرعي داخل إدارة المواقع */}
      <div className="flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4 bg-slate-900/70 border border-slate-800 p-4 rounded-2xl">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setSubTab("countries")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
              subTab === "countries"
                ? "bg-amber-500 text-slate-950 shadow"
                : "bg-slate-800 text-slate-300 hover:bg-slate-700"
            }`}
          >
            🌍 الدول ({countries.length})
          </button>

          <button
            onClick={() => setSubTab("cities")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
              subTab === "cities"
                ? "bg-amber-500 text-slate-950 shadow"
                : "bg-slate-800 text-slate-300 hover:bg-slate-700"
            }`}
          >
            🏙️ المدن ({cities.length})
          </button>

          <button
            onClick={() => setSubTab("branches")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
              subTab === "branches"
                ? "bg-amber-500 text-slate-950 shadow"
                : "bg-slate-800 text-slate-300 hover:bg-slate-700"
            }`}
          >
             الفروع والمحلات ({branches.length})
          </button>
        </div>

        {/* زر الإضافة المناسب للقسم الحالي */}
        <div>
          {subTab === "countries" && (
            <button
              onClick={() => {
                setEditingCountry(null);
                setCountryModalOpen(true);
              }}
              className="w-full md:w-auto rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2.5 text-xs font-bold transition shadow cursor-pointer"
            >
              + إضافة دولة جديدة
            </button>
          )}
          {subTab === "cities" && (
            <button
              onClick={() => {
                if (countries.length === 0) {
                  alert("يرجى إضافة دولة أولاً قبل إضافة المدن.");
                  return;
                }
                setEditingCity(null);
                setCityModalOpen(true);
              }}
              className="w-full md:w-auto rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2.5 text-xs font-bold transition shadow cursor-pointer"
            >
              + إضافة مدينة جديدة
            </button>
          )}
          {subTab === "branches" && (
            <button
              onClick={() => {
                if (cities.length === 0) {
                  alert("يرجى إضافة دولة ومدينة أولاً قبل إضافة الفروع.");
                  return;
                }
                setEditingBranch(null);
                setBranchModalOpen(true);
              }}
              className="w-full md:w-auto rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2.5 text-xs font-bold transition shadow cursor-pointer"
            >
              + إضافة فرع جديد
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12 text-slate-400 text-sm">
          جاري تحميل بيانات المواقع والفروع...
        </div>
      ) : (
        <>
          {/* ========================================== */}
          {/* 1. جدول الدول */}
          {/* ========================================== */}
          {subTab === "countries" && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
              {countries.length === 0 ? (
                <div className="p-10 text-center text-slate-400 text-sm">
                  لا توجد دول مضافة بعد. اضغط على «+ إضافة دولة جديدة» للبدء.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-right text-xs">
                    <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
                      <tr>
                        <th className="p-3.5">الترتيب</th>
                        <th className="p-3.5">العلم</th>
                        <th className="p-3.5">اسم الدولة (عربي)</th>
                        <th className="p-3.5">اسم الدولة (إنجليزي)</th>
                        <th className="p-3.5">الحالة</th>
                        <th className="p-3.5 text-center">الإجراءات</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/70">
                      {countries.map((country) => (
                        <tr key={country.id} className="hover:bg-slate-800/40">
                          <td className="p-3.5 font-bold text-slate-300">
                            {country.order}
                          </td>
                          <td className="p-3.5 text-2xl">{country.flag}</td>
                          <td className="p-3.5 font-bold text-amber-300">
                            {country.nameAr}
                          </td>
                          <td className="p-3.5 text-slate-400">
                            {country.nameEn}
                          </td>
                          <td className="p-3.5">
                            <button
                              onClick={async () => {
                                if (!country.id) return;
                                await updateCountry(country.id, {
                                  isActive: !country.isActive,
                                });
                                loadAllData();
                              }}
                              className={`px-2.5 py-1 rounded-full text-[11px] font-bold cursor-pointer ${
                                country.isActive
                                  ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                                  : "bg-slate-800 text-slate-400 border border-slate-700"
                              }`}
                            >
                              {country.isActive ? "مفعّلة" : "مخفية"}
                            </button>
                          </td>
                          <td className="p-3.5">
                            <div className="flex items-center justify-center gap-2">
                              <button
                                onClick={() => {
                                  setEditingCountry(country);
                                  setCountryModalOpen(true);
                                }}
                                className="px-3 py-1.5 rounded-lg bg-slate-800 text-amber-400 hover:bg-amber-500 hover:text-slate-950 font-bold transition cursor-pointer"
                              >
                                تعديل
                              </button>
                              <button
                                onClick={() =>
                                  country.id &&
                                  setDeleteTarget({
                                    id: country.id,
                                    type: "country",
                                  })
                                }
                                className="px-3 py-1.5 rounded-lg bg-red-950 text-red-300 hover:bg-red-600 hover:text-white font-bold transition cursor-pointer"
                              >
                                حذف
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ========================================== */}
          {/* 2. جدول المدن */}
          {/* ========================================== */}
          {subTab === "cities" && (
            <div className="space-y-4">
              {/* فلتر حسب الدولة */}
              <div className="flex items-center gap-3">
                <span className="text-xs text-slate-400 font-bold">
                  تصفية حسب الدولة:
                </span>
                <select
                  value={filterCountryId}
                  onChange={(e) => setFilterCountryId(e.target.value)}
                  className="rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs text-amber-300"
                >
                  <option value="">جميع الدول</option>
                  {countries.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.flag} {c.nameAr}
                    </option>
                  ))}
                </select>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                {filteredCities.length === 0 ? (
                  <div className="p-10 text-center text-slate-400 text-sm">
                    لا توجد مدن مطابقة.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-right text-xs">
                      <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
                        <tr>
                          <th className="p-3.5">الترتيب</th>
                          <th className="p-3.5">الصورة</th>
                          <th className="p-3.5">المدينة</th>
                          <th className="p-3.5">الدولة</th>
                          <th className="p-3.5">الحالة</th>
                          <th className="p-3.5 text-center">الإجراءات</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/70">
                        {filteredCities.map((city) => (
                          <tr key={city.id} className="hover:bg-slate-800/40">
                            <td className="p-3.5 font-bold text-slate-300">
                              {city.order}
                            </td>
                            <td className="p-3.5">
                              {city.images?.[0] ? (
                                <img
                                  src={city.images[0]}
                                  alt={city.nameAr}
                                  className="w-12 h-12 rounded-lg object-cover border border-slate-700"
                                />
                              ) : (
                                <div className="w-12 h-12 rounded-lg bg-slate-800 flex items-center justify-center text-[10px] text-slate-500">
                                  بدون
                                </div>
                              )}
                            </td>
                            <td className="p-3.5">
                              <div className="font-bold text-amber-300">
                                {city.nameAr}
                              </div>
                              <div className="text-[11px] text-slate-400">
                                {city.nameEn}
                              </div>
                            </td>
                            <td className="p-3.5 font-bold text-slate-300">
                              {getCountryName(city.countryId)}
                            </td>
                            <td className="p-3.5">
                              <button
                                onClick={async () => {
                                  if (!city.id) return;
                                  await updateCity(city.id, {
                                    isActive: !city.isActive,
                                  });
                                  loadAllData();
                                }}
                                className={`px-2.5 py-1 rounded-full text-[11px] font-bold cursor-pointer ${
                                  city.isActive
                                    ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                                    : "bg-slate-800 text-slate-400 border border-slate-700"
                                }`}
                              >
                                {city.isActive ? "مفعّلة" : "مخفية"}
                              </button>
                            </td>
                            <td className="p-3.5">
                              <div className="flex items-center justify-center gap-2">
                                <button
                                  onClick={() => {
                                    setEditingCity(city);
                                    setCityModalOpen(true);
                                  }}
                                  className="px-3 py-1.5 rounded-lg bg-slate-800 text-amber-400 hover:bg-amber-500 hover:text-slate-950 font-bold transition cursor-pointer"
                                >
                                  تعديل
                                </button>
                                <button
                                  onClick={() =>
                                    city.id &&
                                    setDeleteTarget({
                                      id: city.id,
                                      type: "city",
                                    })
                                  }
                                  className="px-3 py-1.5 rounded-lg bg-red-950 text-red-300 hover:bg-red-600 hover:text-white font-bold transition cursor-pointer"
                                >
                                  حذف
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ========================================== */}
          {/* 3. جدول الفروع والمحلات */}
          {/* ========================================== */}
          {subTab === "branches" && (
            <div className="space-y-4">
              {/* فلاتر الدولة والمدينة */}
              <div className="flex flex-wrap items-center gap-3">
                <select
                  value={filterCountryId}
                  onChange={(e) => {
                    setFilterCountryId(e.target.value);
                    setFilterCityId("");
                  }}
                  className="rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs text-amber-300"
                >
                  <option value="">جميع الدول</option>
                  {countries.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.flag} {c.nameAr}
                    </option>
                  ))}
                </select>

                <select
                  value={filterCityId}
                  onChange={(e) => setFilterCityId(e.target.value)}
                  className="rounded-xl bg-slate-900 border border-slate-700 px-3 py-2 text-xs text-amber-300"
                >
                  <option value="">جميع المدن</option>
                  {cities
                    .filter(
                      (ct) =>
                        !filterCountryId || ct.countryId === filterCountryId
                    )
                    .map((ct) => (
                      <option key={ct.id} value={ct.id}>
                        {ct.nameAr}
                      </option>
                    ))}
                </select>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                {filteredBranches.length === 0 ? (
                  <div className="p-10 text-center text-slate-400 text-sm">
                    لا توجد فروع مطابقة.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-right text-xs">
                      <thead className="bg-slate-950 text-slate-400 border-b border-slate-800">
                        <tr>
                          <th className="p-3.5">الترتيب</th>
                          <th className="p-3.5">الفرع</th>
                          <th className="p-3.5">المدينة / الدولة</th>
                          <th className="p-3.5">الخريطة</th>
                          <th className="p-3.5">الحالة</th>
                          <th className="p-3.5 text-center">الإجراءات</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/70">
                        {filteredBranches.map((branch) => (
                          <tr key={branch.id} className="hover:bg-slate-800/40">
                            <td className="p-3.5 font-bold text-slate-300">
                              {branch.order}
                            </td>
                            <td className="p-3.5">
                              <div className="font-bold text-amber-300">
                                {branch.nameAr}
                              </div>
                              <div className="text-[11px] text-slate-400 line-clamp-1">
                                {branch.address}
                              </div>
                            </td>
                            <td className="p-3.5 text-slate-300">
                              {getCityName(branch.cityId)} -{" "}
                              <span className="text-slate-400">
                                {getCountryName(branch.countryId)}
                              </span>
                            </td>
                            <td className="p-3.5">
                              {branch.googleMapsUrl ? (
                                <a
                                  href={branch.googleMapsUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-sky-400 hover:underline font-bold"
                                >
                                  معاينة الموقع ↗
                                </a>
                              ) : (
                                <span className="text-slate-500">غير محدد</span>
                              )}
                            </td>
                            <td className="p-3.5">
                              <button
                                onClick={async () => {
                                  if (!branch.id) return;
                                  await updateBranch(branch.id, {
                                    isActive: !branch.isActive,
                                  });
                                  loadAllData();
                                }}
                                className={`px-2.5 py-1 rounded-full text-[11px] font-bold cursor-pointer ${
                                  branch.isActive
                                    ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                                    : "bg-slate-800 text-slate-400 border border-slate-700"
                                }`}
                              >
                                {branch.isActive ? "نشط" : "متوقف"}
                              </button>
                            </td>
                            <td className="p-3.5">
                              <div className="flex items-center justify-center gap-2">
                                <button
                                  onClick={() => {
                                    setEditingBranch(branch);
                                    setBranchModalOpen(true);
                                  }}
                                  className="px-3 py-1.5 rounded-lg bg-slate-800 text-amber-400 hover:bg-amber-500 hover:text-slate-950 font-bold transition cursor-pointer"
                                >
                                  تعديل
                                </button>
                                <button
                                  onClick={() =>
                                    branch.id &&
                                    setDeleteTarget({
                                      id: branch.id,
                                      type: "branch",
                                    })
                                  }
                                  className="px-3 py-1.5 rounded-lg bg-red-950 text-red-300 hover:bg-red-600 hover:text-white font-bold transition cursor-pointer"
                                >
                                  حذف
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}

      {/* ========================================== */}
      {/* المودالات الخاصة بالدول والمدن والفروع */}
      {/* ========================================== */}
      {countryModalOpen && (
        <CountryModal
          initialData={editingCountry}
          onClose={() => setCountryModalOpen(false)}
          onSaved={loadAllData}
        />
      )}

      {cityModalOpen && (
        <CityModal
          countries={countries}
          initialData={editingCity}
          onClose={() => setCityModalOpen(false)}
          onSaved={loadAllData}
        />
      )}

      {branchModalOpen && (
        <BranchModal
          countries={countries}
          cities={cities}
          initialData={editingBranch}
          onClose={() => setBranchModalOpen(false)}
          onSaved={loadAllData}
        />
      )}

      <ConfirmDeleteModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        loading={isDeleting}
      />
    </div>
  );
}

// =====================================================================
// مودال إضافة / تعديل دولة (مع الملء التلقائي الذكي للعلم)
// =====================================================================
function CountryModal({
  initialData,
  onClose,
  onSaved,
}: {
  initialData: ICountry | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [nameAr, setNameAr] = useState(initialData?.nameAr || "");
  const [nameEn, setNameEn] = useState(initialData?.nameEn || "");
  const [flag, setFlag] = useState(initialData?.flag || "");
  const [isAutoFlag, setIsAutoFlag] = useState<boolean>(!initialData?.flag);
  const [isManualOverride, setIsManualOverride] = useState<boolean>(false);
  const [images, setImages] = useState<string[]>(initialData?.images || []);
  const [order, setOrder] = useState<number>(initialData?.order ?? 1);
  const [isActive, setIsActive] = useState<boolean>(
    initialData?.isActive ?? true
  );
  const [saving, setSaving] = useState(false);

  // تحديث العلم تلقائياً عند تغيير الاسم العربي أو الإنجليزي (في الإضافة والتعديل)
  const syncAutoFlag = (nextAr: string, nextEn: string, force = false) => {
    if (isManualOverride && !force) return;
    const detectedFlag = findCountryFlag(nextAr, nextEn);
    if (detectedFlag) {
      setFlag(detectedFlag);
      setIsAutoFlag(true);
      if (force) setIsManualOverride(false);
    }
  };

  const handleNameArChange = (val: string) => {
    setNameAr(val);
    syncAutoFlag(val, nameEn);
  };

  const handleNameEnChange = (val: string) => {
    setNameEn(val);
    syncAutoFlag(nameAr, val);
  };

  const handleManualFlagChange = (val: string) => {
    setFlag(val);
    setIsAutoFlag(false);
    // إذا أفرغ المستخدم الخانة بالكامل، نعيد تفعيل التلقائي تلقائياً
    setIsManualOverride(val.trim().length > 0);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameAr.trim() || !nameEn.trim()) {
      alert("يرجى إدخال اسم الدولة بالعربية والإنجليزية.");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        nameAr: nameAr.trim(),
        nameEn: nameEn.trim(),
        flag: flag.trim() || findCountryFlag(nameAr, nameEn) || "🌍",
        images,
        order: Number(order) || 0,
        isActive,
      };
      if (initialData?.id) {
        await updateCountry(initialData.id, payload);
      } else {
        await createCountry(payload);
      }
      onSaved();
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const canDetectFlag = Boolean(findCountryFlag(nameAr, nameEn));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="w-full max-w-lg rounded-2xl bg-slate-900 border border-slate-800 p-6 shadow-2xl space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h3 className="text-lg font-extrabold text-amber-400">
            {initialData ? "تعديل بيانات الدولة" : "إضافة دولة جديدة"}
          </h3>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white text-lg cursor-pointer"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                اسم الدولة (بالعربية) *
              </label>
              <input
                type="text"
                required
                placeholder="مثال: اليمن"
                value={nameAr}
                onChange={(e) => handleNameArChange(e.target.value)}
                className="w-full rounded-xl bg-slate-950 border border-slate-800 p-2.5 text-xs text-white focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                اسم الدولة (بالإنجليزية) *
              </label>
              <input
                type="text"
                required
                placeholder="Example: Yemen"
                value={nameEn}
                onChange={(e) => handleNameEnChange(e.target.value)}
                className="w-full rounded-xl bg-slate-950 border border-slate-800 p-2.5 text-xs text-white focus:border-amber-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <div className="flex items-center justify-between gap-1 mb-1">
                <label className="text-xs font-bold text-slate-300">
                  علم الدولة (إيموجي)
                </label>

                {isAutoFlag && flag ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-bold text-emerald-400">
                    ✨ تلقائي
                  </span>
                ) : isManualOverride ? (
                  <div className="flex items-center gap-1.5">
                    <span className="rounded-full bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                      يدوي
                    </span>
                    {canDetectFlag && (
                      <button
                        type="button"
                        onClick={() => syncAutoFlag(nameAr, nameEn, true)}
                        className="text-[10px] text-sky-400 hover:underline cursor-pointer"
                        title="استعادة العلم التلقائي"
                      >
                        تحديث
                      </button>
                    )}
                  </div>
                ) : null}
              </div>

              <input
                type="text"
                placeholder="يُعبأ تلقائياً عند كتابة اسم الدولة..."
                value={flag}
                onChange={(e) => handleManualFlagChange(e.target.value)}
                className="w-full rounded-xl bg-slate-950 border border-slate-800 p-2.5 text-base text-center text-white placeholder:text-xs placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                ترتيب الظهور
              </label>
              <input
                type="number"
                value={order}
                onChange={(e) => setOrder(Number(e.target.value))}
                className="w-full rounded-xl bg-slate-950 border border-slate-800 p-2.5 text-xs text-white focus:border-amber-500 focus:outline-none"
              />
            </div>
          </div>

          <MultiImageUploader
            images={images}
            onChange={setImages}
            maxImages={4}
            label="صور معبرة عن الدولة (اختياري)"
          />

          <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="accent-amber-500 w-4 h-4"
            />
            <span>تفعيل ظهور الدولة للعملاء</span>
          </label>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold hover:bg-slate-700 cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-extrabold hover:bg-amber-400 disabled:opacity-50 cursor-pointer"
            >
              {saving ? "جاري الحفظ..." : "حفظ الدولة"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// =====================================================================
// مودال إضافة / تعديل مدينة
// =====================================================================
function CityModal({
  countries,
  initialData,
  onClose,
  onSaved,
}: {
  countries: ICountry[];
  initialData: ICity | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [countryId, setCountryId] = useState(
    initialData?.countryId || countries[0]?.id || ""
  );
  const [nameAr, setNameAr] = useState(initialData?.nameAr || "");
  const [nameEn, setNameEn] = useState(initialData?.nameEn || "");
  const [description, setDescription] = useState(initialData?.description || "");
  const [images, setImages] = useState<string[]>(initialData?.images || []);
  const [order, setOrder] = useState<number>(initialData?.order ?? 1);
  const [isActive, setIsActive] = useState<boolean>(
    initialData?.isActive ?? true
  );
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!countryId || !nameAr.trim() || !nameEn.trim()) {
      alert("يرجى اختيار الدولة وإدخال اسم المدينة بالعربية والإنجليزية.");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        countryId,
        nameAr: nameAr.trim(),
        nameEn: nameEn.trim(),
        description: description.trim(),
        images,
        order: Number(order) || 0,
        isActive,
      };
      if (initialData?.id) {
        await updateCity(initialData.id, payload);
      } else {
        await createCity(payload);
      }
      onSaved();
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="w-full max-w-lg rounded-2xl bg-slate-900 border border-slate-800 p-6 shadow-2xl space-y-4 my-8">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h3 className="text-lg font-extrabold text-amber-400">
            {initialData ? "تعديل بيانات المدينة" : "إضافة مدينة جديدة"}
          </h3>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white text-lg cursor-pointer"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">
              الدولة التابعة لها *
            </label>
            <select
              required
              value={countryId}
              onChange={(e) => setCountryId(e.target.value)}
              className="w-full rounded-xl bg-slate-950 border border-slate-800 p-2.5 text-xs text-amber-300 focus:border-amber-500 focus:outline-none"
            >
              {countries.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.flag} {c.nameAr} ({c.nameEn})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                اسم المدينة (بالعربية) *
              </label>
              <input
                type="text"
                required
                placeholder="مثال: صنعاء"
                value={nameAr}
                onChange={(e) => setNameAr(e.target.value)}
                className="w-full rounded-xl bg-slate-950 border border-slate-800 p-2.5 text-xs text-white focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                اسم المدينة (بالإنجليزية) *
              </label>
              <input
                type="text"
                required
                placeholder="Example: Sana'a"
                value={nameEn}
                onChange={(e) => setNameEn(e.target.value)}
                className="w-full rounded-xl bg-slate-950 border border-slate-800 p-2.5 text-xs text-white focus:border-amber-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">
              وصف مختصر للمدينة
            </label>
            <textarea
              rows={2}
              placeholder="مثال: اكتشف فروع ومحلات واحة أوسان المنتشرة في أحياء العاصمة صنعاء"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl bg-slate-950 border border-slate-800 p-2.5 text-xs text-white focus:border-amber-500 focus:outline-none"
            />
          </div>

          <MultiImageUploader
            images={images}
            onChange={setImages}
            maxImages={4}
            label="صور المدينة (تظهر كعرض شرائح تلقائي)"
          />

          <div className="flex items-center justify-between gap-4">
            <div className="w-32">
              <label className="block text-xs font-bold text-slate-300 mb-1">
                ترتيب الظهور
              </label>
              <input
                type="number"
                value={order}
                onChange={(e) => setOrder(Number(e.target.value))}
                className="w-full rounded-xl bg-slate-950 border border-slate-800 p-2 text-xs text-white"
              />
            </div>

            <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer pt-4">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="accent-amber-500 w-4 h-4"
              />
              <span>تفعيل ظهور المدينة للعملاء</span>
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold hover:bg-slate-700 cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-extrabold hover:bg-amber-400 disabled:opacity-50 cursor-pointer"
            >
              {saving ? "جاري الحفظ..." : "حفظ المدينة"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// =====================================================================
// مودال إضافة / تعديل فرع
// =====================================================================
function BranchModal({
  countries,
  cities,
  initialData,
  onClose,
  onSaved,
}: {
  countries: ICountry[];
  cities: ICity[];
  initialData: IBranch | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const defaultCountryId = initialData?.countryId || countries[0]?.id || "";
  const [countryId, setCountryId] = useState(defaultCountryId);

  const availableCities = cities.filter((c) => c.countryId === countryId);
  const [cityId, setCityId] = useState(
    initialData?.cityId || availableCities[0]?.id || ""
  );

  const [nameAr, setNameAr] = useState(initialData?.nameAr || "");
  const [nameEn, setNameEn] = useState(initialData?.nameEn || "");
  const [description, setDescription] = useState(initialData?.description || "");
  const [address, setAddress] = useState(initialData?.address || "");
  const [images, setImages] = useState<string[]>(initialData?.images || []);
  const [latitude, setLatitude] = useState<string>(
    initialData?.latitude ? String(initialData.latitude) : ""
  );
  const [longitude, setLongitude] = useState<string>(
    initialData?.longitude ? String(initialData.longitude) : ""
  );
  const [googleMapsUrl, setGoogleMapsUrl] = useState(
    initialData?.googleMapsUrl || ""
  );
  const [phone, setPhone] = useState(initialData?.phone || "");
  const [phoneError, setPhoneError] = useState<string>("");
  const [operatingStatus, setOperatingStatus] =
    useState<BranchOperatingStatus>(initialData?.operatingStatus || "OPEN");
  const [order, setOrder] = useState<number>(initialData?.order ?? 1);
  const [isActive, setIsActive] = useState<boolean>(
    initialData?.isActive ?? true
  );
  const [saving, setSaving] = useState(false);

  // تحديث المدينة تلقائياً عند تغيير الدولة
  const handleCountryChange = (newCountryId: string) => {
    setCountryId(newCountryId);
    const firstCity = cities.find((c) => c.countryId === newCountryId);
    setCityId(firstCity?.id || "");
  };

  // توليد رابط Google Maps تلقائياً من الإحداثيات
  const handleGenerateMapLink = () => {
    const latNum = parseFloat(latitude);
    const lngNum = parseFloat(longitude);
    if (isNaN(latNum) || isNaN(lngNum)) {
      alert("يرجى إدخال قيم رقمية صحيحة لخط العرض وخط الطول أولاً.");
      return;
    }
    const generated = buildGoogleMapsUrl(latNum, lngNum);
    setGoogleMapsUrl(generated);
  };

  const handlePhoneChange = (val: string) => {
    setPhone(val);
    const check = validateBranchPhone(val);
    setPhoneError(check.valid ? "" : check.error || "رقم هاتف الفرع غير صالح.");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!countryId || !cityId || !nameAr.trim() || !address.trim()) {
      alert("يرجى تعبئة الحقول الأساسية: الدولة، المدينة، اسم الفرع، والعنوان.");
      return;
    }

    const latNum = latitude ? parseFloat(latitude) : 0;
    const lngNum = longitude ? parseFloat(longitude) : 0;

    if ((latitude && isNaN(latNum)) || (longitude && isNaN(lngNum))) {
      alert("إحداثيات GPS غير صالحة. تأكد من إدخال أرقام صحيحة.");
      return;
    }

    const finalMapUrl = buildGoogleMapsUrl(latNum, lngNum, googleMapsUrl);

    const phoneCheck = validateBranchPhone(phone);
    if (!phoneCheck.valid) {
      setPhoneError(
        phoneCheck.error || "رقم هاتف الفرع يجب أن يتكون من 7 أرقام على الأقل."
      );
      return;
    }
    setPhoneError("");

    setSaving(true);
    try {
      const payload = {
        countryId,
        cityId,
        nameAr: nameAr.trim(),
        nameEn: nameEn.trim() || nameAr.trim(),
        description: description.trim(),
        address: address.trim(),
        images,
        latitude: latNum,
        longitude: lngNum,
        googleMapsUrl: finalMapUrl,
        phone: phone.trim(),
        operatingStatus,
        order: Number(order) || 0,
        isActive,
      };
      if (initialData?.id) {
        await updateBranch(initialData.id, payload);
      } else {
        await createBranch(payload);
      }
      onSaved();
      onClose();
    } catch (err: unknown) {
      const msg =
        (err as { message?: string })?.message || "تعذر حفظ بيانات الفرع.";
      setPhoneError(msg);
      alert(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="w-full max-w-2xl rounded-2xl bg-slate-900 border border-slate-800 p-6 shadow-2xl space-y-4 my-8 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h3 className="text-lg font-extrabold text-amber-400">
            {initialData ? "تعديل بيانات الفرع" : "إضافة فرع / محل جديد"}
          </h3>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white text-lg cursor-pointer"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* اختيار الدولة والمدينة */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                الدولة *
              </label>
              <select
                required
                value={countryId}
                onChange={(e) => handleCountryChange(e.target.value)}
                className="w-full rounded-xl bg-slate-950 border border-slate-800 p-2.5 text-xs text-amber-300 focus:border-amber-500 focus:outline-none"
              >
                {countries.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.flag} {c.nameAr}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                المدينة *
              </label>
              <select
                required
                value={cityId}
                onChange={(e) => setCityId(e.target.value)}
                className="w-full rounded-xl bg-slate-950 border border-slate-800 p-2.5 text-xs text-amber-300 focus:border-amber-500 focus:outline-none"
              >
                {availableCities.length === 0 ? (
                  <option value="">لا توجد مدن لهذه الدولة</option>
                ) : (
                  availableCities.map((ct) => (
                    <option key={ct.id} value={ct.id}>
                      {ct.nameAr}
                    </option>
                  ))
                )}
              </select>
            </div>
          </div>

          {/* اسم الفرع بالعربية والإنجليزية */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                اسم الفرع (بالعربية) *
              </label>
              <input
                type="text"
                required
                placeholder="مثال: فرع شارع هائل"
                value={nameAr}
                onChange={(e) => setNameAr(e.target.value)}
                className="w-full rounded-xl bg-slate-950 border border-slate-800 p-2.5 text-xs text-white focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                اسم الفرع (بالإنجليزية)
              </label>
              <input
                type="text"
                placeholder="Example: Hael Street Branch"
                value={nameEn}
                onChange={(e) => setNameEn(e.target.value)}
                className="w-full rounded-xl bg-slate-950 border border-slate-800 p-2.5 text-xs text-white focus:border-amber-500 focus:outline-none"
              />
            </div>
          </div>

          {/* العنوان التفصيلي */}
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">
              العنوان التفصيلي للفرع *
            </label>
            <input
              type="text"
              required
              placeholder="مثال: صنعاء – شارع هائل – جوار مركز..."
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full rounded-xl bg-slate-950 border border-slate-800 p-2.5 text-xs text-white focus:border-amber-500 focus:outline-none"
            />
          </div>

          {/* وصف مختصر */}
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">
              وصف مختصر / معالم قريبة
            </label>
            <textarea
              rows={2}
              placeholder="وصف يساعد العميل على التعرف على الفرع وأوقات الدوام..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl bg-slate-950 border border-slate-800 p-2.5 text-xs text-white focus:border-amber-500 focus:outline-none"
            />
          </div>

          {/* إحداثيات GPS ورابط Google Maps */}
          <div className="bg-slate-950/70 border border-slate-800 p-3.5 rounded-xl space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-amber-400">
                 إحداثيات GPS ورابط خرائط جوجل
              </span>
              <button
                type="button"
                onClick={handleGenerateMapLink}
                className="text-[11px] bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-amber-300 px-2.5 py-1 rounded-lg font-bold transition cursor-pointer"
              >
                توليد الرابط من الإحداثيات
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">
                  خط العرض (Latitude)
                </label>
                <input
                  type="text"
                  dir="ltr"
                  placeholder="15.3547"
                  value={latitude}
                  onChange={(e) => setLatitude(e.target.value)}
                  className="w-full rounded-lg bg-slate-900 border border-slate-700 p-2 text-xs text-white focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">
                  خط الطول (Longitude)
                </label>
                <input
                  type="text"
                  dir="ltr"
                  placeholder="44.2066"
                  value={longitude}
                  onChange={(e) => setLongitude(e.target.value)}
                  className="w-full rounded-lg bg-slate-900 border border-slate-700 p-2 text-xs text-white focus:border-amber-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] text-slate-400 mb-1">
                رابط Google Maps المباشر
              </label>
              <input
                type="url"
                dir="ltr"
                placeholder="https://maps.google.com/..."
                value={googleMapsUrl}
                onChange={(e) => setGoogleMapsUrl(e.target.value)}
                className="w-full rounded-lg bg-slate-900 border border-slate-700 p-2 text-xs text-sky-300 focus:border-amber-500 focus:outline-none"
              />
            </div>
          </div>

          {/* الهاتف وحالة الفرع والترتيب */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                رقم هاتف الفرع (اختياري - 7 أرقام فأكثر)
              </label>
              <input
                type="text"
                dir="ltr"
                placeholder="967777XXXXXX أو 9665XXXXXXXX"
                value={phone}
                onChange={(e) => handlePhoneChange(e.target.value)}
                className={`w-full rounded-xl bg-slate-950 border p-2.5 text-xs text-white focus:outline-none ${
                  phoneError
                    ? "border-red-500 focus:border-red-500"
                    : "border-slate-800 focus:border-amber-500"
                }`}
              />
              {phoneError && (
                <p className="mt-1 text-[11px] font-bold text-red-400">
                  {phoneError}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                حالة الفرع
              </label>
              <select
                value={operatingStatus}
                onChange={(e) =>
                  setOperatingStatus(e.target.value as BranchOperatingStatus)
                }
                className="w-full rounded-xl bg-slate-950 border border-slate-800 p-2.5 text-xs text-amber-300"
              >
                <option value="OPEN">🟢 مفتوح</option>
                <option value="CLOSED">🔴 مغلق مؤقتاً</option>
                <option value="SOON">🟡 يُفتتح قريباً</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                ترتيب الظهور
              </label>
              <input
                type="number"
                value={order}
                onChange={(e) => setOrder(Number(e.target.value))}
                className="w-full rounded-xl bg-slate-950 border border-slate-800 p-2.5 text-xs text-white"
              />
            </div>
          </div>

          {/* صور الفرع */}
          <MultiImageUploader
            images={images}
            onChange={setImages}
            maxImages={4}
            label="صور الفرع والمحل (حتى 4 صور)"
          />

          <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="accent-amber-500 w-4 h-4"
            />
            <span>تفعيل ظهور الفرع للعملاء</span>
          </label>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold hover:bg-slate-700 cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-extrabold hover:bg-amber-400 disabled:opacity-50 cursor-pointer"
            >
              {saving ? "جاري الحفظ..." : "حفظ الفرع"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}