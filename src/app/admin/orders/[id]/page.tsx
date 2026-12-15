import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PageTitle } from "@/components/dashboard/shell";
import { OrderDetail, ReturnSummary } from "@/components/orders/order-detail";
import { AdminCancelOrder, ReturnDecision } from "@/components/orders/order-actions";
import { adminOrder } from "@/server/orders";
import { prisma } from "@/server/db";
import { formatDate } from "@/components/orders/order-detail";

export const metadata: Metadata = { title: "Order" };

export default async function AdminOrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = await adminOrder(id);
  if (!order) notFound();
  const history = await prisma.auditLog.findMany({
    where: { OR: [{ entityType: "Order", entityId: order.id }, ...(order.payment ? [{ entityType: "Payment", entityId: order.payment.id }] : [])] },
    orderBy: { createdAt: "asc" },
    include: { actor: { select: { email: true } } },
  });
  return (
    <>
      <Link href="/admin/orders" className="text-sm text-ink-500 hover:text-ink-900">← Orders</Link>
      <PageTitle
        title={`Order ${order.number}`}
        sub={`Payment: ${order.payment ? `${order.payment.status.toLowerCase()} (${order.payment.provider})` : "—"}`}
        action={order.status === "PENDING_PAYMENT" ? <AdminCancelOrder orderId={order.id} /> : undefined}
      />
      {order.ret && (
        <div className="mb-6">
          <ReturnSummary ret={order.ret}>
            <ReturnDecision returnId={order.ret.id} status={order.ret.status} isAdmin orderTotalCents={order.totalCents} />
          </ReturnSummary>
        </div>
      )}
      <OrderDetail order={order} productLinks={false} showCustomer />
      <section className="mt-6 rounded-[var(--radius-card)] bg-white p-5 ring-1 ring-ink-200">
        <h2 className="font-bold text-ink-900">History</h2>
        <ol className="mt-3 space-y-2 text-sm">
          {history.map((h) => (
            <li key={h.id} className="flex flex-wrap gap-x-3">
              <span className="text-ink-500">{formatDate(h.createdAt)}</span>
              <span className="font-mono text-ink-900">{h.action}</span>
              <span className="text-ink-500">{h.actor?.email ?? "system"}</span>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
