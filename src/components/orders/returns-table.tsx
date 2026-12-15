import Link from "next/link";
import { DataTable } from "@/components/dashboard/shell";
import { ReturnStatusBadge } from "@/components/dashboard/status-badge";
import { itemsLabel } from "@/components/orders/order-detail";
import { formatPrice } from "@/lib/money";
import type { OrderView } from "@/server/orders";

/** Returns list for seller and admin. `href` builds the link to the order page. */
export function ReturnsTable({ orders, href, showSeller = false, empty }: { orders: OrderView[]; href: (o: OrderView) => string; showSeller?: boolean; empty: string }) {
  return (
    <DataTable
      empty={empty}
      head={["Order", "Requested", "Parts", ...(showSeller ? ["Seller"] : []), "Reason", "Total", "Return", ""]}
      rows={orders.filter((o) => o.ret).map((o) => [
        <Link key="n" href={href(o)} className="font-mono text-xs font-semibold hover:underline">{o.number}</Link>,
        new Date(o.ret!.createdAt).toLocaleDateString("en-GB"),
        <span key="p" className="line-clamp-1">{itemsLabel(o)}</span>,
        ...(showSeller ? [o.seller.storeName] : []),
        <span key="r" className="line-clamp-1">{o.ret!.reason}</span>,
        <span key="t" className="font-semibold">{formatPrice(o.totalCents)}</span>,
        <ReturnStatusBadge key="s" status={o.ret!.status} />,
        <Link key="o" href={href(o)} className="text-sm font-semibold text-info-600 hover:underline">Open</Link>,
      ])}
    />
  );
}
