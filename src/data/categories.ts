import type { Category } from "./types";

type Tree = [name: string, icon: string, children: [string, string][]];

const tree: Tree[] = [
  ["Engine", "engine", [["Turbocharger", "turbo"], ["Engine control unit", "ecu"], ["Fuel pump", "fuel"], ["Fuel injector", "fuel"], ["Engine cover", "engine"]]],
  ["Transmission", "gearbox", [["Gearbox", "gearbox"], ["Clutch kit", "gearbox"]]],
  ["Body parts", "body", [["Front bumper", "body"], ["Rear bumper", "body"], ["Bonnet", "body"], ["Door", "door"], ["Wing mirror", "mirror"]]],
  ["Electrical", "electrical", [["ABS pump & module", "abs"], ["Alternator", "electrical"], ["Starter motor", "electrical"], ["Instrument cluster", "gauge"]]],
  ["Suspension", "suspension", [["Shock absorber", "suspension"], ["Control arm", "suspension"]]],
  ["Brakes", "brakes", [["Brake caliper", "brakes"], ["Brake disc", "brakes"]]],
  ["Interior", "interior", [["Seat belt", "interior"], ["Steering wheel", "steering"], ["Head unit / navigation", "radio"]]],
  ["Lighting", "lighting", [["Headlight", "lighting"], ["Tail light", "lighting"]]],
  ["Wheels & tyres", "wheel", [["Alloy wheel", "wheel"], ["Tyre", "wheel"]]],
];

const slug = (s: string) => s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export const categories: Category[] = [];
for (const [name, icon, children] of tree) {
  const id = `ct_${slug(name)}`;
  categories.push({ id, parentId: null, name, slug: slug(name), icon });
  for (const [c, ci] of children) categories.push({ id: `ct_${slug(c)}`, parentId: id, name: c, slug: slug(c), icon: ci });
}
