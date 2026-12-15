import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { BadgeCheck, CircleCheck, MapPin, MessageSquare, RotateCcw, ShieldCheck, Star, TriangleAlert, Truck, Undo2 } from "@/components/icons";
import { Gallery } from "@/components/product/gallery";
import { AddToCartButton, WishlistButton } from "@/components/product/product-actions";
import { ProductRow } from "@/components/product/product-card";
import { Badge } from "@/components/ui/badge";
import { getCompatibleVehicles, getProductBySlug, getRelatedProducts } from "@/server/catalog";
import { getCurrentVehicle } from "@/server/current-vehicle";
import { formatPrice } from "@/lib/money";
import { conditionLabel, fuelLabel, gearboxLabel, formatKm } from "@/lib/utils";
import { countryNames } from "@/data/sellers";

export async function generateMetadata(props: PageProps<"/parts/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const p = await getProductBySlug(slug);
  return { title: p ? `${p.title} — ${p.oemNumbers[0]}` : "Part not found" };
}

export default async function ProductPage(props: PageProps<"/parts/[slug]">) {
  const { slug } = await props.params;
  const p = await getProductBySlug(slug);
  if (!p) notFound();
  const [vehicle, compatible, related] = await Promise.all([getCurrentVehicle(), getCompatibleVehicles(p), getRelatedProducts(p, 5)]);
  const fits = vehicle ? p.compatibleVariantIds.includes(vehicle.variant.id) : null;
  const v = p.donorVehicle;

  // group compatible variants by generation
  const groups = new Map<string, { title: string; years: string; variants: string[] }>();
  for (const c of compatible) {
    const key = c.generation.id;
    const g = groups.get(key) ?? { title: `${c.make.name} ${c.model.name} ${c.generation.code}`, years: `${c.generation.yearFrom}–${c.generation.yearTo ?? "now"}`, variants: [] };
    g.variants.push(`${c.variant.name} (${c.variant.powerKw} kW${c.variant.engineCode ? `, ${c.variant.engineCode}` : ""})`);
    groups.set(key, g);
  }

  const details: [string, string][] = [
    ["Part number", p.partNumber],
    ["OEM numbers", p.oemNumbers.join(", ")],
    ["Category", p.category.name],
    ["Condition", conditionLabel[p.condition]],
    ["Warranty", p.warrantyMonths ? `${p.warrantyMonths} months` : "No seller warranty (14-day return applies)"],
    ["Internal code", p.id.toUpperCase()],
  ];
  const car: [string, string][] = [
    ["Make", v.make.name], ["Model", `${v.model.name} ${v.generation.code}`], ["Variant", v.variant.name], ["Year", p.donor.year ? String(p.donor.year) : "—"],
    ["Engine", `${v.variant.engineCc} cm³ · ${v.variant.powerKw} kW`], ["Engine code", v.variant.engineCode ?? "—"],
    ["Fuel type", fuelLabel[v.variant.fuelType]], ["Gearbox", gearboxLabel[p.donor.gearbox]], ["Drivetrain", v.variant.drivetrain],
    ["Mileage", formatKm(p.donor.mileageKm)], ["Colour", p.donor.color ?? "—"],
  ];

  return (
    <div className="container-page py-6 pb-28 lg:pb-6">
      <nav className="mb-4 flex flex-wrap items-center gap-1.5 text-sm text-ink-500" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-ink-900">Home</Link> /
        <Link href={`/parts?category=${p.category.slug}`} className="hover:text-ink-900">{p.category.name}</Link> /
        <span className="truncate text-ink-900">{p.title}</span>
      </nav>

      <div className="grid gap-6 lg:grid-cols-[1fr_400px]">
        <div className="space-y-6">
          <Gallery icon={p.category.icon} seed={p.id} title={p.title} images={p.images ?? []} />

          {/* Compatibility — shown prominently */}
          <section className="rounded-[var(--radius-card)] bg-white ring-1 ring-ink-200">
            <div className="flex items-center justify-between border-b border-ink-100 px-5 py-4">
              <h2 className="font-bold text-ink-900">Compatible vehicles</h2>
              <span className="text-sm text-ink-500">{compatible.length} {compatible.length === 1 ? "variant" : "variants"}</span>
            </div>
            {fits !== null && (
              <div className={`mx-5 mt-4 flex items-center gap-3 rounded-lg px-4 py-3 ${fits ? "bg-ok-50 text-ok-700" : "bg-warn-50 text-warn-600"}`}>
                {fits ? <CircleCheck className="size-5 shrink-0" /> : <TriangleAlert className="size-5 shrink-0" />}
                <p className="text-sm font-semibold">
                  {fits ? `Compatible with your ${vehicle!.label}` : `Not listed as compatible with your ${vehicle!.label}. Check the part number before buying.`}
                </p>
              </div>
            )}
            <ul className="divide-y divide-ink-100 px-5 py-2">
              {[...groups.values()].map((g) => (
                <li key={g.title} className="py-3">
                  <p className="font-semibold text-ink-900">{g.title} <span className="font-normal text-ink-500">· {g.years}</span></p>
                  <p className="mt-1 text-sm text-ink-600">{g.variants.join(" · ")}</p>
                </li>
              ))}
            </ul>
          </section>

          <section className="grid gap-6 md:grid-cols-2">
            <SpecTable title="Product details" rows={details} />
            <SpecTable title="Donor vehicle" rows={car} />
          </section>

          <section className="rounded-[var(--radius-card)] bg-white p-5 ring-1 ring-ink-200">
            <h2 className="font-bold text-ink-900">Description from the seller</h2>
            <p className="mt-2 leading-relaxed text-ink-700">{p.description}</p>
          </section>
        </div>

        {/* Buy box */}
        <aside className="space-y-4 lg:sticky lg:top-40 lg:self-start">
          <div className="rounded-[var(--radius-card)] bg-white p-5 ring-1 ring-ink-200">
            <div className="flex flex-wrap gap-2">
              <Badge tone={p.condition === "USED" ? "neutral" : "ok"}>{conditionLabel[p.condition]}</Badge>
              {p.warrantyMonths > 0 && <Badge tone="info">{p.warrantyMonths}-month warranty</Badge>}
            </div>
            <h1 className="mt-3 text-xl leading-snug font-bold text-ink-900">{p.title}</h1>
            <p className="mt-1 font-mono text-sm text-info-600">{p.oemNumbers[0]}</p>
            <div className="mt-4 flex items-end justify-between">
              <div>
                <p className="text-3xl font-extrabold text-ink-900">{formatPrice(p.priceCents)}</p>
                <p className="text-xs text-ink-500">VAT included · + delivery and service fee</p>
              </div>
              <WishlistButton productId={p.id} />
            </div>
            <p className={`mt-3 text-sm font-semibold ${p.stock > 0 ? "text-ok-600" : "text-danger-600"}`}>
              {p.stock > 0 ? `In stock — ${p.stock} available` : "Sold out"}
            </p>
            {fits !== null && (
              <p className={`mt-1 flex items-center gap-1.5 text-sm font-semibold ${fits ? "text-ok-600" : "text-warn-600"}`}>
                {fits ? <CircleCheck className="size-4" /> : <TriangleAlert className="size-4" />}
                {fits ? `Fits your ${vehicle!.make.name} ${vehicle!.model.name} ${vehicle!.generation.code}` : "Not confirmed for your vehicle"}
              </p>
            )}
            <div className="mt-4 grid gap-2">
              <AddToCartButton productId={p.id} disabled={p.stock === 0} />
              <AddToCartButton productId={p.id} disabled={p.stock === 0} buyNow />
            </div>
            <div className="mt-5 grid grid-cols-3 gap-2 text-center text-xs font-medium text-ink-700">
              <span className="rounded-lg bg-ink-50 px-2 py-3"><RotateCcw className="mx-auto mb-1 size-4 text-accent-600" />14-day returns</span>
              <span className="rounded-lg bg-ink-50 px-2 py-3"><ShieldCheck className="mx-auto mb-1 size-4 text-accent-600" />Buyer protection</span>
              <span className="rounded-lg bg-ink-50 px-2 py-3"><Undo2 className="mx-auto mb-1 size-4 text-accent-600" />Fast refund</span>
            </div>
          </div>

          <div className="rounded-[var(--radius-card)] bg-white p-5 ring-1 ring-ink-200">
            <p className="flex items-center gap-2 text-sm font-semibold text-ink-900"><Truck className="size-4 text-accent-600" /> Delivery</p>
            <p className="mt-1 text-sm text-ink-600">Ships from {p.seller.city}, {countryNames[p.seller.country]} · 3–5 working days · from €9.90</p>
          </div>

          <div className="rounded-[var(--radius-card)] bg-white p-5 ring-1 ring-ink-200">
            <p className="text-xs font-semibold tracking-wider text-ink-400 uppercase">Seller</p>
            <div className="mt-2 flex items-center gap-3">
              <span className="grid size-11 place-items-center rounded-lg bg-ink-900 font-extrabold text-white">{p.seller.storeName.slice(0, 1)}</span>
              <div>
                <p className="flex items-center gap-1.5 font-semibold text-ink-900">{p.seller.storeName}{p.seller.verified && <BadgeCheck className="size-4 text-info-600" />}</p>
                <p className="flex items-center gap-1 text-sm text-ink-500">
                  <Star className="size-3.5 fill-accent-500 text-accent-500" /> {p.seller.rating.toFixed(1)} · {p.seller.reviewCount.toLocaleString("en")} reviews
                  <MapPin className="ml-1 size-3.5" /> {p.seller.country}
                </p>
              </div>
            </div>
            <div className="mt-4 flex gap-2">
              <Link href={`/parts?seller=${p.seller.slug}`} className="flex-1 rounded-lg py-2 text-center text-sm font-semibold ring-1 ring-ink-200 hover:ring-ink-400">All parts from seller</Link>
              <span title="Messaging is planned for Phase 2" className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold text-ink-400 ring-1 ring-ink-100">
                <MessageSquare className="size-4" /> Soon
              </span>
            </div>
          </div>
        </aside>
      </div>

      {/* Mobile: price + add to cart always within reach */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-ink-200 bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
        <div className="min-w-0 flex-1">
          <p className="text-lg leading-tight font-extrabold text-ink-900">{formatPrice(p.priceCents)}</p>
          <p className={`truncate text-xs font-medium ${fits === false ? "text-warn-600" : fits ? "text-ok-600" : "text-ink-500"}`}>
            {fits === null ? "VAT included" : fits ? "Fits your vehicle" : "Not confirmed for your vehicle"}
          </p>
        </div>
        <AddToCartButton productId={p.id} disabled={p.stock === 0} className="h-11 px-4" />
      </div>

      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="text-xl font-extrabold text-ink-900">Similar parts for the same vehicles</h2>
          <div className="mt-4 space-y-3">
            {related.map((r) => <ProductRow key={r.id} product={r} vehicleId={vehicle?.variant.id} vehicleLabel={vehicle?.label} />)}
          </div>
        </section>
      )}
    </div>
  );
}

function SpecTable({ title, rows }: { title: string; rows: [string, string][] }) {
  return (
    <div className="overflow-hidden rounded-[var(--radius-card)] bg-white ring-1 ring-ink-200">
      <h2 className="border-b border-ink-100 px-5 py-4 font-bold text-ink-900">{title}</h2>
      <dl className="text-sm">
        {rows.map(([k, val], i) => (
          <div key={k} className={`grid grid-cols-[42%_1fr] gap-3 px-5 py-2.5 ${i % 2 ? "bg-ink-50" : ""}`}>
            <dt className="text-ink-500">{k}</dt>
            <dd className="font-medium break-words text-ink-900">{val}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
