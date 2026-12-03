"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { ICountry, ICity, IBranch } from "@/types/location";
import {
  getCountryById,
  getCityById,
  getActiveBranchesByCity,
} from "@/lib/locations.service";
import BranchCard from "@/components/BranchCard";

export default function CityBranchesPage({
  params,
}: {
  params: Promise<{ countryId: string; cityId: string }>;
}) {
  const { countryId, cityId } = use(params);

  const [country, setCountry] = useState<ICountry | null>(null);
  const [city, setCity] = useState<ICity | null>(null);
  const [branches, setBranches] = useState<IBranch[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadCityBranches() {
      setLoading(true);
      const [countryData, cityData, activeBranches] = await Promise.all([
        getCountryById(countryId),
        getCityById(cityId),
        getActiveBranchesByCity(cityId),
      ]);
      setCountry(countryData);
      setCity(cityData);
      setBranches(activeBranches);
      setLoading(false);
    }
    loadCityBranches();
  }, [countryId, cityId]);

  return (
    <div dir="rtl" className="min-h-screen py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
      {/* شريط المسار (Breadcrumbs) وأزرار العودة السريعة */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
        <nav className="flex items-center flex-wrap gap-2 text-xs text-slate-400">
          <Link href="/" className="hover:text-amber-400 transition">
            الرئيسية
          </Link>
          <span>/</span>
          <Link href="/locations" className="hover:text-amber-400 transition">
            مواقعنا
          </Link>
          <span>/</span>
          <Link
            href={`/locations/${countryId}`}
            className="hover:text-amber-400 transition"
          >
            {country ? `${country.flag} ${country.nameAr}` : "الدولة"}
          </Link>
          <span>/</span>
          <span className="text-amber-400 font-bold">
            {city ? city.nameAr : "الفروع"}
          </span>
        </nav>

        {/* <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/locations/${countryId}`}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 border border-slate-800 px-3.5 py-2 text-xs font-bold text-amber-400 hover:bg-slate-800 transition"
          >
            <span>→</span>
            <span>العودة إلى المدن</span>
          </Link>
          <Link
            href="/locations"
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900/60 border border-slate-800 px-3.5 py-2 text-xs font-bold text-slate-300 hover:text-amber-300 transition"
          >
            <span>🌍 قائمة الدول</span>
          </Link>
        </div> */}
      </div>

      {/* ترويسة المدينة */}
      {/* {!loading && city && (
        <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              {country && <span className="text-xl">{country.flag}</span>}
              <h1 className="text-2xl sm:text-3xl font-black text-amber-400">
                فروع ومحلات {city.nameAr}
              </h1>
            </div>
            {city.description && (
              <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
                {city.description}
              </p>
            )}
          </div>

          <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 px-4 py-2 text-xs font-bold text-amber-300 flex-shrink-0">
            عدد الفروع: {branches.length}
          </div>
        </div>
      )} */}

      {/* شبكة عرض الفروع */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-96 rounded-xl bg-slate-900/70 border border-slate-800 animate-pulse"
            />
          ))}
        </div>
      ) : !city ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-12 text-center space-y-4">
          <h3 className="text-lg font-bold text-red-400">
            لم يتم العثور على هذه المدينة
          </h3>
          <Link
            href={`/locations/${countryId}`}
            className="inline-block rounded-xl bg-amber-500 px-5 py-2.5 text-xs font-bold text-slate-950"
          >
            العودة إلى قائمة المدن
          </Link>
        </div>
      ) : branches.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-12 text-center space-y-3">
          <span className="text-4xl block">🏪</span>
          <h3 className="text-lg font-bold text-amber-300">
            لا توجد فروع نشطة في {city.nameAr} حالياً
          </h3>
          <p className="text-xs text-slate-400">
            سيتم إضافة عناوين فروعنا في هذه المدينة قريباً.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {branches.map((branch) => (
            <BranchCard key={branch.id} branch={branch} />
          ))}
        </div>
      )}
    </div>
  );
}