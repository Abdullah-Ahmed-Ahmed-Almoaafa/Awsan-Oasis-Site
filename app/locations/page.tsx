"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ICountry, ICity } from "@/types/location";
import {
  getActiveCountries,
  getAllCitiesAdmin,
} from "@/lib/locations.service";
import CountryCard from "@/components/CountryCard";

export default function LocationsCountriesPage() {
  const [countries, setCountries] = useState<ICountry[]>([]);
  const [cities, setCities] = useState<ICity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      const [activeCountries, allCities] = await Promise.all([
        getActiveCountries(),
        getAllCitiesAdmin(),
      ]);
      setCountries(activeCountries);
      setCities(allCities.filter((c) => c.isActive));
      setLoading(false);
    }
    loadData();
  }, []);

  // حساب عدد المدن النشطة لكل دولة
  const getCitiesCount = (countryId?: string) => {
    if (!countryId) return 0;
    return cities.filter((city) => city.countryId === countryId).length;
  };

  return (
    <div dir="rtl" className="min-h-screen py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8">
      {/* شريط المسار (Breadcrumbs) */}
      <nav className="flex items-center gap-2 text-xs text-slate-400">
        <Link href="/" className="hover:text-amber-400 transition">
          الرئيسية
        </Link>
        <span>/</span>
        <span className="text-amber-400 font-bold">مواقعنا وفروعنا</span>
      </nav>

      {/* ترويسة الصفحة */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <span className="inline-block rounded-full bg-amber-500/10 border border-amber-500/30 px-4 py-1 text-xs font-bold text-amber-400">
          🌍 حضورنا الإقليمي والدولي
        </span>
        <h1 className="text-3xl sm:text-4xl font-black text-amber-400 tracking-tight">
          مواقعنا وفروعنا
        </h1>
        <p className="text-sm text-slate-300 leading-relaxed">
          اختر الدولة لاستكشاف المدن والمحافظات التي تتوفر فيها فروع ومحلات واحة أوسان للعسل اليمني.
        </p>
      </div>

      {/* شبكة عرض الدول */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-72 rounded-xl bg-slate-900/70 border border-slate-800 animate-pulse"
            />
          ))}
        </div>
      ) : countries.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-12 text-center space-y-3">
          <span className="text-4xl block"></span>
          <h3 className="text-lg font-bold text-amber-300">
            لا توجد مواقع مضافة حالياً
          </h3>
          <p className="text-xs text-slate-400">
            يتم تحديث قائمة الدول والفروع بشكل مستمر، يرجى الزيارة لاحقاً.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {countries.map((country) => (
            <CountryCard
              key={country.id}
              country={country}
              citiesCount={getCitiesCount(country.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}