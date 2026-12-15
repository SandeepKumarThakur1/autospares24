import Link from "next/link";
import type { Metadata } from "next";
import { PageTitle, StatCard, DataTable } from "@/components/dashboard/shell";
import { OrderStatusBadge } from "@/components/dashboard/status-badge";
import { Alert } from "@/components/ui/alert";
import { adminOverview, ordersWithProducts } from "@/server/dashboard";
import { formatPrice } from "@/lib/money";

export const metadata: Metadata = { title: "Admin dashboard" };

export default async function AdminDashboard() {
  const [s, all] = await Promise.all([adminOverview(), ordersWithProducts()]);
  const recent = all.slice(0, 8);
  return (
    <>
      <PageTitle title="Dashboard" sub="Marketplace overview" />
      <Alert tone="info" className="mb-6">Customers, sellers and products come from PostgreSQL. Orders are demo data until checkout saves real orders.</Alert>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Customers" value={s.customers.toLocaleString("en")} />
        <StatCard label="Sellers" value={String(s.sellers)} />
        <StatCard label="Pending seller approvals" value={String(s.pendingSellers)} tone="warn" />
        <StatCard label="Products" value={String(s.products)} />
        <StatCard label="Orders" value={String(s.orders)} />
        <StatCard label="Revenue" value={formatPrice(s.revenue)} tone="accent" />
        <StatCard label="Pending returns" value={String(s.pendingReturns)} tone="warn" />
      </div>
      <div className="mt-8 mb-3 flex items-center justify-between">
        <h2 className="text-lg font-bold text-ink-900">Latest orders</h2>
        <Link href="/admin/orders" className="text-sm font-semibold text-info-600">View all</Link>
      </div>
      <DataTable
        head={["Order", "Seller", "Part", "Total", "Status"]}
        rows={recent.map((o) => [
          <span key="n" className="font-mono text-xs">{o.number}</span>,
          o.seller.storeName,
          <span key="p" className="line-clamp-1">{o.product.title}</span>,
          <span key="t" className="font-semibold">{formatPrice(o.totalCents)}</span>,
          <OrderStatusBadge key="s" status={o.status} />,
        ])}
      />
    </>
  );
}
