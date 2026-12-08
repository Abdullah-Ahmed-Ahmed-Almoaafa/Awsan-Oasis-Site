import {
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  writeBatch,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase.config";
import { ICountry, ICity, IBranch } from "@/types/location";

const COUNTRIES_COL = "countries";
const CITIES_COL = "cities";
const BRANCHES_COL = "branches";

// ==========================================
// دوال مساعدة للروابط والإحداثيات
// ==========================================

export function buildGoogleMapsUrl(
  lat?: number,
  lng?: number,
  customUrl?: string
): string {
  if (customUrl && customUrl.trim().startsWith("http")) {
    return customUrl.trim();
  }
  if (
    typeof lat === "number" &&
    typeof lng === "number" &&
    !isNaN(lat) &&
    !isNaN(lng) &&
    (lat !== 0 || lng !== 0)
  ) {
    return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
  }
  return "";
}

/**
 * تنظيف رقم الهاتف لصيغة دولية مناسبة لرابط wa.me
 * يزيل المسافات والرموز والصفرين البادئين (00) دون افتراض مفتاح دولة واحد
 */
export function normalizeWhatsAppPhone(phone?: string): string {
  if (!phone) return "";
  let digits = phone.replace(/[^\d]/g, "");
  if (!digits) return "";

  // إزالة 00 في البداية إن وجدت (مثلاً 009665... -> 9665... أو 001... -> 1...)
  if (digits.startsWith("00")) {
    digits = digits.slice(2);
  }

  // التحقق من أن طول الرقم ضمن النطاق الدولي المنطقي (7 إلى 15 رقماً)
  if (digits.length < 7 || digits.length > 15) {
    return "";
  }

  return digits;
}

/**
 * إنشاء رابط واتساب رسمي لطلب العنوان التفصيلي للفرع
 */
export function buildBranchWhatsAppUrl(
  phone?: string,
  branchName?: string,
  branchAddress?: string
): string {
  const cleanPhone = normalizeWhatsAppPhone(phone);
  if (!cleanPhone) return "";

  const targetBranch = branchName?.trim() || "الفرع";
  const addressHint = branchAddress?.trim()
    ? `\nالعنوان المسجل: ${branchAddress.trim()}`
    : "";

  const message = [
    "السلام عليكم ورحمة الله وبركاته،",
    `أود الاستفسار وطلب تزويدي بالعنوان التفصيلي الدقيق وأقرب المعالم للوصول إلى (${targetBranch}).${addressHint}`,
    "شاكر لتعاونكم.",
  ].join("\n");

  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}

/**
 * التحقق من صحة رقم هاتف الفرع:
 * - يُسمح بتركه فارغاً (لأنه اختياري).
 * - إذا تم إدخال قيمة، يجب أن يحتوي الرقم (بعد إزالة الرموز و 00 البادئة) على 7 أرقام على الأقل.
 */
export function validateBranchPhone(phone?: string): {
  valid: boolean;
  digits: string;
  error?: string;
} {
  const trimmed = (phone ?? "").trim();
  if (!trimmed) {
    return { valid: true, digits: "" };
  }

  let digits = trimmed.replace(/[^\d]/g, "");
  if (digits.startsWith("00")) {
    digits = digits.slice(2);
  }

  if (digits.length < 7) {
    return {
      valid: false,
      digits,
      error: "رقم هاتف الفرع يجب أن يتكون من 7 أرقام على الأقل.",
    };
  }

  return { valid: true, digits };
}

// ==========================================
// 1. خدمات الدول (Countries)
// ==========================================

export async function getActiveCountries(): Promise<ICountry[]> {
  try {
    const q = query(
      collection(db, COUNTRIES_COL),
      where("isActive", "==", true)
    );
    const snapshot = await getDocs(q);
    const list = snapshot.docs.map((d) => ({
      id: d.id,
      ...d.data(),
    })) as ICountry[];
    return list.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  } catch (error) {
    console.error("Error fetching active countries:", error);
    return [];
  }
}

export async function getAllCountriesAdmin(): Promise<ICountry[]> {
  try {
    const snapshot = await getDocs(collection(db, COUNTRIES_COL));
    const list = snapshot.docs.map((d) => ({
      id: d.id,
      ...d.data(),
    })) as ICountry[];
    return list.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  } catch (error) {
    console.error("Error fetching all countries:", error);
    return [];
  }
}

export async function getCountryById(id: string): Promise<ICountry | null> {
  try {
    const snap = await getDoc(doc(db, COUNTRIES_COL, id));
    if (!snap.exists()) return null;
    return { id: snap.id, ...snap.data() } as ICountry;
  } catch (error) {
    console.error("Error fetching country by id:", error);
    return null;
  }
}

export async function createCountry(data: Omit<ICountry, "id">): Promise<string> {
  const docRef = await addDoc(collection(db, COUNTRIES_COL), {
    ...data,
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function updateCountry(
  id: string,
  data: Partial<ICountry>
): Promise<void> {
  await updateDoc(doc(db, COUNTRIES_COL, id), data);
}

export async function deleteCountryCascade(countryId: string): Promise<void> {
  const batch = writeBatch(db);

  const branchesQ = query(
    collection(db, BRANCHES_COL),
    where("countryId", "==", countryId)
  );
  const branchesSnap = await getDocs(branchesQ);
  branchesSnap.forEach((b) => batch.delete(b.ref));

  const citiesQ = query(
    collection(db, CITIES_COL),
    where("countryId", "==", countryId)
  );
  const citiesSnap = await getDocs(citiesQ);
  citiesSnap.forEach((c) => batch.delete(c.ref));

  batch.delete(doc(db, COUNTRIES_COL, countryId));
  await batch.commit();
}

// ==========================================
// 2. خدمات المدن (Cities)
// ==========================================

export async function getActiveCitiesByCountry(
  countryId: string
): Promise<ICity[]> {
  try {
    const q = query(
      collection(db, CITIES_COL),
      where("countryId", "==", countryId),
      where("isActive", "==", true)
    );
    const snapshot = await getDocs(q);
    const list = snapshot.docs.map((d) => ({
      id: d.id,
      ...d.data(),
    })) as ICity[];
    return list.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  } catch (error) {
    console.error("Error fetching active cities:", error);
    return [];
  }
}

export async function getAllCitiesAdmin(countryId?: string): Promise<ICity[]> {
  try {
    const q = countryId
      ? query(collection(db, CITIES_COL), where("countryId", "==", countryId))
      : collection(db, CITIES_COL);
    const snapshot = await getDocs(q);
    const list = snapshot.docs.map((d) => ({
      id: d.id,
      ...d.data(),
    })) as ICity[];
    return list.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  } catch (error) {
    console.error("Error fetching admin cities:", error);
    return [];
  }
}

export async function getCityById(id: string): Promise<ICity | null> {
  try {
    const snap = await getDoc(doc(db, CITIES_COL, id));
    if (!snap.exists()) return null;
    return { id: snap.id, ...snap.data() } as ICity;
  } catch (error) {
    console.error("Error fetching city by id:", error);
    return null;
  }
}

export async function createCity(data: Omit<ICity, "id">): Promise<string> {
  const docRef = await addDoc(collection(db, CITIES_COL), {
    ...data,
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function updateCity(
  id: string,
  data: Partial<ICity>
): Promise<void> {
  await updateDoc(doc(db, CITIES_COL, id), data);
}

export async function deleteCityCascade(cityId: string): Promise<void> {
  const batch = writeBatch(db);

  const branchesQ = query(
    collection(db, BRANCHES_COL),
    where("cityId", "==", cityId)
  );
  const branchesSnap = await getDocs(branchesQ);
  branchesSnap.forEach((b) => batch.delete(b.ref));

  batch.delete(doc(db, CITIES_COL, cityId));
  await batch.commit();
}

// ==========================================
// 3. خدمات الفروع (Branches)
// ==========================================

export async function getActiveBranchesByCity(
  cityId: string
): Promise<IBranch[]> {
  try {
    const q = query(
      collection(db, BRANCHES_COL),
      where("cityId", "==", cityId),
      where("isActive", "==", true)
    );
    const snapshot = await getDocs(q);
    const list = snapshot.docs.map((d) => ({
      id: d.id,
      ...d.data(),
    })) as IBranch[];
    return list.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  } catch (error) {
    console.error("Error fetching active branches:", error);
    return [];
  }
}

export async function getAllBranchesAdmin(cityId?: string): Promise<IBranch[]> {
  try {
    const q = cityId
      ? query(collection(db, BRANCHES_COL), where("cityId", "==", cityId))
      : collection(db, BRANCHES_COL);
    const snapshot = await getDocs(q);
    const list = snapshot.docs.map((d) => ({
      id: d.id,
      ...d.data(),
    })) as IBranch[];
    return list.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  } catch (error) {
    console.error("Error fetching admin branches:", error);
    return [];
  }
}

export async function createBranch(data: Omit<IBranch, "id">): Promise<string> {
  const phoneCheck = validateBranchPhone(data.phone);
  if (!phoneCheck.valid) {
    throw new Error(phoneCheck.error || "رقم هاتف الفرع غير صالح.");
  }

  const docRef = await addDoc(collection(db, BRANCHES_COL), {
    ...data,
    phone: (data.phone ?? "").trim(),
    googleMapsUrl: buildGoogleMapsUrl(
      data.latitude,
      data.longitude,
      data.googleMapsUrl
    ),
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function updateBranch(
  id: string,
  data: Partial<IBranch>
): Promise<void> {
  const payload = { ...data };

  if (payload.phone !== undefined) {
    const phoneCheck = validateBranchPhone(payload.phone);
    if (!phoneCheck.valid) {
      throw new Error(phoneCheck.error || "رقم هاتف الفرع غير صالح.");
    }
    payload.phone = payload.phone.trim();
  }

  if (
    payload.latitude !== undefined ||
    payload.longitude !== undefined ||
    payload.googleMapsUrl !== undefined
  ) {
    payload.googleMapsUrl = buildGoogleMapsUrl(
      payload.latitude,
      payload.longitude,
      payload.googleMapsUrl
    );
  }
  await updateDoc(doc(db, BRANCHES_COL, id), payload);
}

export async function deleteBranch(id: string): Promise<void> {
  await deleteDoc(doc(db, BRANCHES_COL, id));
}