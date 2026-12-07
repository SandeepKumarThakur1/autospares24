import Link from "next/link";
import type { Metadata } from "next";
import { ChevronRight, Package } from "lucide-react";
import { requireUser } from "@/server/auth/session";
import { customerOrders } from "@/server/orders";
import { OrderStatusBadge } from "@/components/dashboard/status-badge";
import { ButtonLink } from "@/components/ui/button";
import { formatPrice } from "@/lib/money";
import { formatDate } from "@/components/orders/order-detail";

export const metadata: Metadata = { title: "My orders" };

export default async function MyOrdersPage() {
  const user = await requireUser("/account/orders");
  const orders = await customerOrders(user.id);

  return (
    <div className="container-page py-8">
      <Link href="/account" className="text-sm text-ink-500 hover:text-ink-900">← My account</Link>
      <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ink-900 md:text-3xl">My orders</h1>

      {orders.length === 0 ? (
        <div className="mt-8 rounded-[var(--radius-card)] bg-white p-10 text-center ring-1 ring-ink-200">
          <Package className="mx-auto size-10 text-ink-300" />
          <p className="mt-3 font-semibold text-ink-900">No orders yet</p>
          <p className="mt-1 text-sm text-ink-500">Select your vehicle to find parts that fit.</p>
          <ButtonLink href="/parts" className="mt-5">Browse parts</ButtonLink>
        </div>
      ) : (
        <ul className="mt-6 space-y-3">
          {orders.map((o) => (
            <li key={o.id}>
              <Link href={`/account/orders/${o.number}`} className="flex items-center gap-4 rounded-[var(--radius-card)] bg-white p-4 ring-1 ring-ink-200 transition hover:ring-ink-400">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-sm font-semibold text-ink-900">{o.number}</span>
                    <OrderStatusBadge status={o.status} />
                  </div>
                  <p className="mt-1 line-clamp-1 text-sm text-ink-600">
                    {o.items.map((i) => (i.quantity > 1 ? `${i.quantity} × ${i.title}` : i.title)).join(", ")}
                  </p>
                  <p className="mt-0.5 text-xs text-ink-500">{formatDate(o.createdAt)} · {o.seller.storeName}</p>
                </div>
                <span className="font-bold text-ink-900">{formatPrice(o.totalCents)}</span>
                <ChevronRight className="size-4 text-ink-400" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
