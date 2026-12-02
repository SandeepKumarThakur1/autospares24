import { clsx, type ClassValue } from "clsx";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export const conditionLabel: Record<string, string> = {
  NEW: "New",
  USED: "Used",
  REFURBISHED: "Refurbished",
  FOR_PARTS: "For parts",
};

export const fuelLabel: Record<string, string> = {
  DIESEL: "Diesel",
  PETROL: "Petrol",
  HYBRID: "Hybrid",
  ELECTRIC: "Electric",
};

export const gearboxLabel: Record<string, string> = { MANUAL: "Manual", AUTOMATIC: "Automatic" };

export function formatKm(km: number | null) {
  return km == null ? "—" : `${new Intl.NumberFormat("en-GB").format(km)} km`;
}
