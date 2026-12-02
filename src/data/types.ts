// Shared domain types. They mirror the Prisma models in prisma/schema.prisma,
// so swapping the in-memory catalogue for real database queries later
// does not change any component.

export type FuelType = "DIESEL" | "PETROL" | "HYBRID" | "ELECTRIC";
export type Drivetrain = "FWD" | "RWD" | "AWD";
export type Gearbox = "MANUAL" | "AUTOMATIC";
export type ProductCondition = "NEW" | "USED" | "REFURBISHED" | "FOR_PARTS";

export interface VehicleMake {
  id: string;
  name: string;
  slug: string;
  popular?: boolean;
}

export interface VehicleModel {
  id: string;
  makeId: string;
  name: string;
  slug: string;
}

export interface VehicleGeneration {
  id: string;
  modelId: string;
  code: string; // "F30"
  yearFrom: number;
  yearTo: number | null;
}

export interface VehicleVariant {
  id: string;
  generationId: string;
  name: string; // "320d xDrive"
  engineCode: string | null;
  fuelType: FuelType;
  powerKw: number;
  engineCc: number;
  drivetrain: Drivetrain;
}

/** A variant with its full hierarchy resolved — used for display. */
export interface VehicleSelection {
  make: VehicleMake;
  model: VehicleModel;
  generation: VehicleGeneration;
  variant: VehicleVariant;
  label: string; // "BMW 3 Series F30 320d"
}

export interface Category {
  id: string;
  parentId: string | null;
  name: string;
  slug: string;
  icon: string; // lucide icon key, see components/product/category-icon.tsx
}

export interface Seller {
  id: string;
  storeName: string;
  slug: string;
  city: string;
  country: string; // ISO code
  rating: number; // 0–5
  reviewCount: number;
  verified: boolean;
  memberSince: number;
}

export interface Product {
  id: string;
  slug: string;
  title: string;
  description: string;
  categoryId: string;
  sellerId: string;
  priceCents: number;
  currency: "EUR";
  condition: ProductCondition;
  partNumber: string;
  oemNumbers: string[];
  stock: number;
  warrantyMonths: number;
  /** Data about the donor vehicle the part was removed from. */
  donor: {
    variantId: string;
    year: number;
    mileageKm: number | null;
    gearbox: Gearbox;
    color: string | null;
  };
  /** ProductVehicleCompatibility rows — variant ids this part fits. */
  compatibleVariantIds: string[];
  imageCount: number;
  /** Uploaded photos (primary first). Empty → a category placeholder is shown. */
  images?: { id: string; url: string }[];
  status?: "DRAFT" | "ACTIVE" | "INACTIVE" | "ARCHIVED";
  createdAt: string; // ISO
  views: number;
}
