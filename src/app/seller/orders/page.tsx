import Link from "next/link";
import type { Metadata } from "next";
import { PageTitle, DataTable } from "@/components/dashboard/shell";
import { OrderStatusBadge } from "@/components/dashboard/status-badge";
import { StatusTabs, parseStatus } from "@/components/orders/status-tabs";
import { itemsLabel } from "@/components/orders/order-detail";
import { sellerOrders } from "@/server/orders";
import { formatPrice } from "@/lib/money";
import { requireSeller } from "@/server/auth/session";

export const metadata: Metadata = { title: "Seller orders" };

export default async function SellerOrders({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { seller } = await requireSeller("/seller/orders");
  const status = parseStatus((await searchParams).status);
  // Only this seller's orders — the seller id comes from the session
  const list = await sellerOrders(seller.id, { status });
  return (
    <>
      <PageTitle title="Orders" sub="Open an order to start processing it, add the tracking number and mark it delivered." />
      <StatusTabs base="/seller/orders" current={status} />
      <DataTable
        empty={status ? "No orders with this status" : "No orders yet — they appear here as soon as a customer buys one of your parts."}
        head={["Order", "Date", "Parts", "Ship to", "Total", "Status", ""]}
        rows={list.map((o) => [
          <Link key="n" href={`/seller/orders/${o.id}`} className="font-mono text-xs font-semibold hover:underline">{o.number}</Link>,
          new Date(o.createdAt).toLocaleDateString("en-GB"),
          <span key="p" className="line-clamp-1">{itemsLabel(o)}</span>,
          `${o.address.fullName} · ${o.address.country}`,
          <span key="t" className="font-semibold">{formatPrice(o.totalCents)}</span>,
          <OrderStatusBadge key="s" status={o.status} />,
          <Link key="o" href={`/seller/orders/${o.id}`} className="text-sm font-semibold text-info-600 hover:underline">Open</Link>,
        ])}
      />
    </>
  );
}
