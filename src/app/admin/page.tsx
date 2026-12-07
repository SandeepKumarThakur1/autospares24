import Link from "next/link";
import type { Metadata } from "next";
import { PageTitle, StatCard, DataTable } from "@/components/dashboard/shell";
import { OrderStatusBadge } from "@/components/dashboard/status-badge";
import { adminOverview } from "@/server/dashboard";
import { allOrders } from "@/server/orders";
import { itemsLabel } from "@/components/orders/order-detail";
import { formatPrice } from "@/lib/money";

export const metadata: Metadata = { title: "Admin dashboard" };

export default async function AdminDashboard() {
  const [s, recent] = await Promise.all([adminOverview(), allOrders({ take: 8 })]);
  return (
    <>
      <PageTitle title="Dashboard" sub="Marketplace overview" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Customers" value={s.customers.toLocaleString("en")} />
        <StatCard label="Sellers" value={String(s.sellers)} />
        <StatCard label="Pending seller approvals" value={String(s.pendingSellers)} tone="warn" />
        <StatCard label="Products" value={String(s.products)} />
        <StatCard label="Orders" value={String(s.orders)} hint="Excluding cancelled" />
        <StatCard label="Waiting for sellers" value={String(s.toFulfil)} tone="warn" hint="Paid, not shipped yet" />
        <StatCard label="Revenue" value={formatPrice(s.revenue)} tone="accent" hint="Paid orders, incl. VAT" />
        <StatCard label="Pending returns" value={String(s.pendingReturns)} tone="warn" />
      </div>
      <div className="mt-8 mb-3 flex items-center justify-between">
        <h2 className="text-lg font-bold text-ink-900">Latest orders</h2>
        <Link href="/admin/orders" className="text-sm font-semibold text-info-600">View all</Link>
      </div>
      <DataTable
        empty="No orders yet"
        head={["Order", "Seller", "Parts", "Total", "Status"]}
        rows={recent.map((o) => [
          <Link key="n" href={`/admin/orders/${o.id}`} className="font-mono text-xs font-semibold hover:underline">{o.number}</Link>,
          o.seller.storeName,
          <span key="p" className="line-clamp-1">{itemsLabel(o)}</span>,
          <span key="t" className="font-semibold">{formatPrice(o.totalCents)}</span>,
          <OrderStatusBadge key="s" status={o.status} />,
        ])}
      />
    </>
  );
}
