import { cookies } from "next/headers";
import { VEHICLE_COOKIE } from "@/lib/vehicle";
import { getVehicleSelection } from "@/server/catalog";
import { VehicleBarClient } from "./vehicle-bar-client";

/** "Your vehicle: BMW 3 Series F30 320d" — shown across the marketplace. */
export async function VehicleBar() {
  const store = await cookies();
  const vehicle = await getVehicleSelection(store.get(VEHICLE_COOKIE)?.value);
  return (
    <VehicleBarClient
      label={vehicle?.label ?? null}
      detail={vehicle ? `${vehicle.generation.yearFrom}–${vehicle.generation.yearTo ?? "now"} · ${vehicle.variant.powerKw} kW · ${vehicle.variant.engineCode ?? ""}` : null}
    />
  );
}
