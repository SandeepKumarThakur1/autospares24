"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "@/components/icons";
import { ProductPhoto } from "./product-photo";
import { cn } from "@/lib/utils";

export function Gallery({ icon, seed, title, images }: { icon: string; seed: string; title: string; images: { id: string; url: string }[] }) {
  const count = Math.max(1, images.length);
  const [i, setI] = useState(0);
  const go = (d: number) => setI((x) => (x + d + count) % count);
  return (
    <div className="grid gap-3 md:grid-cols-[84px_1fr]">
      {count > 1 && (
        <div className="scrollbar-none order-2 flex gap-2 overflow-x-auto md:order-1 md:flex-col md:overflow-visible">
          {Array.from({ length: count }, (_, k) => (
            <button key={k} onClick={() => setI(k)} aria-label={`Photo ${k + 1}`}
              className={cn("shrink-0 overflow-hidden rounded-lg ring-2 transition", k === i ? "ring-accent-600" : "ring-transparent hover:ring-ink-300")}>
              <ProductPhoto url={images[k]?.url} alt={`${title} — photo ${k + 1}`} icon={icon} seed={seed} index={k} size="sm" sizes="84px" className="aspect-square w-16 md:w-full" />
            </button>
          ))}
        </div>
      )}
      <div className={cn("relative order-1 overflow-hidden rounded-[var(--radius-card)] ring-1 ring-ink-200 md:order-2", count === 1 && "md:col-span-2")}>
        <ProductPhoto url={images[i]?.url} alt={`${title} — photo ${i + 1}`} icon={icon} seed={seed} index={i} size="lg" sizes="(max-width: 1024px) 100vw, 60vw" priority className="aspect-[4/3]" />
        {count > 1 && (
          <>
            <button onClick={() => go(-1)} className="absolute top-1/2 left-3 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 shadow ring-1 ring-ink-200 hover:bg-white" aria-label="Previous photo"><ChevronLeft className="size-5" /></button>
            <button onClick={() => go(1)} className="absolute top-1/2 right-3 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 shadow ring-1 ring-ink-200 hover:bg-white" aria-label="Next photo"><ChevronRight className="size-5" /></button>
            <span className="absolute bottom-3 left-3 rounded-md bg-ink-900/80 px-2 py-0.5 text-xs font-semibold text-white">{i + 1} of {count}</span>
          </>
        )}
      </div>
    </div>
  );
}
