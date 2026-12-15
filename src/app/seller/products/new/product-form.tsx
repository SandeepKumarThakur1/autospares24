"use client";

import { useState } from "react";
import { ImagePlus, Star, Trash2, X } from "@/components/icons";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { VehicleSelector } from "@/components/vehicle/vehicle-selector";
import { conditionLabel } from "@/lib/utils";

type Cat = { id: string; name: string; children: { id: string; name: string }[] };

export function ProductForm({ categories }: { categories: Cat[] }) {
  const [compat, setCompat] = useState<{ id: string; label: string }[]>([]);
  const [images, setImages] = useState<{ name: string; url: string }[]>([]);
  const [primary, setPrimary] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function addImages(files: FileList | null) {
    if (!files) return;
    const next = [...files].filter((f) => f.type.startsWith("image/") && f.size < 8_000_000).slice(0, 12 - images.length);
    setImages((imgs) => [...imgs, ...next.map((f) => ({ name: f.name, url: URL.createObjectURL(f) }))]);
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (compat.length === 0) return setError("Add at least one compatible vehicle.");
    setError(null);
    setSubmitted(true);
  }

  return (
    <form onSubmit={submit} className="grid gap-6 xl:grid-cols-[1fr_380px]">
      <div className="space-y-6">
        <section className="rounded-[var(--radius-card)] bg-white p-6 ring-1 ring-ink-200">
          <h2 className="font-bold text-ink-900">Part details</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Title" className="sm:col-span-2"><Input required placeholder="e.g. Turbocharger" /></Field>
            <Field label="Category">
              <Select required defaultValue="">
                <option value="" disabled>Select category</option>
                {categories.map((c) => (
                  <optgroup key={c.id} label={c.name}>{c.children.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</optgroup>
                ))}
              </Select>
            </Field>
            <Field label="Condition">
              <Select required defaultValue="USED">{Object.entries(conditionLabel).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</Select>
            </Field>
            <Field label="Part number"><Input placeholder="Manufacturer part number" /></Field>
            <Field label="OEM numbers" hint="Separate with commas"><Input placeholder="11657810189, 7810189" /></Field>
            <Field label="Price (€, VAT incl.)"><Input type="number" min={1} step="0.01" required /></Field>
            <Field label="Stock"><Input type="number" min={0} defaultValue={1} required /></Field>
            <Field label="Description" className="sm:col-span-2"><Textarea placeholder="Condition notes, tests done, what's included" /></Field>
          </div>
        </section>

        <section className="rounded-[var(--radius-card)] bg-white p-6 ring-1 ring-ink-200">
          <h2 className="font-bold text-ink-900">Compatible vehicles</h2>
          <p className="mt-1 text-sm text-ink-500">Select each variant this part fits. Saved as ProductVehicleCompatibility rows.</p>
          <VehicleSelector layout="stack" submitLabel="Add vehicle" className="mt-4" onPick={(id, label) => setCompat((c) => (c.some((x) => x.id === id) ? c : [...c, { id, label }]))} />
          {compat.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-2">
              {compat.map((c) => (
                <li key={c.id} className="inline-flex items-center gap-1.5 rounded-full bg-ok-50 py-1 pr-1.5 pl-3 text-sm font-medium text-ok-700">
                  {c.label}
                  <button type="button" onClick={() => setCompat((x) => x.filter((y) => y.id !== c.id))} className="rounded-full p-0.5 hover:bg-ok-600/10" aria-label={`Remove ${c.label}`}><X className="size-3.5" /></button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <div className="space-y-6">
        <section className="rounded-[var(--radius-card)] bg-white p-6 ring-1 ring-ink-200">
          <h2 className="font-bold text-ink-900">Images</h2>
          <p className="mt-1 text-sm text-ink-500">Up to 12 photos. Uploaded to object storage — only URLs are saved in the database.</p>
          <label className="mt-4 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-ink-200 py-8 text-sm text-ink-500 hover:border-ink-400">
            <ImagePlus className="size-7" /> Click to add photos
            <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => addImages(e.target.files)} />
          </label>
          {images.length > 0 && (
            <ul className="mt-4 grid grid-cols-3 gap-2">
              {images.map((img, i) => (
                <li key={img.url} className={`group relative overflow-hidden rounded-lg ring-2 ${i === primary ? "ring-accent-600" : "ring-transparent"}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img.url} alt={img.name} className="aspect-square w-full object-cover" />
                  <div className="absolute inset-x-0 bottom-0 flex justify-between bg-ink-900/70 p-1 opacity-0 transition group-hover:opacity-100">
                    <button type="button" onClick={() => setPrimary(i)} className="text-white" aria-label="Set as primary"><Star className="size-4" /></button>
                    <button type="button" onClick={() => { setImages((x) => x.filter((_, k) => k !== i)); setPrimary(0); }} className="text-white" aria-label="Delete image"><Trash2 className="size-4" /></button>
                  </div>
                  {i === primary && <span className="absolute top-1 left-1 rounded bg-accent-600 px-1.5 text-[10px] font-bold text-white">PRIMARY</span>}
                </li>
              ))}
            </ul>
          )}
        </section>
        {error && <Alert tone="danger">{error}</Alert>}
        {submitted && <Alert tone="warn" title="Saving is not connected yet">The form validates correctly. Saving to PostgreSQL and uploading to storage is connected in the seller-portal stage.</Alert>}
        <Button size="lg" className="w-full">Publish product</Button>
      </div>
    </form>
  );
}
