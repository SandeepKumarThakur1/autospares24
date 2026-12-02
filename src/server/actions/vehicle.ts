"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { VEHICLE_COOKIE } from "@/lib/vehicle";
import { getVehicleSelection } from "@/server/catalog";

/** Saves the selected vehicle for the browsing session and opens compatible parts. */
export async function selectVehicle(variantId: string, categorySlug?: string) {
  if (!(await getVehicleSelection(variantId))) throw new Error("Unknown vehicle");
  const store = await cookies();
  store.set(VEHICLE_COOKIE, variantId, { path: "/", sameSite: "lax", httpOnly: true, maxAge: 60 * 60 * 24 * 30 });
  redirect(categorySlug ? `/parts?category=${categorySlug}` : "/parts");
}

export async function clearVehicle() {
  const store = await cookies();
  store.delete(VEHICLE_COOKIE);
}

/** Form-action variant: <form action={selectVehicleFromForm}><input name="variantId" /></form> */
export async function selectVehicleFromForm(formData: FormData) {
  const variantId = String(formData.get("variantId") ?? "");
  const category = formData.get("category");
  await selectVehicle(variantId, typeof category === "string" && category ? category : undefined);
}
