import Link from "next/link";
import type { Metadata } from "next";
import { Plus } from "lucide-react";
import { PageTitle, StatCard, DataTable } from "@/components/dashboard/shell";
import { OrderStatusBadge } from "@/components/dashboard/status-badge";
import { ButtonLink } from "@/components/ui/button";
import { sellerOverview } from "@/server/dashboard";
import { sellerOrders } from "@/server/orders";
import { itemsLabel } from "@/components/orders/order-detail";
import { formatPrice } from "@/lib/money";
import { requireSeller } from "@/server/auth/session";

export const metadata: Metadata = { title: "Seller dashboard" };

export default async function SellerDashboard() {
  const { seller } = await requireSeller("/seller");
  const [s, recent] = await Promise.all([sellerOverview(seller.id), sellerOrders(seller.id, { take: 6 })]);
  return (
    <>
      <PageTitle title="Dashboard" sub="Overview of your store" action={<ButtonLink href="/seller/products/new"><Plus className="size-4" /> Add product</ButtonLink>} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Total products" value={String(s.totalProducts)} />
        <StatCard label="Active (in stock)" value={String(s.activeProducts)} />
        <StatCard label="Units in inventory" value={String(s.unitsInStock)} />
        <StatCard label="Orders" value={String(s.orders)} hint="Excluding cancelled" />
        <StatCard label="To fulfil" value={String(s.pending)} tone="warn" hint="Paid — prepare and ship" />
        <StatCard label="Revenue" value={formatPrice(s.revenue)} tone="accent" hint="Paid orders, incl. VAT" />
      </div>
      <div className="mt-8 mb-3 flex items-center justify-between">
        <h2 className="text-lg font-bold text-ink-900">Recent orders</h2>
        <Link href="/seller/orders" className="text-sm font-semibold text-info-600">View all</Link>
      </div>
      <DataTable
        empty="No orders yet — they appear here as soon as a customer buys one of your parts."
        head={["Order", "Parts", "Customer", "Total", "Status"]}
        rows={recent.map((o) => [
          <Link key="n" href={`/seller/orders/${o.id}`} className="font-mono text-xs font-semibold hover:underline">{o.number}</Link>,
          <span key="p" className="line-clamp-1">{itemsLabel(o)}</span>,
          `${o.address.fullName} · ${o.address.country}`,
          <span key="t" className="font-semibold">{formatPrice(o.totalCents)}</span>,
          <OrderStatusBadge key="s" status={o.status} />,
        ])}
      />
    </>
  );
}
