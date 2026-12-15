import "server-only";
import { prisma } from "./db";
import { OrderError } from "./orders";
import { RETURN_WINDOW_DAYS, returnSteps, type ReturnAction } from "@/lib/orders";

// Returns. One return per order, for the whole order.
//   customer: requestReturn()  — delivered orders, within RETURN_WINDOW_DAYS of delivery
//   seller:   approve / reject (with a note) / receive (optionally put the part back in stock)
//   admin:    every step, and the only one who records the refund
// Status changes use WHERE status = <expected>, like orders, so double clicks can't apply twice.

/** Last day a return can be requested, or null when the order isn't delivered. */
export function returnDeadline(order: { status: string; shipment: { deliveredAt: Date | null } | null; updatedAt?: Date }) {
  if (order.status !== "DELIVERED") return null;
  const delivered = order.shipment?.deliveredAt ?? order.updatedAt ?? null;
  return delivered ? new Date(delivered.getTime() + RETURN_WINDOW_DAYS * 86_400_000) : null;
}

export async function requestReturn(input: { customerId: string; number: string; reason: string; details: string }) {
  const order = await prisma.order.findFirst({
    where: { number: input.number, customerId: input.customerId },
    include: { shipment: true, _count: { select: { returns: true } } },
  });
  if (!order) throw new OrderError("Order not found", 404);
  if (order._count.returns > 0) throw new OrderError("A return was already requested for this order. Contact support if you need help.");
  const deadline = returnDeadline(order);
  if (!deadline) throw new OrderError("Returns can be requested once the order is delivered.");
  if (deadline < new Date()) throw new OrderError(`The ${RETURN_WINDOW_DAYS}-day return period for this order has ended.`);

  return prisma.$transaction(async (tx) => {
    const ret = await tx.return.create({
      data: { orderId: order.id, customerId: input.customerId, reason: input.reason, details: input.details },
    });
    await tx.auditLog.create({
      data: { actorId: input.customerId, action: "return.requested", entityType: "Order", entityId: order.id, after: { returnId: ret.id, reason: input.reason } },
    });
    return ret;
  });
}

export async function decideReturn(input: {
  actor: { id: string; role: "CUSTOMER" | "SELLER" | "ADMIN"; sellerId?: string | null };
  returnId: string;
  action: ReturnAction;
  note?: string;
  restock?: boolean;
  refundCents?: number;
}) {
  const step = returnSteps[input.action];
  const ret = await prisma.return.findUnique({ where: { id: input.returnId }, include: { order: { include: { items: true } } } });
  if (!ret) throw new OrderError("Return not found", 404);

  const isAdmin = input.actor.role === "ADMIN";
  const isOwnSeller = input.actor.role === "SELLER" && !!input.actor.sellerId && ret.order.sellerId === input.actor.sellerId;
  if (step.admin ? !isAdmin : !(isAdmin || isOwnSeller)) throw new OrderError("You are not allowed to do this", 403);
  if (input.action === "refund" && (input.refundCents ?? 0) > ret.order.totalCents) throw new OrderError("The refund can't be more than the order total.", 400);

  await prisma.$transaction(async (tx) => {
    const r = await tx.return.updateMany({
      where: { id: ret.id, status: step.from },
      data: {
        status: step.to,
        ...(input.note ? { resolutionNote: input.note } : {}),
        ...(input.action === "refund" ? { refundCents: input.refundCents } : {}),
      },
    });
    if (r.count !== 1) throw new OrderError("This return was already updated. Refresh the page.");

    if (input.action === "receive") {
      await tx.order.updateMany({ where: { id: ret.orderId, status: "DELIVERED" }, data: { status: "RETURNED" } });
      if (input.restock) {
        for (const item of ret.order.items) {
          await tx.inventory.upsert({
            where: { productId: item.productId },
            update: { quantity: { increment: item.quantity } },
            create: { productId: item.productId, quantity: item.quantity },
          });
        }
      }
    }
    if (input.action === "refund") {
      await tx.order.updateMany({ where: { id: ret.orderId, status: { in: ["RETURNED", "DELIVERED"] } }, data: { status: "REFUNDED" } });
    }

    await tx.auditLog.create({
      data: {
        actorId: input.actor.id,
        action: `return.${step.to.toLowerCase()}`,
        entityType: "Order",
        entityId: ret.orderId,
        before: { returnStatus: step.from },
        after: {
          returnStatus: step.to,
          ...(input.note ? { note: input.note } : {}),
          ...(input.action === "receive" ? { restocked: !!input.restock } : {}),
          ...(input.action === "refund" ? { refundCents: input.refundCents } : {}),
        },
      },
    });
  });
}
