import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { requireUser } from "@/server/auth/session";
import { customerOrder, demoPaymentsEnabled } from "@/server/orders";
import { prisma } from "@/server/db";
import { OrderDetail, ReturnSummary, returnNextStep } from "@/components/orders/order-detail";
import { returnDeadline } from "@/server/returns";
import { CancelMyOrder, PayTestOrder, RequestReturn } from "@/components/orders/order-actions";
import { Alert } from "@/components/ui/alert";
import { formatPrice } from "@/lib/money";

export const metadata: Metadata = { title: "Order details" };

export default async function MyOrderPage({ params }: { params: Promise<{ number: string }> }) {
  const { number } = await params;
  const user = await requireUser(`/account/orders/${number}`);
  const order = await customerOrder(user.id, number);
  if (!order) notFound();

  // Orders from the same checkout share one payment
  const siblings = order.payment
    ? await prisma.order.findMany({ where: { paymentId: order.payment.id, customerId: user.id }, select: { number: true, totalCents: true } })
    : [];
  const paymentTotal = siblings.reduce((s, o) => s + o.totalCents, 0);
  const unpaid = order.status === "PENDING_PAYMENT";
  const deadline = !order.ret ? returnDeadline(order) : null;
  const canReturn = !!deadline && deadline > new Date();

  return (
    <div className="container-page py-8">
      <Link href="/account/orders" className="text-sm text-ink-500 hover:text-ink-900">← My orders</Link>
      <h1 className="mt-1 font-mono text-xl font-extrabold tracking-tight text-ink-900 md:text-2xl">Order {order.number}</h1>

      {unpaid && (
        <Alert tone="warn" title="Waiting for payment" className="mt-5">
          <p>
            Pay {formatPrice(paymentTotal)} before {order.expiresAt ? new Date(order.expiresAt).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) : "the reservation ends"} — after that the parts are released and the order is cancelled.
            {siblings.length > 1 && <> This payment also covers {siblings.filter((s) => s.number !== order.number).map((s) => s.number).join(", ")}.</>}
          </p>
          <div className="mt-3 flex flex-wrap items-start gap-2">
            {demoPaymentsEnabled() && order.payment && <PayTestOrder paymentId={order.payment.id} />}
            <CancelMyOrder number={order.number} multi={siblings.length > 1} />
          </div>
        </Alert>
      )}

      {order.ret && (
        <div className="mt-6">
          <ReturnSummary ret={order.ret}><p className="text-sm text-ink-700">{returnNextStep[order.ret.status]}</p></ReturnSummary>
        </div>
      )}
      {canReturn && (
        <div className="mt-6">
          <RequestReturn number={order.number} deadline={deadline!.toLocaleDateString("en-GB", { day: "numeric", month: "long" })} />
        </div>
      )}

      <div className="mt-6">
        <OrderDetail order={order} />
      </div>
      <p className="mt-6 text-sm text-ink-500">Questions about this order? Contact <a href="mailto:support@autospares24.com" className="font-semibold text-info-600 hover:underline">support@autospares24.com</a> with the order number.</p>
    </div>
  );
}
