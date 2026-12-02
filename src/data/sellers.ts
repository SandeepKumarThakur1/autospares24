import type { Seller } from "./types";

// Fictional demo sellers.
export const sellers: Seller[] = [
  { id: "sl_northline", storeName: "Northline Auto Recycling", slug: "northline-auto-recycling", city: "Vilnius", country: "LT", rating: 4.8, reviewCount: 1240, verified: true, memberSince: 2016 },
  { id: "sl_baltic", storeName: "Baltic Dismantlers", slug: "baltic-dismantlers", city: "Kaunas", country: "LT", rating: 4.6, reviewCount: 860, verified: true, memberSince: 2018 },
  { id: "sl_daugava", storeName: "Daugava Motor Parts", slug: "daugava-motor-parts", city: "Riga", country: "LV", rating: 4.7, reviewCount: 530, verified: true, memberSince: 2019 },
  { id: "sl_harbour", storeName: "Harbour Car Parts", slug: "harbour-car-parts", city: "Tallinn", country: "EE", rating: 4.4, reviewCount: 310, verified: false, memberSince: 2021 },
  { id: "sl_vistula", storeName: "Vistula Auto Salvage", slug: "vistula-auto-salvage", city: "Warsaw", country: "PL", rating: 4.5, reviewCount: 980, verified: true, memberSince: 2017 },
  { id: "sl_rhein", storeName: "Rheinpark Teile", slug: "rheinpark-teile", city: "Cologne", country: "DE", rating: 4.9, reviewCount: 2100, verified: true, memberSince: 2015 },
  { id: "sl_iberia", storeName: "Iberia Recambios", slug: "iberia-recambios", city: "Valencia", country: "ES", rating: 4.3, reviewCount: 410, verified: false, memberSince: 2022 },
];

export const countryNames: Record<string, string> = {
  LT: "Lithuania", LV: "Latvia", EE: "Estonia", PL: "Poland", DE: "Germany", ES: "Spain",
};
