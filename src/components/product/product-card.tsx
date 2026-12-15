import Link from "next/link";
import { BadgeCheck, MapPin } from "@/components/icons";
import type { ProductListItem } from "@/server/catalog";
import { formatPrice } from "@/lib/money";
import { conditionLabel, fuelLabel, formatKm } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { ProductPhoto } from "./product-photo";
import { CompatBadge } from "./compat-badge";
import { AddToCartButton, WishlistButton } from "./product-actions";
import { countryNames } from "@/data/sellers";

type Props = { product: ProductListItem; vehicleId?: string | null; vehicleLabel?: string | null };

const fitsOf = (p: ProductListItem, vehicleId?: string | null) => (vehicleId ? p.compatibleVariantIds.includes(vehicleId) : null);

/** Grid card — homepage and carousels. */
export function ProductCard({ product: p, vehicleId, vehicleLabel }: Props) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-[var(--radius-card)] bg-white shadow-card ring-1 ring-ink-200 transition hover:shadow-lift hover:ring-ink-300">
      <Link href={`/parts/${p.slug}`} className="relative block">
        <ProductPhoto url={p.images?.[0]?.url} alt={p.title} icon={p.category.icon} seed={p.id} className="aspect-[4/3]" />
        <Badge tone={p.condition === "USED" ? "neutral" : "ok"} className="absolute top-2.5 left-2.5 bg-white/90 backdrop-blur">
          {conditionLabel[p.condition]}
        </Badge>
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <Link href={`/parts/${p.slug}`} className="line-clamp-2 min-h-[2.6em] leading-snug font-semibold text-ink-900 hover:text-accent-700">
          {p.category.name}
          <span className="font-normal text-ink-500"> · {p.donorVehicle.make.name} {p.donorVehicle.model.name} {p.donorVehicle.generation.code}</span>
        </Link>
        <p className="mt-1 truncate font-mono text-xs text-ink-500">{p.oemNumbers[0]}</p>
        <div className="mt-2"><CompatBadge fits={fitsOf(p, vehicleId)} vehicleLabel={vehicleLabel} /></div>
        <div className="mt-auto flex items-end justify-between pt-4">
          <div>
            <p className="text-xl font-bold text-ink-900">{formatPrice(p.priceCents)}</p>
            <p className={`text-xs font-medium ${p.stock > 0 ? "text-ok-600" : "text-danger-600"}`}>{p.stock > 0 ? "In stock" : "Sold out"}</p>
          </div>
          <div className="flex gap-1">
            <WishlistButton productId={p.id} />
            <AddToCartButton productId={p.id} compact disabled={p.stock === 0} />
          </div>
        </div>
        <p className="mt-3 flex items-center gap-1.5 border-t border-ink-100 pt-3 text-xs text-ink-500">
          {p.seller.verified && <BadgeCheck className="size-3.5 text-info-600" />}
          <span className="truncate">{p.seller.storeName}</span>
          <span className="ml-auto shrink-0">{p.seller.country}</span>
        </p>
      </div>
    </article>
  );
}

/** List row — search results. */
export function ProductRow({ product: p, vehicleId, vehicleLabel }: Props) {
  const v = p.donorVehicle;
  return (
    <article className="grid grid-cols-[96px_1fr] gap-4 rounded-[var(--radius-card)] bg-white p-3 ring-1 ring-ink-200 transition hover:ring-ink-300 sm:grid-cols-[150px_1fr_auto] sm:p-4">
      <Link href={`/parts/${p.slug}`} className="relative overflow-hidden rounded-lg">
        <ProductPhoto url={p.images?.[0]?.url} alt={p.title} icon={p.category.icon} seed={p.id} size="sm" sizes="150px" className="aspect-[4/3] h-full" />
        <span className="absolute bottom-1.5 left-1.5 rounded bg-ink-900/80 px-1.5 text-[11px] font-semibold text-white">{p.imageCount}</span>
      </Link>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <Link href={`/parts/${p.slug}`} className="font-semibold text-ink-900 hover:text-accent-700">{p.category.name}</Link>
          <Badge tone={p.condition === "USED" ? "neutral" : "ok"}>{conditionLabel[p.condition]}</Badge>
          {p.warrantyMonths > 0 && <Badge tone="info">{p.warrantyMonths}-month warranty</Badge>}
        </div>
        <p className="mt-1 text-sm text-ink-700">
          <span className="text-ink-500">Removed from: </span>
          {v.make.name} {v.model.name} {v.generation.code} {v.variant.name} · {p.donor.year || "—"} · {v.variant.engineCc} cm³ {v.variant.powerKw} kW {fuelLabel[v.variant.fuelType]} · {formatKm(p.donor.mileageKm)}
        </p>
        <p className="mt-1 font-mono text-xs text-info-600">{[p.partNumber, ...p.oemNumbers].join("  ")}</p>
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
          <CompatBadge fits={fitsOf(p, vehicleId)} vehicleLabel={vehicleLabel} />
          <span className="inline-flex items-center gap-1 text-xs text-ink-500">
            {p.seller.verified && <BadgeCheck className="size-3.5 text-info-600" />}
            {p.seller.storeName}
            <MapPin className="ml-1 size-3" /> {p.seller.city}, {countryNames[p.seller.country]}
          </span>
        </div>
      </div>
      <div className="col-span-2 flex items-center justify-between gap-3 border-t border-ink-100 pt-3 sm:col-span-1 sm:flex-col sm:items-end sm:border-0 sm:pt-0">
        <div className="sm:text-right">
          <p className="text-xl font-bold text-ink-900">{formatPrice(p.priceCents)}</p>
          <p className="text-xs text-ink-500">VAT included</p>
          <p className={`text-xs font-medium ${p.stock > 0 ? "text-ok-600" : "text-danger-600"}`}>{p.stock > 0 ? `${p.stock} in stock` : "Sold out"}</p>
        </div>
        <div className="flex gap-1">
          <WishlistButton productId={p.id} />
          <AddToCartButton productId={p.id} compact disabled={p.stock === 0} />
        </div>
      </div>
    </article>
  );
}
