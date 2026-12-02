import type { VehicleGeneration, VehicleMake, VehicleModel, VehicleVariant, FuelType, Drivetrain } from "./types";

// Seed vehicle catalogue: Make → Model → Generation → Variant.
// Makes without models still appear in the A–Z list; extend through
// prisma/seed.ts or the admin vehicle importer later.

const makeNames: [string, boolean?][] = [
  ["Alfa Romeo"], ["Audi", true], ["BMW", true], ["Chevrolet"], ["Citroën", true], ["Dacia"], ["Fiat"],
  ["Ford", true], ["Honda", true], ["Hyundai", true], ["Jaguar"], ["Jeep"], ["Kia", true], ["Land Rover", true],
  ["Lexus"], ["Mazda", true], ["Mercedes-Benz", true], ["Mini"], ["Mitsubishi"], ["Nissan", true], ["Opel", true],
  ["Peugeot", true], ["Porsche"], ["Renault", true], ["Seat"], ["Škoda", true], ["Subaru"], ["Suzuki"],
  ["Tesla"], ["Toyota", true], ["Volkswagen", true], ["Volvo", true],
];

const slugify = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export const makes: VehicleMake[] = makeNames.map(([name, popular]) => ({
  id: `mk_${slugify(name)}`,
  name,
  slug: slugify(name),
  popular: !!popular,
}));

export const models: VehicleModel[] = [];
export const generations: VehicleGeneration[] = [];
export const variants: VehicleVariant[] = [];

type V = [name: string, engineCode: string | null, fuel: FuelType, kw: number, cc: number, drive?: Drivetrain];
type G = { code: string; from: number; to: number | null; variants: V[] };

function add(makeSlug: string, modelName: string, gens: G[]) {
  const makeId = `mk_${makeSlug}`;
  const modelSlug = slugify(modelName);
  const modelId = `md_${makeSlug}_${modelSlug}`;
  models.push({ id: modelId, makeId, name: modelName, slug: modelSlug });
  for (const g of gens) {
    const genId = `gn_${makeSlug}_${modelSlug}_${slugify(g.code)}`;
    generations.push({ id: genId, modelId, code: g.code, yearFrom: g.from, yearTo: g.to });
    for (const [name, engineCode, fuelType, powerKw, engineCc, drivetrain = "FWD"] of g.variants) {
      variants.push({
        id: `vr_${makeSlug}_${modelSlug}_${slugify(g.code)}_${slugify(name)}`,
        generationId: genId,
        name,
        engineCode,
        fuelType,
        powerKw,
        engineCc,
        drivetrain,
      });
    }
  }
}

// ── BMW ──────────────────────────────────────────────
add("bmw", "3 Series", [
  { code: "E90", from: 2005, to: 2012, variants: [
    ["318d", "N47D20", "DIESEL", 105, 1995, "RWD"], ["320d", "N47D20", "DIESEL", 135, 1995, "RWD"],
    ["320i", "N46B20", "PETROL", 115, 1995, "RWD"], ["330d", "N57D30", "DIESEL", 180, 2993, "RWD"]] },
  { code: "F30", from: 2012, to: 2019, variants: [
    ["316d", "N47D20", "DIESEL", 85, 1995, "RWD"], ["318d", "B47D20", "DIESEL", 110, 1995, "RWD"],
    ["320d", "B47D20", "DIESEL", 140, 1995, "RWD"], ["320d xDrive", "B47D20", "DIESEL", 140, 1995, "AWD"],
    ["330i", "B48B20", "PETROL", 185, 1998, "RWD"]] },
  { code: "G20", from: 2019, to: null, variants: [
    ["318d", "B47D20", "DIESEL", 110, 1995, "RWD"], ["320d", "B47D20", "DIESEL", 140, 1995, "RWD"],
    ["330e", "B48B20", "HYBRID", 215, 1998, "RWD"]] },
]);
add("bmw", "5 Series", [
  { code: "F10", from: 2010, to: 2017, variants: [
    ["520d", "N47D20", "DIESEL", 135, 1995, "RWD"], ["525d", "N57D30", "DIESEL", 160, 2993, "RWD"],
    ["530d", "N57D30", "DIESEL", 190, 2993, "RWD"]] },
  { code: "G30", from: 2017, to: 2023, variants: [
    ["520d", "B47D20", "DIESEL", 140, 1995, "RWD"], ["530d xDrive", "B57D30", "DIESEL", 210, 2993, "AWD"]] },
]);
add("bmw", "X5", [
  { code: "F15", from: 2013, to: 2018, variants: [
    ["xDrive30d", "N57D30", "DIESEL", 190, 2993, "AWD"], ["xDrive40d", "N57D30", "DIESEL", 230, 2993, "AWD"]] },
]);

