"use client";

import { useState } from "react";
import { PackageSearch } from "@/components/icons";
import { Field, Input, Textarea } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";

export function PartRequestForm({ defaultQuery, vehicle }: { defaultQuery?: string; vehicle?: string | null }) {
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [errors, setErrors] = useState<Record<string, string[]>>({});

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("sending");
    const fd = new FormData(e.currentTarget);
    const res = await fetch("/api/part-requests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.fromEntries(fd)),
    });
    if (res.ok) return setState("done");
    const data = await res.json().catch(() => ({}));
    setErrors(data?.error?.fields ?? {});
    setState("idle");
  }

  if (state === "done")
    return <Alert tone="ok" title="Request received">Sellers will be notified once request matching is connected. We will email you when a matching part is listed.</Alert>;

  return (
    <form onSubmit={submit} className="rounded-[var(--radius-card)] bg-white p-6 ring-1 ring-ink-200">
      <div className="flex items-start gap-4">
        <span className="grid size-12 shrink-0 place-items-center rounded-md bg-accent-50 text-accent-700"><PackageSearch className="size-6" /></span>
        <div>
          <h3 className="text-lg font-bold text-ink-900">Can’t find it? Ask the sellers</h3>
          <p className="text-sm text-ink-500">Describe the part and sellers with matching stock will contact you — usually within a few hours.</p>
        </div>
      </div>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <Field label="Part name or code" error={errors.query?.[0]} className="sm:col-span-2">
          <Input name="query" defaultValue={defaultQuery} placeholder="e.g. Front bumper, 0281039490" />
        </Field>
        <Field label="Vehicle">
          <Input name="vehicle" defaultValue={vehicle ?? ""} placeholder="e.g. BMW 3 Series F30 320d" />
        </Field>
        <Field label="Email" error={errors.email?.[0]}>
          <Input name="email" type="email" placeholder="you@example.com" />
        </Field>
        <Field label="Notes (optional)" className="sm:col-span-2">
          <Textarea name="note" placeholder="Colour, left/right side, VIN, etc." />
        </Field>
      </div>
      <Button className="mt-5" disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Send request"}</Button>
    </form>
  );
}
