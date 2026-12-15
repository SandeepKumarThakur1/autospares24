import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PageTitle } from "@/components/dashboard/shell";
import { OrderDetail, ReturnSummary } from "@/components/orders/order-detail";
import { ReturnDecision, SellerFulfilment } from "@/components/orders/order-actions";
import { sellerOrder } from "@/server/orders";
import { requireSeller } from "@/server/auth/session";

export const metadata: Metadata = { title: "Order" };

export default async function SellerOrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { seller } = await requireSeller(`/seller/orders/${id}`);
  const order = await sellerOrder(seller.id, id); // null when the order belongs to another seller
  if (!order) notFound();
  return (
    <>
      <Link href="/seller/orders" className="text-sm text-ink-500 hover:text-ink-900">← Orders</Link>
      <PageTitle title={`Order ${order.number}`} />
      {order.ret ? (
        <div className="mb-6">
          <ReturnSummary ret={order.ret}>
            <ReturnDecision returnId={order.ret.id} status={order.ret.status} isAdmin={false} orderTotalCents={order.totalCents} />
          </ReturnSummary>
        </div>
      ) : (
        <section className="mb-6 rounded-[var(--radius-card)] bg-white p-5 ring-1 ring-ink-200">
          <h2 className="mb-3 font-bold text-ink-900">Next step</h2>
          <SellerFulfilment orderId={order.id} status={order.status} />
        </section>
      )}
      <OrderDetail order={order} showSeller={false} />
    </>
  );
}
