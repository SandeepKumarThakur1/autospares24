"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, X, Car, Tags, Package } from "@/components/icons";

interface Suggestion {
  label: string;
  href: string;
  kind: "vehicle" | "category" | "part";
}
const icons = { vehicle: Car, category: Tags, part: Package };

export function SearchBox({ defaultValue = "" }: { defaultValue?: string }) {
  const router = useRouter();
  const [q, setQ] = useState(defaultValue);
  const [items, setItems] = useState<Suggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const box = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (q.trim().length < 2) {
      setItems([]);
      return;
    }
    const ctrl = new AbortController();
    const t = setTimeout(() => {
      fetch(`/api/search/suggest?q=${encodeURIComponent(q)}`, { signal: ctrl.signal })
        .then((r) => r.json())
        .then((d: Suggestion[]) => {
          setItems(d);
          setActive(-1);
        })
        .catch(() => {});
    }, 180);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [q]);

  useEffect(() => {
    const close = (e: MouseEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setOpen(false);
    if (active >= 0 && items[active]) return router.push(items[active].href);
    router.push(q.trim() ? `/parts?q=${encodeURIComponent(q.trim())}` : "/parts");
  }

  return (
    <form ref={box} onSubmit={submit} role="search" className="relative w-full">
      <input
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") setActive((a) => Math.min(items.length - 1, a + 1));
          if (e.key === "ArrowUp") setActive((a) => Math.max(-1, a - 1));
          if (e.key === "Escape") setOpen(false);
        }}
        placeholder="Part name, OEM number or car — e.g. 320d turbo"
        aria-label="Search parts"
        className="h-11 w-full rounded-lg bg-white pr-20 pl-4 text-[15px] text-ink-900 placeholder:text-ink-400 outline-none focus:ring-2 focus:ring-accent-600"
      />
      {q && (
        <button type="button" onClick={() => setQ("")} className="absolute top-1/2 right-11 -translate-y-1/2 p-1 text-ink-400 hover:text-ink-700" aria-label="Clear search">
          <X className="size-4" />
        </button>
      )}
      <button type="submit" className="absolute top-1 right-1 grid size-9 place-items-center rounded-md bg-accent-600 text-white hover:bg-accent-700" aria-label="Search">
        <Search className="size-4" />
      </button>
      {open && items.length > 0 && (
        <ul className="absolute top-12 right-0 left-0 z-50 overflow-hidden rounded-lg bg-white py-1.5 shadow-lift ring-1 ring-ink-200">
          {items.map((s, i) => {
            const Icon = icons[s.kind];
            return (
              <li key={s.href + i}>
                <button
                  type="button"
                  onMouseEnter={() => setActive(i)}
                  onClick={() => {
                    setOpen(false);
                    router.push(s.href);
                  }}
                  className={`flex w-full items-center gap-3 px-4 py-2 text-left text-[15px] ${i === active ? "bg-ink-50" : ""}`}
                >
                  <Icon className="size-4 shrink-0 text-ink-400" />
                  <span className="truncate text-ink-800">{s.label}</span>
                  <span className="ml-auto text-xs text-ink-400 capitalize">{s.kind}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </form>
  );
}
