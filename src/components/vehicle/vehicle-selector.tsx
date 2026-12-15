"use client";

import { useEffect, useState, useTransition } from "react";
import { Search, Loader2 } from "@/components/icons";
import { selectVehicle } from "@/server/actions/vehicle";
import { cn } from "@/lib/utils";

interface Option {
  id: string;
  label: string;
}

async function load(path: string): Promise<Option[]> {
  const res = await fetch(`/api/vehicles/${path}`);
  if (!res.ok) throw new Error("Failed to load vehicles");
  return res.json();
}

const steps = ["Make", "Model", "Generation", "Variant"] as const;

/**
 * Reusable cascading vehicle selector: Make → Model → Generation → Variant.
 * - default: saves the vehicle (cookie) and opens compatible parts
 * - onPick: used by the seller portal to build compatibility lists
 */
export function VehicleSelector({
  layout = "row",
  onPick,
  submitLabel = "Find compatible parts",
  className,
}: {
  layout?: "row" | "stack";
  onPick?: (variantId: string, label: string) => void;
  submitLabel?: string;
  className?: string;
}) {
  const [lists, setLists] = useState<Option[][]>([[], [], [], []]);
  const [values, setValues] = useState<string[]>(["", "", "", ""]);
  const [loading, setLoading] = useState<number | null>(0);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    load("makes")
      .then((makes) => setLists((l) => [makes, l[1], l[2], l[3]]))
      .catch(() => setError("Could not load vehicles. Please refresh the page."))
      .finally(() => setLoading(null));
  }, []);

  async function change(level: number, value: string) {
    const nextValues = values.map((v, i) => (i < level ? v : i === level ? value : ""));
    setValues(nextValues);
    setLists((l) => l.map((x, i) => (i > level ? [] : x)));
    if (!value || level === 3) return;
    const path = [`models?makeId=${value}`, `generations?modelId=${value}`, `variants?generationId=${value}`][level];
    setLoading(level + 1);
    try {
      const opts = await load(path);
      setLists((l) => l.map((x, i) => (i === level + 1 ? opts : x)));
      if (opts.length === 1) {
        // auto-select single options to save clicks
        const auto = opts[0].id;
        setValues((v) => v.map((x, i) => (i === level + 1 ? auto : x)));
        if (level + 1 < 3) await change(level + 1, auto);
      }
    } catch {
      setError("Could not load vehicles. Please try again.");
    } finally {
      setLoading(null);
    }
  }

  const ready = !!values[3];

  function submit(e?: React.FormEvent) {
    e?.preventDefault();
    if (!ready) return;
    if (onPick) {
      const label = values.map((v, i) => lists[i].find((o) => o.id === v)?.label.split(" (")[0].split(" ·")[0]).join(" ");
      onPick(values[3], label);
      return;
    }
    startTransition(() => selectVehicle(values[3]));
  }

  // In pick mode the selector may sit inside another form, so it must not render a <form>.
  const Wrapper = onPick ? "div" : "form";
  return (
    <Wrapper onSubmit={onPick ? undefined : submit} className={className} aria-label="Select your vehicle">
      <div className={cn(layout === "row" ? "grid gap-2 md:grid-cols-[repeat(4,1fr)_auto] md:gap-0 md:rounded-md md:bg-white md:p-1.5 md:shadow-lift" : "grid gap-2.5")}>
        {steps.map((step, i) => {
          const disabled = i > 0 && !values[i - 1];
          return (
            <label
              key={step}
              className={cn(
                "relative flex items-center gap-3 rounded-lg bg-white px-3 ring-1 ring-ink-200 transition",
                layout === "row" && "md:rounded-none md:ring-0 md:after:absolute md:after:top-3 md:after:right-0 md:after:bottom-3 md:after:w-px md:after:bg-ink-200 md:last-of-type:after:hidden",
                disabled ? "opacity-60" : "focus-within:ring-2 focus-within:ring-ink-900",
              )}
            >
              <span
                className={cn(
                  "grid size-6 shrink-0 place-items-center rounded-full text-xs font-bold",
                  values[i] ? "bg-accent-600 text-white" : "bg-ink-100 text-ink-600",
                )}
              >
                {loading === i ? <Loader2 className="size-3.5 animate-spin" /> : i + 1}
              </span>
              <span className="sr-only">{step}</span>
              <select
                value={values[i]}
                disabled={disabled || loading === i}
                onChange={(e) => change(i, e.target.value)}
                className="h-12 w-full min-w-0 cursor-pointer appearance-none bg-transparent bg-[url(/chevron.svg)] bg-[length:16px] bg-[position:right_0_center] bg-no-repeat pr-6 text-[15px] text-ink-900 outline-none disabled:cursor-not-allowed"
              >
                <option value="">{step}</option>
                {lists[i].map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>
          );
        })}
        <button
          type={onPick ? "button" : "submit"}
          onClick={onPick ? () => submit() : undefined}
          disabled={!ready || pending}
          className={cn(
            "inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-accent-600 px-6 font-semibold text-white transition hover:bg-accent-700 disabled:bg-ink-300",
            layout === "row" && "md:ml-1.5",
          )}
        >
          {pending ? <Loader2 className="size-4 animate-spin" /> : <Search className="size-4" />}
          {submitLabel}
        </button>
      </div>
      {error && <p className="mt-2 text-sm text-danger-600">{error}</p>}
    </Wrapper>
  );
}
