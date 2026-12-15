import type { Metadata } from "next";
import { PageTitle, DataTable } from "@/components/dashboard/shell";
import { OrderStatusBadge } from "@/components/dashboard/status-badge";
import { ordersWithProducts } from "@/server/dashboard";
import { formatPrice } from "@/lib/money";

export const metadata: Metadata = { title: "All orders" };

export default async function AdminOrders() {
  const list = await ordersWithProducts();
  return (
    <>
      <PageTitle title="Orders" sub={`${list.length} orders across all sellers`} />
      <DataTable
        head={["Order", "Date", "Customer", "Seller", "Part", "Total", "Status"]}
        rows={list.map((o) => [
          <span key="n" className="font-mono text-xs">{o.number}</span>,
          new Date(o.createdAt).toLocaleDateString("en-GB"),
          `${o.customer} · ${o.country}`,
          o.seller.storeName,
          <span key="p" className="line-clamp-1">{o.product.title}</span>,
          <span key="t" className="font-semibold">{formatPrice(o.totalCents)}</span>,
          <OrderStatusBadge key="s" status={o.status} />,
        ])}
      />
    </>
  );
}
