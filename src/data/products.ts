import type { Product, ProductCondition, Gearbox } from "./types";
import { generations, models, makes, variants, slugify } from "./vehicles";
import { categories } from "./categories";
import { sellers } from "./sellers";

// Deterministic demo catalogue (same output on every run), generated from part
// templates × vehicle generations. prisma/seed.ts inserts exactly these rows.

type Scope = "engine" | "generation" | "fuel" | "drivetrain";
interface Template {
  category: string; // category slug
  name: string;
  scope: Scope;
  price: [number, number]; // EUR
  desc: string;
}

const templates: Template[] = [
  { category: "turbocharger", name: "Turbocharger", scope: "engine", price: [180, 690], desc: "Complete turbocharger unit, shaft play checked, no oil leaks. Removed from a running engine." },
  { category: "engine-control-unit", name: "Engine control unit (ECU)", scope: "engine", price: [90, 380], desc: "Original engine control unit. May require coding to the vehicle immobiliser." },
  { category: "fuel-pump", name: "High-pressure fuel pump", scope: "engine", price: [120, 420], desc: "High-pressure fuel pump, tested on bench. Seals not included." },
  { category: "fuel-injector", name: "Fuel injector", scope: "engine", price: [45, 160], desc: "Single injector, flow-tested. Price per piece." },
  { category: "gearbox", name: "Gearbox", scope: "drivetrain", price: [350, 1450], desc: "Complete gearbox. Smooth shifting before removal, no noises." },
  { category: "front-bumper", name: "Front bumper", scope: "generation", price: [90, 340], desc: "Front bumper cover, minor scratches visible on photos. Parking sensor holes present." },
  { category: "rear-bumper", name: "Rear bumper", scope: "generation", price: [80, 290], desc: "Rear bumper cover in original paint. Mounting clips intact." },
  { category: "bonnet", name: "Bonnet", scope: "generation", price: [110, 360], desc: "Bonnet without dents, original paint." },
  { category: "wing-mirror", name: "Wing mirror, electric", scope: "generation", price: [55, 210], desc: "Electric folding wing mirror with heated glass and indicator." },
  { category: "abs-pump-and-module", name: "ABS pump & control module", scope: "drivetrain", price: [95, 330], desc: "ABS hydraulic unit with control module. Removed from a vehicle with no ABS faults." },
  { category: "alternator", name: "Alternator", scope: "engine", price: [70, 220], desc: "Alternator, output tested at 14.2 V." },
  { category: "instrument-cluster", name: "Instrument cluster", scope: "fuel", price: [60, 240], desc: "Speedometer / instrument cluster. Mileage shown on photos." },
  { category: "shock-absorber", name: "Front shock absorber", scope: "drivetrain", price: [35, 120], desc: "Front shock absorber, no leaks." },
  { category: "brake-caliper", name: "Front brake caliper", scope: "generation", price: [40, 150], desc: "Front brake caliper, pistons move freely." },
  { category: "seat-belt", name: "Front seat belt", scope: "generation", price: [35, 110], desc: "Front seat belt with pretensioner." },
  { category: "head-unit-navigation", name: "Head unit / navigation", scope: "generation", price: [120, 520], desc: "Original head unit with navigation. Code may be required." },
  { category: "headlight", name: "Headlight, LED", scope: "generation", price: [140, 780], desc: "Complete LED headlight, no cracks, all mounting tabs intact." },
  { category: "tail-light", name: "Tail light", scope: "generation", price: [40, 180], desc: "Tail light, no moisture inside." },
  { category: "alloy-wheel", name: "Alloy wheel", scope: "generation", price: [60, 260], desc: "Original alloy wheel, straight, light kerb marks." },
];

// Small deterministic PRNG (mulberry32)
function rng(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = rng(20261123);
const pick = <T,>(a: T[]) => a[Math.floor(rand() * a.length)];
const between = (a: number, b: number) => Math.round(a + rand() * (b - a));
const digits = (n: number) => Array.from({ length: n }, () => Math.floor(rand() * 10)).join("");

const conditions: ProductCondition[] = ["USED", "USED", "USED", "USED", "REFURBISHED", "NEW"];
const colors = ["Black", "White", "Silver", "Grey", "Blue", "Red", null];

export const products: Product[] = [];

let n = 0;
for (const gen of generations) {
  const genVariants = variants.filter((v) => v.generationId === gen.id);
  const model = models.find((m) => m.id === gen.modelId)!;
  const make = makes.find((m) => m.id === model.makeId)!;
  // 5–8 parts per generation
  const count = between(5, 8);
  const used = new Set<number>();
  for (let i = 0; i < count; i++) {
    let ti = Math.floor(rand() * templates.length);
    while (used.has(ti)) ti = (ti + 1) % templates.length;
    used.add(ti);
    const t = templates[ti];
    const donor = pick(genVariants);

    const compatible = genVariants.filter((v) => {
      switch (t.scope) {
        case "engine": return v.engineCode === donor.engineCode && v.fuelType === donor.fuelType;
        case "fuel": return v.fuelType === donor.fuelType;
        case "drivetrain": return v.drivetrain === donor.drivetrain && v.fuelType === donor.fuelType;
        default: return true;
      }
    });

    const category = categories.find((c) => c.slug === t.category)!;
    const seller = pick(sellers);
    const condition = pick(conditions);
    const yearTo = gen.yearTo ?? 2025;
    const year = between(gen.yearFrom, yearTo);
    const oem = `${digits(4)} ${digits(3)} ${digits(3)}`.trim();
    const title = `${make.name} ${model.name} ${gen.code} ${t.name}`;
    n++;
    const gearbox: Gearbox = rand() > 0.55 ? "AUTOMATIC" : "MANUAL";
    products.push({
      id: `pr_${String(n).padStart(4, "0")}`,
      slug: `${slugify(title)}-${n}`,
      title,
      description: t.desc,
      categoryId: category.id,
      sellerId: seller.id,
      priceCents: between(t.price[0], t.price[1]) * 100,
      currency: "EUR",
      condition,
      partNumber: t.scope === "engine" ? `${donor.engineCode ?? "GB"}-${digits(5)}` : `${t.category.slice(0, 3).toUpperCase()}-${digits(6)}`,
      oemNumbers: [oem, `${digits(10)}`],
      stock: condition === "NEW" ? between(2, 12) : rand() > 0.12 ? 1 : 0,
      warrantyMonths: condition === "USED" ? (rand() > 0.6 ? 12 : 0) : 12,
      donor: {
        variantId: donor.id,
        year,
        mileageKm: condition === "NEW" ? null : between(40, 260) * 1000,
        gearbox,
        color: pick(colors),
      },
      compatibleVariantIds: compatible.map((v) => v.id),
      imageCount: between(2, 5),
      createdAt: new Date(Date.UTC(2026, 10, 22) - between(0, 120) * 86400000).toISOString(),
      views: between(20, 3200),
    });
  }
}
