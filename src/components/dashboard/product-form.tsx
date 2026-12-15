"use client";

import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { ImagePlus, Loader2, Star, Trash2, X } from "@/components/icons";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { VehicleSelector } from "@/components/vehicle/vehicle-selector";
import { saveProduct, type ProductFormState } from "@/server/actions/products";
import { conditionLabel } from "@/lib/utils";
import type { EditableProduct } from "@/server/dashboard";

type Cat = { id: string; name: string; children: { id: string; name: string }[] };
type Photo = { key: string; url: string } & ({ kind: "img"; id: string } | { kind: "new"; file: File });

const MAX_PHOTOS = 12;
const MAX_BYTES = 5 * 1024 * 1024;

export function ProductForm({ categories, product, storeApproved }: { categories: Cat[]; product?: EditableProduct; storeApproved: boolean }) {
  const [state, action, pending] = useActionState<ProductFormState | undefined, FormData>(saveProduct, undefined);
  const [, startTransition] = useTransition();
  const [compat, setCompat] = useState<{ id: string; label: string }[]>(product?.vehicles ?? []);
  const [photos, setPhotos] = useState<Photo[]>(product?.images.map((i) => ({ kind: "img" as const, id: i.id, url: i.url, key: `img:${i.id}` })) ?? []);
  const [primary, setPrimary] = useState<string>(product?.images.find((i) => i.isPrimary) ? `img:${product.images.find((i) => i.isPrimary)!.id}` : "");
  const [photoError, setPhotoError] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const f = state?.fields ?? {};

  // Free preview URLs when photos are removed / on unmount
  useEffect(() => () => photos.forEach((p) => p.kind === "new" && URL.revokeObjectURL(p.url)), []); // eslint-disable-line react-hooks/exhaustive-deps

  function addFiles(list: FileList | null) {
    if (!list) return;
    setPhotoError(null);
    const accepted: Photo[] = [];
    for (const file of [...list]) {
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) { setPhotoError(`"${file.name}" is not a JPG, PNG or WebP image.`); continue; }
      if (file.size > MAX_BYTES) { setPhotoError(`"${file.name}" is larger than 5 MB.`); continue; }
      accepted.push({ kind: "new", file, url: URL.createObjectURL(file), key: `new:${crypto.randomUUID()}` });
    }
    setPhotos((cur) => {
      const next = [...cur, ...accepted].slice(0, MAX_PHOTOS);
      if (cur.length + accepted.length > MAX_PHOTOS) setPhotoError(`Up to ${MAX_PHOTOS} photos.`);
      return next;
    });
  }

  function removePhoto(key: string) {
    setPhotos((cur) => {
      const p = cur.find((x) => x.key === key);
      if (p?.kind === "new") URL.revokeObjectURL(p.url);
      return cur.filter((x) => x.key !== key);
    });
    if (primary === key) setPrimary("");
  }

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    fd.delete("images");
    compat.forEach((c) => fd.append("variantIds", c.id));
    const primaryKey = primary || photos[0]?.key;
    let newIndex = 0;
    for (const p of photos) {
      if (p.kind === "img") {
        fd.append("keepImageIds", p.id);
        if (p.key === primaryKey) fd.set("primary", `img:${p.id}`);
      } else {
        fd.append("images", p.file);
        if (p.key === primaryKey) fd.set("primary", `new:${newIndex}`);
        newIndex++;
      }
    }
    startTransition(() => action(fd));
  }

  const primaryKey = primary || photos[0]?.key;

  return (
    <form ref={formRef} onSubmit={submit} noValidate className="grid gap-6 xl:grid-cols-[1fr_380px]">
      {product && <input type="hidden" name="id" value={product.id} />}
      <div className="space-y-6">
        <section className="rounded-[var(--radius-card)] bg-white p-5 ring-1 ring-ink-200 md:p-6">
          <h2 className="font-bold text-ink-900">Part details</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Title" error={f.title} className="sm:col-span-2"><Input name="title" defaultValue={product?.title} placeholder="e.g. BMW 3 Series F30 Turbocharger" aria-invalid={!!f.title} /></Field>
            <Field label="Category" error={f.categoryId}>
              <Select name="categoryId" defaultValue={product?.categoryId ?? ""} aria-invalid={!!f.categoryId}>
                <option value="" disabled>Select category</option>
                {categories.map((c) => (
                  <optgroup key={c.id} label={c.name}>{c.children.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</optgroup>
                ))}
              </Select>
            </Field>
            <Field label="Condition" error={f.condition}>
              <Select name="condition" defaultValue={product?.condition ?? "USED"}>{Object.entries(conditionLabel).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</Select>
            </Field>
            <Field label="Part number (optional)" error={f.partNumber}><Input name="partNumber" defaultValue={product?.partNumber} placeholder="Manufacturer part number" /></Field>
            <Field label="OEM numbers (optional)" hint="Separate with commas" error={f.oemNumbers}><Input name="oemNumbers" defaultValue={product?.oemNumbers} placeholder="11657810189, 7810189" /></Field>
            <Field label="Price (€, VAT incl.)" error={f.price}><Input name="price" inputMode="decimal" defaultValue={product?.price} placeholder="120.00" aria-invalid={!!f.price} /></Field>
            <Field label="Stock" error={f.stock}><Input name="stock" type="number" min={0} defaultValue={product?.stock ?? 1} aria-invalid={!!f.stock} /></Field>
            <Field label="Warranty (months)" error={f.warrantyMonths}><Input name="warrantyMonths" type="number" min={0} max={60} defaultValue={product?.warrantyMonths ?? 0} /></Field>
            <Field label="Gearbox of donor car (optional)">
              <Select name="gearbox" defaultValue={product?.gearbox ?? ""}><option value="">Not specified</option><option value="MANUAL">Manual</option><option value="AUTOMATIC">Automatic</option></Select>
            </Field>
            <Field label="Year of donor car (optional)" error={f.donorYear}><Input name="donorYear" type="number" defaultValue={product?.donorYear} placeholder="2016" aria-invalid={!!f.donorYear} /></Field>
            <Field label="Mileage, km (optional)" error={f.mileageKm}><Input name="mileageKm" type="number" defaultValue={product?.mileageKm} placeholder="120000" aria-invalid={!!f.mileageKm} /></Field>
            <Field label="Description" error={f.description} className="sm:col-span-2"><Textarea name="description" defaultValue={product?.description} placeholder="Condition notes, tests done, what's included" /></Field>
          </div>
        </section>

        <section className="rounded-[var(--radius-card)] bg-white p-5 ring-1 ring-ink-200 md:p-6">
          <h2 className="font-bold text-ink-900">Compatible vehicles</h2>
          <p className="mt-1 text-sm text-ink-500">Add every variant this part fits. The first one is shown as “Removed from”.</p>
          <VehicleSelector layout="stack" submitLabel="Add vehicle" className="mt-4" onPick={(id, label) => setCompat((c) => (c.some((x) => x.id === id) ? c : [...c, { id, label }]))} />
          {f.variantIds && <p className="mt-2 text-sm text-danger-600">{f.variantIds}</p>}
          {compat.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-2">
              {compat.map((c, i) => (
                <li key={c.id} className="inline-flex items-center gap-1.5 rounded-full bg-ok-50 py-1 pr-1.5 pl-3 text-sm font-medium text-ok-700">
                  {i === 0 && <span className="rounded bg-ok-600 px-1 text-[10px] font-bold text-white">MAIN</span>}
                  {c.label}
                  <button type="button" onClick={() => setCompat((x) => x.filter((y) => y.id !== c.id))} className="rounded-full p-0.5 hover:bg-ok-600/10" aria-label={`Remove ${c.label}`}><X className="size-3.5" /></button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <div className="space-y-6">
        <section className="rounded-[var(--radius-card)] bg-white p-5 ring-1 ring-ink-200 md:p-6">
          <h2 className="font-bold text-ink-900">Photos</h2>
          <p className="mt-1 text-sm text-ink-500">Up to {MAX_PHOTOS} photos (JPG, PNG or WebP, max 5 MB each). Tap ★ to choose the main photo.</p>
          <label className="mt-4 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-ink-200 py-8 text-sm text-ink-500 hover:border-ink-400">
            <ImagePlus className="size-7" /> Click to add photos
            <input type="file" accept="image/jpeg,image/png,image/webp" multiple className="sr-only" onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }} />
          </label>
          {photoError && <p className="mt-2 text-sm text-danger-600">{photoError}</p>}
          {photos.length > 0 && (
            <ul className="mt-4 grid grid-cols-3 gap-2">
              {photos.map((p) => (
                <li key={p.key} className={`group relative overflow-hidden rounded-lg ring-2 ${p.key === primaryKey ? "ring-accent-600" : "ring-transparent"}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.url} alt="" className="aspect-square w-full object-cover" />
                  <div className="absolute inset-x-0 bottom-0 flex justify-between bg-ink-900/70 p-1">
                    <button type="button" onClick={() => setPrimary(p.key)} className="text-white" aria-label="Set as main photo"><Star className={`size-4 ${p.key === primaryKey ? "fill-current" : ""}`} /></button>
                    <button type="button" onClick={() => removePhoto(p.key)} className="text-white" aria-label="Remove photo"><Trash2 className="size-4" /></button>
                  </div>
                  {p.key === primaryKey && <span className="absolute top-1 left-1 rounded bg-accent-600 px-1.5 text-[10px] font-bold text-white">MAIN</span>}
                </li>
              ))}
            </ul>
          )}
        </section>
        {!storeApproved && <Alert tone="warn">Your store is waiting for approval. You can save products now; customers see them after approval.</Alert>}
        {state?.error && <Alert tone="danger">{state.error}</Alert>}
        <div className="flex gap-2">
          <Link href="/seller/products" className="inline-flex h-13 items-center rounded-lg px-5 font-semibold text-ink-700 ring-1 ring-ink-200 hover:ring-ink-400">Cancel</Link>
          <Button size="lg" className="flex-1" disabled={pending}>
            {pending && <Loader2 className="size-4 animate-spin" />}
            {pending ? "Saving…" : product ? "Save changes" : "Publish product"}
          </Button>
        </div>
      </div>
    </form>
  );
}
