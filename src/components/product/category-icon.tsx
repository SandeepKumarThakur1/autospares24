import {
  Armchair, Car, CarFront, CircleDot, Cog, Cpu, Disc3, DoorOpen, Fan, Fuel, Gauge, Lightbulb, Radio, Settings2, ShieldCheck, Wrench, Zap,
  type LucideIcon,
} from "lucide-react";

const map: Record<string, LucideIcon> = {
  engine: Cog,
  turbo: Fan,
  ecu: Cpu,
  fuel: Fuel,
  gearbox: Settings2,
  body: CarFront,
  door: DoorOpen,
  mirror: Car,
  electrical: Zap,
  abs: ShieldCheck,
  gauge: Gauge,
  suspension: Wrench,
  brakes: Disc3,
  interior: Armchair,
  steering: CircleDot,
  radio: Radio,
  lighting: Lightbulb,
  wheel: CircleDot,
};

export function CategoryIcon({ icon, className }: { icon: string; className?: string }) {
  const Icon = map[icon] ?? Cog;
  return <Icon className={className} strokeWidth={1.5} aria-hidden />;
}
