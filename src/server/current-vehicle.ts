import "server-only";
import { cookies } from "next/headers";
import { VEHICLE_COOKIE } from "@/lib/vehicle";
import { getVehicleSelection } from "./catalog";

export async function getCurrentVehicle() {
  const store = await cookies();
  return await getVehicleSelection(store.get(VEHICLE_COOKIE)?.value);
}
