import Link from "next/link";
import type { Metadata } from "next";
import { Plus } from "@/components/icons";
import { PageTitle, StatCard, DataTable } from "@/components/dashboard/shell";
import { OrderStatusBadge } from "@/components/dashboard/status-badge";
import { ButtonLink } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { ordersWithProducts, sellerOverview } from "@/server/dashboard";
import { formatPrice } from "@/lib/money";
import { requireSeller } from "@/server/auth/session";

export const metadata: Metadata = { title: "Seller dashboard" };

export default async function SellerDashboard() {
  const { seller } = await requireSeller("/seller");
  const [s, all] = await Promise.all([sellerOverview(seller.id), ordersWithProducts((o) => o.sellerId === seller.id)]);
  const recent = all.slice(0, 6);
  return (
    <>
      <PageTitle title="Dashboard" sub="Overview of your store" action={<ButtonLink href="/seller/products/new"><Plus className="size-4" /> Add product</ButtonLink>} />
      <Alert tone="info" className="mb-6">Products and stock come from PostgreSQL and are limited to your store. Orders are demo data until checkout saves real orders.</Alert>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Total products" value={String(s.totalProducts)} />
        <StatCard label="Active (in stock)" value={String(s.activeProducts)} />
        <StatCard label="Units in inventory" value={String(s.unitsInStock)} />
        <StatCard label="Orders" value={String(s.orders)} />
        <StatCard label="Pending fulfilment" value={String(s.pending)} tone="warn" />
        <StatCard label="Revenue" value={formatPrice(s.revenue)} tone="accent" hint="Paid orders, incl. VAT" />
      </div>
      <div className="mt-8 mb-3 flex items-center justify-between">
        <h2 className="text-lg font-bold text-ink-900">Recent orders</h2>
        <Link href="/seller/orders" className="text-sm font-semibold text-info-600">View all</Link>
      </div>
      <DataTable
        head={["Order", "Part", "Customer", "Total", "Status"]}
        rows={recent.map((o) => [
          <span key="n" className="font-mono text-xs">{o.number}</span>,
          <span key="p" className="line-clamp-1">{o.product.title}</span>,
          `${o.customer} · ${o.country}`,
          <span key="t" className="font-semibold">{formatPrice(o.totalCents)}</span>,
          <OrderStatusBadge key="s" status={o.status} />,
        ])}
      />
    </>
  );
}