// ── Mercedes-Benz ───────────────────────────────────
add("mercedes-benz", "C-Class", [
  { code: "W204", from: 2007, to: 2014, variants: [
    ["C200 CDI", "OM651", "DIESEL", 100, 2143, "RWD"], ["C220 CDI", "OM651", "DIESEL", 125, 2143, "RWD"]] },
  { code: "W205", from: 2014, to: 2021, variants: [
    ["C200", "M274", "PETROL", 135, 1991, "RWD"], ["C220d", "OM651", "DIESEL", 125, 2143, "RWD"],
    ["C220d 4MATIC", "OM651", "DIESEL", 125, 2143, "AWD"], ["C300", "M274", "PETROL", 180, 1991, "RWD"]] },
]);
add("mercedes-benz", "E-Class", [
  { code: "W212", from: 2009, to: 2016, variants: [
    ["E220 CDI", "OM651", "DIESEL", 125, 2143, "RWD"], ["E350 CDI", "OM642", "DIESEL", 170, 2987, "RWD"]] },
  { code: "W213", from: 2016, to: 2023, variants: [
    ["E220d", "OM654", "DIESEL", 143, 1950, "RWD"], ["E300", "M264", "PETROL", 190, 1991, "RWD"]] },
]);
add("mercedes-benz", "Sprinter", [
  { code: "W906", from: 2006, to: 2018, variants: [
    ["313 CDI", "OM651", "DIESEL", 95, 2143, "RWD"], ["316 CDI", "OM651", "DIESEL", 120, 2143, "RWD"]] },
]);

// ── Volkswagen ──────────────────────────────────────
add("volkswagen", "Golf", [
  { code: "Mk6", from: 2008, to: 2012, variants: [
    ["1.6 TDI", "CAYC", "DIESEL", 77, 1598], ["2.0 TDI", "CFFB", "DIESEL", 103, 1968], ["1.4 TSI", "CAXA", "PETROL", 90, 1390]] },
  { code: "Mk7", from: 2012, to: 2020, variants: [
    ["1.6 TDI", "CLHA", "DIESEL", 81, 1598], ["2.0 TDI", "CRBC", "DIESEL", 110, 1968],
    ["1.4 TSI", "CZDA", "PETROL", 92, 1395], ["GTI", "CHHA", "PETROL", 162, 1984]] },
]);
add("volkswagen", "Passat", [
  { code: "B7", from: 2010, to: 2014, variants: [
    ["1.6 TDI", "CAYC", "DIESEL", 77, 1598], ["2.0 TDI", "CFFB", "DIESEL", 103, 1968]] },
  { code: "B8", from: 2014, to: 2023, variants: [
    ["1.6 TDI", "DCXA", "DIESEL", 88, 1598], ["2.0 TDI", "DFCA", "DIESEL", 110, 1968],
    ["2.0 TDI 4Motion", "DFHA", "DIESEL", 140, 1968, "AWD"]] },
]);
add("volkswagen", "Tiguan", [
  { code: "AD1", from: 2016, to: 2024, variants: [
    ["2.0 TDI", "DFGA", "DIESEL", 110, 1968], ["2.0 TDI 4Motion", "DFHA", "DIESEL", 140, 1968, "AWD"]] },
]);

