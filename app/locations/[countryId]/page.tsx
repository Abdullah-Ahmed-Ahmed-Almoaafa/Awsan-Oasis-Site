"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { ICountry, ICity, IBranch } from "@/types/location";
import {
  getCountryById,
  getActiveCitiesByCountry,
  getAllBranchesAdmin,
} from "@/lib/locations.service";
import CityCard from "@/components/CityCard";

export default function CountryCitiesPage({
  params,
}: {
  params: Promise<{ countryId: string }>;
}) {
  const { countryId } = use(params);

  const [country, setCountry] = useState<ICountry | null>(null);
  const [cities, setCities] = useState<ICity[]>([]);
  const [branches, setBranches] = useState<IBranch[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadCountryData() {
      setLoading(true);
      const [countryData, activeCities, allBranches] = await Promise.all([
        getCountryById(countryId),
        getActiveCitiesByCountry(countryId),
        getAllBranchesAdmin(),
      ]);
      setCountry(countryData);
      setCities(activeCities);
      setBranches(allBranches.filter((b) => b.isActive));
      setLoading(false);
    }
    loadCountryData();
  }, [countryId]);

  // حساب عدد الفروع النشطة داخل كل مدينة
  const getBranchesCount = (cityId?: string) => {
    if (!cityId) return 0;
    return branches.filter((b) => b.cityId === cityId).length;
  };

  return (
    <div dir="rtl" className="min-h-screen py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
      {/* شريط المسار (Breadcrumbs) وزر العودة */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
        <nav className="flex items-center flex-wrap gap-2 text-xs text-slate-400">
          <Link href="/" className="hover:text-amber-400 transition">
            الرئيسية
          </Link>
          <span>/</span>
          <Link href="/locations" className="hover:text-amber-400 transition">
            مواقعنا
          </Link>
          <span>/</span>
          <span className="text-amber-400 font-bold">
            {country ? `${country.flag} ${country.nameAr}` : "المدن"}
          </span>
        </nav>

        {/* <Link
          href="/locations"
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 border border-slate-800 px-4 py-2 text-xs font-bold text-amber-400 hover:bg-slate-800 hover:border-amber-500/40 transition self-start sm:self-auto"
        >
          <span>→</span>
          <span>العودة إلى قائمة الدول</span>
        </Link> */}
      </div>

      {/* ترويسة الدولة */}
      {/* {!loading && country && (
        <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="text-5xl">{country.flag}</span>
            <div>
              <h1 className="text-2xl sm:text-3xl font-black text-amber-400">
                فروعنا في {country.nameAr}
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 mt-1">
                اختر المدينة أو المحافظة لعرض عناوين ومواقع الفروع المتوفرة فيها.
              </p>
            </div>
          </div>

          <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 px-4 py-2 text-xs font-bold text-amber-300">
            عدد المدن المتوفرة: {cities.length}
          </div>
        </div>
      )} */}

      {/* شبكة عرض المدن */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-80 rounded-xl bg-slate-900/70 border border-slate-800 animate-pulse"
            />
          ))}
        </div>
      ) : !country ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-12 text-center space-y-4">
          <h3 className="text-lg font-bold text-red-400">
            لم يتم العثور على هذه الدولة
          </h3>
          <Link
            href="/locations"
            className="inline-block rounded-xl bg-amber-500 px-5 py-2.5 text-xs font-bold text-slate-950"
          >
            العودة إلى قائمة الدول
          </Link>
        </div>
      ) : cities.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-12 text-center space-y-3">
          <span className="text-4xl block">🏙️</span>
          <h3 className="text-lg font-bold text-amber-300">
            لا توجد مدن مضافة في {country.nameAr} حالياً
          </h3>
          <p className="text-xs text-slate-400">
            نعمل على التوسع قريباً في مدن جديدة.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {cities.map((city) => (
            <CityCard
              key={city.id}
              city={city}
              countryId={countryId}
              branchesCount={getBranchesCount(city.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}