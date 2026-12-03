export type BranchOperatingStatus = "OPEN" | "CLOSED" | "SOON";

export interface ICountry {
  id?: string;
  nameAr: string;
  nameEn: string;
  flag: string;
  images?: string[];
  order: number;
  isActive: boolean;
  createdAt?: any;
}

export interface ICity {
  id?: string;
  countryId: string;
  nameAr: string;
  nameEn: string;
  description: string;
  images: string[];
  order: number;
  isActive: boolean;
  createdAt?: any;
}

export interface IBranch {
  id?: string;
  countryId: string;
  cityId: string;
  nameAr: string;
  nameEn: string;
  description: string;
  address: string;
  images: string[];
  latitude: number;
  longitude: number;
  googleMapsUrl: string;
  phone?: string;
  operatingStatus?: BranchOperatingStatus;
  order: number;
  isActive: boolean;
  createdAt?: any;
}