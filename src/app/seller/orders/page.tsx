import type { Metadata } from "next";
import { PageTitle, DataTable } from "@/components/dashboard/shell";
import { OrderStatusBadge } from "@/components/dashboard/status-badge";
import { ordersWithProducts } from "@/server/dashboard";
import { formatPrice } from "@/lib/money";
import { requireSeller } from "@/server/auth/session";

export const metadata: Metadata = { title: "Seller orders" };

export default async function SellerOrders() {
  const { seller } = await requireSeller("/seller/orders");
  // Only this seller's orders — in production scoped by the session's sellerId.
  const list = await ordersWithProducts((o) => o.sellerId === seller.id);
  return (
    <>
      <PageTitle title="Orders" sub="Update fulfilment status and add tracking numbers (connected in the seller-portal stage)." />
      <DataTable
        head={["Order", "Date", "Part", "Customer", "Total", "Status"]}
        rows={list.map((o) => [
          <span key="n" className="font-mono text-xs">{o.number}</span>,
          new Date(o.createdAt).toLocaleDateString("en-GB"),
          <span key="p" className="line-clamp-1">{o.product.title}</span>,
          `${o.customer} · ${o.country}`,
          <span key="t" className="font-semibold">{formatPrice(o.totalCents)}</span>,
          <OrderStatusBadge key="s" status={o.status} />,
        ])}
      />
    </>
  );
}
