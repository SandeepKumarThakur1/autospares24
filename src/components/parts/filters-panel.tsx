"use client";

import { useEffect, useState } from "react";
import { SlidersHorizontal, X } from "@/components/icons";

/**
 * Desktop: filters sit in the left column.
 * Mobile/tablet: a "Filters" button opens them in a full-height drawer.
 */
export function FiltersPanel({ count, total, children }: { count: number; total: number; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-white font-semibold text-ink-900 ring-1 ring-ink-200 lg:hidden"
      >
        <SlidersHorizontal className="size-4" /> Filters
        {count > 0 && <span className="rounded-full bg-accent-600 px-2 text-xs text-white">{count}</span>}
      </button>
      <div className={open ? "fixed inset-0 z-[60] lg:static lg:z-auto" : "hidden lg:block"}>
        {open && <button type="button" className="absolute inset-0 bg-ink-950/60 lg:hidden" onClick={() => setOpen(false)} aria-label="Close filters" />}
        <div
          className={
            open
              ? "absolute inset-y-0 right-0 flex w-[90%] max-w-sm flex-col bg-white lg:static lg:w-auto lg:max-w-none lg:bg-transparent"
              : ""
          }
        >
          {open && (
            <div className="flex h-14 shrink-0 items-center justify-between border-b border-ink-100 px-4 lg:hidden">
              <p className="font-bold text-ink-900">Filters</p>
              <button type="button" onClick={() => setOpen(false)} className="grid size-9 place-items-center rounded-lg hover:bg-ink-50" aria-label="Close filters"><X className="size-5" /></button>
            </div>
          )}
          <div className={open ? "flex-1 overflow-y-auto lg:overflow-visible" : ""}>{children}</div>
          {open && (
            <div className="shrink-0 border-t border-ink-100 p-3 lg:hidden">
              <button className="h-12 w-full rounded-lg bg-accent-600 font-semibold text-white">Show results</button>
              <p className="mt-1.5 text-center text-xs text-ink-500">{total} parts match your current filters</p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
