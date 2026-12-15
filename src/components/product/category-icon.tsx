import {
  Car, CarProfile, Cpu, Disc, Door, Engine, Fan, GasPump, Gauge, Gear, Lightbulb, Lightning, Radio, Seat,
  ShieldWarning, SteeringWheel, Tire, Wrench,
} from "@phosphor-icons/react/dist/ssr";
import type { LucideIcon } from "@/components/icons";

const map: Record<string, LucideIcon> = {
  engine: Engine,
  turbo: Fan,
  ecu: Cpu,
  fuel: GasPump,
  gearbox: Gear,
  body: CarProfile,
  door: Door,
  mirror: Car,
  electrical: Lightning,
  abs: ShieldWarning,
  gauge: Gauge,
  suspension: Wrench,
  brakes: Disc,
  interior: Seat,
  steering: SteeringWheel,
  radio: Radio,
  lighting: Lightbulb,
  wheel: Tire,
};

export function CategoryIcon({ icon, className }: { icon: string; className?: string }) {
  const Icon = map[icon] ?? Engine;
  return <Icon className={className} weight="duotone" aria-hidden />;
}
