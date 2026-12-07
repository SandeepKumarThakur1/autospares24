import Link from "next/link";
import type { Metadata } from "next";
import { Search } from "lucide-react";
import { PageTitle, DataTable } from "@/components/dashboard/shell";
import { OrderStatusBadge } from "@/components/dashboard/status-badge";
import { StatusTabs, parseStatus } from "@/components/orders/status-tabs";
import { itemsLabel } from "@/components/orders/order-detail";
import { allOrders } from "@/server/orders";
import { formatPrice } from "@/lib/money";
import { inputClass } from "@/components/ui/field";

export const metadata: Metadata = { title: "All orders" };

export default async function AdminOrders({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  const sp = await searchParams;
  const status = parseStatus(sp.status);
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 80) : "";
  const list = await allOrders({ status, q: q || undefined });
  return (
    <>
      <PageTitle title="Orders" sub={`${list.length} order${list.length === 1 ? "" : "s"}${status || q ? " matching the filter" : " across all sellers"}`} />
      <form className="relative mb-4 max-w-md" role="search">
        {status && <input type="hidden" name="status" value={status} />}
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-400" />
        <input name="q" defaultValue={q} placeholder="Order number, customer email or store" aria-label="Search orders" className={`${inputClass} pl-9`} />
      </form>
      <StatusTabs base="/admin/orders" current={status} extra={{ q: q || undefined }} />
      <DataTable
        empty="No orders found"
        head={["Order", "Date", "Customer", "Seller", "Parts", "Total", "Status"]}
        rows={list.map((o) => [
          <Link key="n" href={`/admin/orders/${o.id}`} className="font-mono text-xs font-semibold hover:underline">{o.number}</Link>,
          new Date(o.createdAt).toLocaleDateString("en-GB"),
          <span key="c" className="block max-w-48 truncate">{o.customer.email}</span>,
          o.seller.storeName,
          <span key="p" className="line-clamp-1">{itemsLabel(o)}</span>,
          <span key="t" className="font-semibold">{formatPrice(o.totalCents)}</span>,
          <OrderStatusBadge key="s" status={o.status} />,
        ])}
      />
    </>
  );
}