// ── Audi ────────────────────────────────────────────
add("audi", "A4", [
  { code: "B8", from: 2007, to: 2015, variants: [
    ["2.0 TDI", "CAGA", "DIESEL", 105, 1968], ["2.0 TFSI", "CDNC", "PETROL", 155, 1984]] },
  { code: "B9", from: 2015, to: null, variants: [
    ["2.0 TDI", "DETA", "DIESEL", 110, 1968], ["2.0 TDI quattro", "DETA", "DIESEL", 140, 1968, "AWD"],
    ["2.0 TFSI", "CVKB", "PETROL", 140, 1984]] },
]);
add("audi", "A6", [
  { code: "C7", from: 2011, to: 2018, variants: [
    ["2.0 TDI", "CGLC", "DIESEL", 130, 1968], ["3.0 TDI quattro", "CDUD", "DIESEL", 180, 2967, "AWD"]] },
]);

// ── Toyota ──────────────────────────────────────────
add("toyota", "Corolla", [
  { code: "E210", from: 2018, to: null, variants: [
    ["1.8 Hybrid", "2ZR-FXE", "HYBRID", 90, 1798], ["2.0 Hybrid", "M20A-FXS", "HYBRID", 135, 1987]] },
]);
add("toyota", "RAV4", [
  { code: "XA40", from: 2012, to: 2018, variants: [
    ["2.0 D-4D", "1AD-FTV", "DIESEL", 91, 1998], ["2.5 Hybrid AWD", "2AR-FXE", "HYBRID", 145, 2494, "AWD"]] },
  { code: "XA50", from: 2018, to: null, variants: [["2.5 Hybrid", "A25A-FXS", "HYBRID", 160, 2487]] },
]);

// ── Others ──────────────────────────────────────────
add("ford", "Focus", [
  { code: "Mk3", from: 2011, to: 2018, variants: [
    ["1.0 EcoBoost", "M1DA", "PETROL", 92, 999], ["1.6 TDCi", "T1DA", "DIESEL", 85, 1560], ["2.0 TDCi", "TXDA", "DIESEL", 110, 1997]] },
]);
add("renault", "Clio", [
  { code: "V", from: 2019, to: null, variants: [["1.0 TCe", "H4D", "PETROL", 67, 999], ["1.5 dCi", "K9K", "DIESEL", 63, 1461]] },
]);
add("peugeot", "Partner", [
  { code: "II", from: 2008, to: 2018, variants: [["1.6 HDi", "DV6C", "DIESEL", 74, 1560], ["1.6 BlueHDi", "DV6FD", "DIESEL", 73, 1560]] },
]);
add("skoda", "Octavia", [
  { code: "III", from: 2013, to: 2020, variants: [
    ["1.6 TDI", "CLHA", "DIESEL", 81, 1598], ["2.0 TDI", "CRMB", "DIESEL", 110, 1968], ["1.4 TSI", "CZDA", "PETROL", 110, 1395]] },
]);
add("volvo", "XC60", [
  { code: "I", from: 2008, to: 2017, variants: [["D4", "D5204T", "DIESEL", 133, 1969], ["D5 AWD", "D5244T", "DIESEL", 158, 2400, "AWD"]] },
]);
add("hyundai", "Tucson", [
  { code: "TL", from: 2015, to: 2020, variants: [["1.7 CRDi", "D4FD", "DIESEL", 85, 1685], ["1.6 T-GDi", "G4FJ", "PETROL", 130, 1591]] },
]);
add("kia", "Sportage", [
  { code: "QL", from: 2015, to: 2021, variants: [["1.7 CRDi", "D4FD", "DIESEL", 85, 1685], ["2.0 CRDi AWD", "D4HA", "DIESEL", 136, 1995, "AWD"]] },
]);
add("nissan", "Qashqai", [
  { code: "J11", from: 2013, to: 2021, variants: [["1.5 dCi", "K9K", "DIESEL", 81, 1461], ["1.2 DIG-T", "HRA2DDT", "PETROL", 85, 1197]] },
]);
add("opel", "Astra", [
  { code: "K", from: 2015, to: 2021, variants: [["1.6 CDTI", "B16DTH", "DIESEL", 100, 1598], ["1.4 Turbo", "B14XFT", "PETROL", 110, 1399]] },
]);

export { slugify };
