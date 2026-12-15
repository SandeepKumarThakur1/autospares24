import Link from "next/link";
import type { Metadata } from "next";
import { Eye, EyeOff, Pencil, Plus } from "@/components/icons";
import { PageTitle, DataTable } from "@/components/dashboard/shell";
import { ButtonLink } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert } from "@/components/ui/alert";
import { ProductPhoto } from "@/components/product/product-photo";
import { DeleteProductButton } from "@/components/dashboard/delete-product-button";
import { sellerProducts } from "@/server/dashboard";
import { toggleProductStatus } from "@/server/actions/products";
import { requireSeller } from "@/server/auth/session";
import { formatPrice } from "@/lib/money";
import { conditionLabel } from "@/lib/utils";

export const metadata: Metadata = { title: "My products" };

const statusTone = { ACTIVE: "ok", INACTIVE: "neutral", DRAFT: "neutral", ARCHIVED: "warn" } as const;
const statusLabel = { ACTIVE: "Active", INACTIVE: "Hidden", DRAFT: "Draft", ARCHIVED: "Archived" } as const;

export default async function SellerProducts(props: PageProps<"/seller/products">) {
  const { seller } = await requireSeller("/seller/products");
  const sp = await props.searchParams;
  const list = await sellerProducts(seller.id); // only this seller's products
  const saved = typeof sp.saved === "string" ? list.find((p) => p.id === sp.saved) : undefined;

  return (
    <>
      <PageTitle title="Products" sub={`${list.length} listings`} action={<ButtonLink href="/seller/products/new"><Plus className="size-4" /> Add product</ButtonLink>} />
      {saved && (
        <Alert tone="ok" title="Product saved" className="mb-4">
          “{saved.title}” is saved.{" "}
          {seller.status === "APPROVED" && saved.status === "ACTIVE" ? <Link href={`/parts/${saved.slug}`} className="font-semibold underline">View it in the shop</Link> : "It becomes visible to customers once your store is approved."}
        </Alert>
      )}
      {/* Phones: cards */}
      <ul className="space-y-3 md:hidden">
        {list.length === 0 && <li className="rounded-[var(--radius-card)] bg-white p-6 text-center text-sm text-ink-500 ring-1 ring-ink-200">No products yet — tap “Add product” to list your first part.</li>}
        {list.map((p) => (
          <li key={p.id} className="flex gap-3 rounded-[var(--radius-card)] bg-white p-3 ring-1 ring-ink-200">
            <ProductPhoto url={p.images?.[0]?.url} alt={p.title} icon={p.category.icon} seed={p.id} size="sm" sizes="72px" className="size-18 shrink-0 rounded-md" />
            <div className="min-w-0 flex-1">
              <Link href={`/seller/products/${p.id}/edit`} className="line-clamp-2 font-semibold text-ink-900">{p.title}</Link>
              <p className="mt-0.5 text-sm"><span className="font-bold text-ink-900">{formatPrice(p.priceCents)}</span> · <span className="text-ink-500">stock {p.stock}</span></p>
              <div className="mt-2 flex items-center justify-between">
                <Badge tone={statusTone[p.status ?? "ACTIVE"]}>{statusLabel[p.status ?? "ACTIVE"]}</Badge>
                <div className="flex items-center gap-1">
                  <Link href={`/seller/products/${p.id}/edit`} className="grid size-8 place-items-center rounded-md text-ink-600 hover:bg-ink-100" aria-label={`Edit ${p.title}`}><Pencil className="size-4" /></Link>
                  <DeleteProductButton id={p.id} title={p.title} />
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>
      {/* Tablet & desktop: table */}
      <div className="hidden md:block">
      <DataTable
        empty="No products yet — click “Add product” to list your first part."
        head={["", "Part", "Condition", "Fits", "Price", "Stock", "Status", ""]}
        rows={list.map((p) => [
          <ProductPhoto key="i" url={p.images?.[0]?.url} alt={p.title} icon={p.category.icon} seed={p.id} size="sm" sizes="56px" className="size-14 rounded-md" />,
          <span key="t" className="block max-w-72">
            <Link href={`/seller/products/${p.id}/edit`} className="font-semibold text-ink-900 hover:text-accent-700">{p.title}</Link>
            <span className="block font-mono text-xs text-ink-500">{p.oemNumbers[0] ?? p.partNumber}</span>
          </span>,
          conditionLabel[p.condition],
          `${p.compatibleVariantIds.length} ${p.compatibleVariantIds.length === 1 ? "variant" : "variants"}`,
          <span key="pr" className="font-semibold whitespace-nowrap">{formatPrice(p.priceCents)}</span>,
          p.stock > 0 ? <Badge key="s" tone="ok">{p.stock}</Badge> : <Badge key="s" tone="danger">0</Badge>,
          <Badge key="st" tone={statusTone[p.status ?? "ACTIVE"]}>{statusLabel[p.status ?? "ACTIVE"]}</Badge>,
          <div key="a" className="flex items-center justify-end gap-1">
            <Link href={`/seller/products/${p.id}/edit`} className="grid size-8 place-items-center rounded-md text-ink-600 hover:bg-ink-100" aria-label={`Edit ${p.title}`} title="Edit"><Pencil className="size-4" /></Link>
            {p.status !== "ARCHIVED" && (
              <form action={toggleProductStatus}>
                <input type="hidden" name="id" value={p.id} />
                <button className="grid size-8 place-items-center rounded-md text-ink-600 hover:bg-ink-100" aria-label={p.status === "ACTIVE" ? `Hide ${p.title}` : `Show ${p.title}`} title={p.status === "ACTIVE" ? "Hide from shop" : "Show in shop"}>
                  {p.status === "ACTIVE" ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </form>
            )}
            <DeleteProductButton id={p.id} title={p.title} />
          </div>,
        ])}
      />
      </div>
    </>
  );
}
