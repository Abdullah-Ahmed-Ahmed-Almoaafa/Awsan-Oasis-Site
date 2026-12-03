interface CountryEntry {
  flag: string;
  names: string[];
}

const COUNTRIES_DICTIONARY: CountryEntry[] = [
  // الدول العربية
  { flag: "🇾🇪", names: ["اليمن", "الجمهورية اليمنية", "يمن", "yemen", "ye", "yem"] },
  { flag: "🇸🇦", names: ["السعودية", "المملكة العربية السعودية", "سعودية", "saudi arabia", "saudi", "ksa", "sa"] },
  { flag: "🇦🇪", names: ["الامارات", "الامارات العربية المتحدة", "امارات", "uae", "united arab emirates", "emirates", "ae"] },
  { flag: "🇴🇲", names: ["عمان", "سلطنة عمان", "oman", "om"] },
  { flag: "🇰🇼", names: ["الكويت", "دولة الكويت", "كويت", "kuwait", "kw"] },
  { flag: "🇶🇦", names: ["قطر", "دولة قطر", "qatar", "qa"] },
  { flag: "🇧🇭", names: ["البحرين", "مملكة البحرين", "بحرين", "bahrain", "bh"] },
  { flag: "🇯🇴", names: ["الاردن", "المملكة الاردنية الهاشمية", "اردن", "jordan", "jo"] },
  { flag: "🇪🇬", names: ["مصر", "جمهورية مصر العربية", "egypt", "eg"] },
  { flag: "🇮🇶", names: ["العراق", "جمهورية العراق", "عراق", "iraq", "iq"] },
  { flag: "🇸🇾", names: ["سوريا", "الجمهورية العربية السورية", "سورية", "syria", "sy"] },
  { flag: "🇱🇧", names: ["لبنان", "الجمهورية اللبنانية", "lebanon", "lb"] },
  { flag: "🇵🇸", names: ["فلسطين", "دولة فلسطين", "palestine", "ps"] },
  { flag: "🇸🇩", names: ["السودان", "جمهورية السودان", "سودان", "sudan", "sd"] },
  { flag: "🇱🇾", names: ["ليبيا", "دولة ليبيا", "libya", "ly"] },
  { flag: "🇹🇳", names: ["تونس", "الجمهورية التونسية", "tunisia", "tn"] },
  { flag: "🇩🇿", names: ["الجزائر", "الجمهورية الجزائرية", "جزائر", "algeria", "dz"] },
  { flag: "🇲🇦", names: ["المغرب", "المملكة المغربية", "مغرب", "morocco", "ma"] },
  { flag: "🇲🇷", names: ["موريتانيا", "الجمهورية الاسلامية الموريتانية", "mauritania", "mr"] },
  { flag: "🇸🇴", names: ["الصومال", "صومال", "somalia", "so"] },
  { flag: "🇩🇯", names: ["جيبوتي", "djibouti", "dj"] },
  { flag: "🇰🇲", names: ["جزر القمر", "القمر", "comoros", "km"] },

  // دول عالمية رئيسية
  { flag: "🇺🇸", names: ["امريكا", "الولايات المتحدة", "الولايات المتحدة الامريكية", "usa", "us", "united states", "united states of america", "america"] },
  { flag: "🇬🇧", names: ["بريطانيا", "المملكة المتحدة", "انجلترا", "uk", "united kingdom", "great britain", "england", "gb"] },
  { flag: "🇨🇦", names: ["كندا", "canada", "ca"] },
  { flag: "🇦🇺", names: ["استراليا", "australia", "au"] },
  { flag: "🇩🇪", names: ["المانيا", "germany", "de", "deutschland"] },
  { flag: "🇫🇷", names: ["فرنسا", "france", "fr"] },
  { flag: "🇮🇹", names: ["ايطاليا", "italy", "it"] },
  { flag: "🇪🇸", names: ["اسبانيا", "spain", "es"] },
  { flag: "🇳🇱", names: ["هولندا", "netherlands", "holland", "nl"] },
  { flag: "🇧🇪", names: ["بلجيكا", "belgium", "be"] },
  { flag: "🇨🇭", names: ["سويسرا", "switzerland", "ch"] },
  { flag: "🇦🇹", names: ["النمسا", "austria", "at"] },
  { flag: "🇸🇪", names: ["السويد", "sweden", "se"] },
  { flag: "🇳🇴", names: ["النرويج", "norway", "no"] },
  { flag: "🇩🇰", names: ["الدنمارك", "denmark", "dk"] },
  { flag: "🇫🇮", names: ["فنلندا", "finland", "fi"] },
  { flag: "🇵🇱", names: ["بولندا", "poland", "pl"] },
  { flag: "🇬🇷", names: ["اليونان", "greece", "gr"] },
  { flag: "🇵🇹", names: ["البرتغال", "portugal", "pt"] },
  { flag: "🇮🇪", names: ["ايرلندا", "ireland", "ie"] },
  { flag: "🇷🇺", names: ["روسيا", "روسيا الاتحادية", "russia", "russian federation", "ru"] },
  { flag: "🇺🇦", names: ["اوكرانيا", "ukraine", "ua"] },
  { flag: "🇹🇷", names: ["تركيا", "turkey", "turkiye", "tr"] },
  { flag: "🇨🇳", names: ["الصين", "china", "cn"] },
  { flag: "🇯🇵", names: ["اليابان", "japan", "jp"] },
  { flag: "🇰🇷", names: ["كوريا الجنوبية", "كوريا", "south korea", "korea", "kr"] },
  { flag: "🇮🇳", names: ["الهند", "india", "in"] },
  { flag: "🇵🇰", names: ["باكستان", "pakistan", "pk"] },
  { flag: "🇧🇩", names: ["بنغلاديش", "بنجلاديش", "bangladesh", "bd"] },
  { flag: "🇦🇫", names: ["افغانستان", "afghanistan", "af"] },
  { flag: "🇮🇷", names: ["ايران", "iran", "ir"] },
  { flag: "🇲🇾", names: ["ماليزيا", "malaysia", "my"] },
  { flag: "🇮🇩", names: ["اندونيسيا", "indonesia", "id"] },
  { flag: "🇸🇬", names: ["سنغافورة", "singapore", "sg"] },
  { flag: "🇹🇭", names: ["تايلاند", "thailand", "th"] },
  { flag: "🇵🇭", names: ["الفلبين", "فلبين", "philippines", "ph"] },
  { flag: "🇻🇳", names: ["فيتنام", "vietnam", "vn"] },
  { flag: "🇧🇷", names: ["البرازيل", "برازيل", "brazil", "br"] },
  { flag: "🇦🇷", names: ["الارجنتين", "ارجنتين", "argentina", "ar"] },
  { flag: "🇲🇽", names: ["المكسيك", "مكسيك", "mexico", "mx"] },
  { flag: "🇨🇴", names: ["كولومبيا", "colombia", "co"] },
  { flag: "🇨🇱", names: ["تشيلي", "chile", "cl"] },
  { flag: "🇿🇦", names: ["جنوب افريقيا", "south africa", "za"] },
  { flag: "🇳🇬", names: ["نيجيريا", "nigeria", "ng"] },
  { flag: "🇰🇪", names: ["كينيا", "kenya", "ke"] },
  { flag: "🇪🇹", names: ["اثيوبيا", "ethiopia", "et"] },
  { flag: "🇳🇿", names: ["نيوزيلندا", "new zealand", "nz"] },
];

