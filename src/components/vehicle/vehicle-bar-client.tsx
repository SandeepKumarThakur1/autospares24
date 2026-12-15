"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Car, X, Pencil } from "@/components/icons";
import { clearVehicle } from "@/server/actions/vehicle";
import { VehicleSelector } from "./vehicle-selector";

export function VehicleBarClient({ label, detail }: { label: string | null; detail: string | null }) {
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  const router = useRouter();

  return (
    <div className="border-b border-ink-200 bg-white">
      <div className="container-page flex min-h-12 flex-wrap items-center gap-x-4 gap-y-2 py-2">
        <div className="flex min-w-0 items-center gap-3">
          <span className={`grid size-8 shrink-0 place-items-center rounded-full ${label ? "bg-ok-50 text-ok-600" : "bg-ink-100 text-ink-500"}`}>
            <Car className="size-4" />
          </span>
          {label ? (
            <p className="min-w-0 text-sm">
              <span className="text-ink-500">Your vehicle: </span>
              <span className="font-semibold text-ink-900">{label}</span>
              {detail && <span className="ml-2 hidden text-ink-400 sm:inline">{detail}</span>}
            </p>
          ) : (
            <p className="text-sm text-ink-600">
              <span className="font-semibold text-ink-900">Select your vehicle</span> to see only parts that fit.
            </p>
          )}
        </div>
        <div className="ml-auto flex items-center gap-2">
          <button onClick={() => setOpen((o) => !o)} className="inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-sm font-semibold text-ink-800 ring-1 ring-ink-200 hover:ring-ink-400">
            <Pencil className="size-3.5" /> {label ? "Change" : "Select vehicle"}
          </button>
          {label && (
            <button
              disabled={pending}
              onClick={() => start(async () => { await clearVehicle(); router.refresh(); })}
              className="inline-flex h-8 items-center gap-1 rounded-md px-2 text-sm text-ink-500 hover:text-ink-900"
              aria-label="Clear vehicle"
            >
              <X className="size-4" /> Clear
            </button>
          )}
        </div>
        {open && <VehicleSelector className="w-full pb-2" submitLabel="Show parts" />}
      </div>
    </div>
  );
}