// دالة تطبيع النص لتوحيد الهمزات وإزالة التشكيل والمسافات الزائدة
function normalizeCountryText(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, "") // إزالة التشكيل العربي
    .replace(/[أإآٱ]/g, "ا") // توحيد الألف
    .replace(/ى/g, "ي") // توحيد الياء
    .replace(/ة/g, "ه") // توحيد التاء المربوطة
    .replace(/['’.-]/g, " ")
    .replace(/\s+/g, " ");
}

// خريطة بحث سريعة O(1)
const FLAG_LOOKUP_MAP = new Map<string, string>();
for (const entry of COUNTRIES_DICTIONARY) {
  for (const name of entry.names) {
    FLAG_LOOKUP_MAP.set(normalizeCountryText(name), entry.flag);
  }
}

/**
 * البحث عن علم الدولة بناءً على الاسم العربي أو الإنجليزي
 * يعيد إيموجي العلم في حال التطابق، أو null إذا لم يُعثر على تطابق بعد
 */
export function findCountryFlag(nameAr?: string, nameEn?: string): string | null {
  if (nameAr) {
    const normAr = normalizeCountryText(nameAr);
    if (normAr && FLAG_LOOKUP_MAP.has(normAr)) {
      return FLAG_LOOKUP_MAP.get(normAr)!;
    }
  }

  if (nameEn) {
    const normEn = normalizeCountryText(nameEn);
    if (normEn && FLAG_LOOKUP_MAP.has(normEn)) {
      return FLAG_LOOKUP_MAP.get(normEn)!;
    }
  }

  return null;
}