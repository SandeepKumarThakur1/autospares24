import "server-only";
import { randomBytes, randomUUID } from "node:crypto";
import { Prisma } from "@prisma/client";
import { prisma } from "./db";
import { quoteCart, VAT_RATE, type DeliveryMethod } from "./pricing";
import { PAYMENT_WINDOW_MINUTES, fulfilmentSteps, type FulfilmentAction, type OrderStatus, type ReturnStatus } from "@/lib/orders";
import type { Address } from "@/lib/validation";

// Orders, stock reservation and payment confirmation.
//
// Life of an order:
//   checkout  → stock RESERVED, one Order per seller (PENDING_PAYMENT), one Payment (PENDING)
//   payment   → confirmPayment(): stock taken (quantity − qty, reserved − qty), orders PAYMENT_CONFIRMED
//   no payment within PAYMENT_WINDOW_MINUTES, or customer cancels → reservation released, orders CANCELLED
//   seller    → PROCESSING → SHIPPED (tracking) → DELIVERED
//
// Every status change uses a conditional update (WHERE status = <expected>), so two
// requests racing each other (e.g. payment webhook vs. expiry) can never both win.

export class CheckoutError extends Error {
  constructor(public code: "EMPTY" | "STOCK_CHANGED" | "OWN_PRODUCT" | "IDEMPOTENCY_CONFLICT", message: string, public status = 409) {
    super(message);
  }
}

export class OrderError extends Error {
  constructor(message: string, public status = 409) {
    super(message);
  }
}

/** Is the built-in test payment allowed? Only until a real gateway is connected, and never in production unless forced. */
export function demoPaymentsEnabled() {
  const provider = process.env.PAYMENT_PROVIDER ?? "demo";
  if (provider !== "demo") return false;
  return process.env.NODE_ENV !== "production" || process.env.ALLOW_DEMO_PAYMENTS === "true";
}

function newOrderNumber() {
  // AS24-2026-7K3QZ9MD — 8 random base-32 characters, collision chance is negligible
  const alphabet = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  const bytes = randomBytes(8);
  let code = "";
  for (const b of bytes) code += alphabet[b % alphabet.length];
  return `AS24-${new Date().getFullYear()}-${code}`;
}

/** Split `total` across parts in proportion to `weights`, so the parts always add up exactly. */
function allocate(total: number, weights: number[]) {
  const sum = weights.reduce((s, w) => s + w, 0);
  if (sum === 0) return weights.map(() => 0);
  const parts = weights.map((w) => Math.floor((total * w) / sum));
  let rest = total - parts.reduce((s, p) => s + p, 0);
  for (let i = 0; rest > 0; i = (i + 1) % parts.length, rest--) parts[i]++;
  return parts;
}

const vatIncluded = (gross: number) => Math.round(gross - gross / (1 + VAT_RATE));

export interface PlacedCheckout {
  paymentId: string;
  totalCents: number;
  orders: { id: string; number: string; totalCents: number; storeName: string }[];
  replay: boolean;
}

async function existingCheckout(customerId: string, idempotencyKey: string): Promise<PlacedCheckout | null> {
  const orders = await prisma.order.findMany({
    where: { idempotencyKey },
    include: { seller: { select: { storeName: true } } },
    orderBy: { createdAt: "asc" },
  });
  if (!orders.length) return null;
  if (orders.some((o) => o.customerId !== customerId)) throw new CheckoutError("IDEMPOTENCY_CONFLICT", "Please reload the page and try again.");
  return {
    paymentId: orders[0].paymentId!,
    totalCents: orders.reduce((s, o) => s + o.totalCents, 0),
    orders: orders.map((o) => ({ id: o.id, number: o.number, totalCents: o.totalCents, storeName: o.seller.storeName })),
    replay: true,
  };
}

/**
 * Create the orders for a checkout. Prices, stock and totals are recalculated on the
 * server; the browser only sends product ids and quantities.
 * Sending the same idempotencyKey twice returns the first result instead of a second order.
 */
export async function placeOrders(input: {
  customerId: string;
  customerSellerId?: string | null;
  items: { productId: string; qty: number }[];
  address: Address;
  delivery: DeliveryMethod;
  idempotencyKey: string;
}): Promise<PlacedCheckout> {
  await releaseExpiredOrders();

  const previous = await existingCheckout(input.customerId, input.idempotencyKey);
  if (previous) return previous;

  // Merge duplicate lines for the same product
  const merged = new Map<string, number>();
  for (const i of input.items) merged.set(i.productId, (merged.get(i.productId) ?? 0) + i.qty);
  const items = [...merged].map(([productId, qty]) => ({ productId, qty }));

  const quote = await quoteCart(items, input.delivery);
  if (quote.lines.length !== items.length || quote.lines.some((l) => l.issue))
    throw new CheckoutError("STOCK_CHANGED", "Some items changed in price or stock. Please review your cart.");
  if (quote.subtotal === 0) throw new CheckoutError("EMPTY", "Your cart is empty", 400);
  if (input.customerSellerId && quote.lines.some((l) => l.product.sellerId === input.customerSellerId))
    throw new CheckoutError("OWN_PRODUCT", "You can't buy products from your own store.", 400);

  // Group lines by seller → one order per seller
  const bySeller = new Map<string, typeof quote.lines>();
  for (const l of quote.lines) bySeller.set(l.product.sellerId, [...(bySeller.get(l.product.sellerId) ?? []), l]);
  const sellerIds = [...bySeller.keys()];
  const subtotals = sellerIds.map((id) => bySeller.get(id)!.reduce((s, l) => s + l.lineCents, 0));
  const fees = allocate(quote.serviceFee, subtotals);
  const shippingPerSeller = quote.shipping / sellerIds.length;
  const expiresAt = new Date(Date.now() + PAYMENT_WINDOW_MINUTES * 60_000);
  const { address } = input;

  try {
    return await prisma.$transaction(
      async (tx) => {
        // 1. Prices must still match what the customer saw
        const current = await tx.product.findMany({
          where: { id: { in: items.map((i) => i.productId) }, status: "ACTIVE", seller: { status: "APPROVED" } },
          select: { id: true, priceCents: true },
        });
        for (const l of quote.lines) {
          const p = current.find((c) => c.id === l.product.id);
          if (!p || p.priceCents !== l.unitCents) throw new CheckoutError("STOCK_CHANGED", "A price changed while you were checking out. Please review your cart.");
        }

        // 2. Reserve stock atomically — fails if someone else bought the last unit a moment ago
        for (const l of quote.lines) {
          const reserved = await tx.$executeRaw`
            UPDATE "Inventory" SET "reserved" = "reserved" + ${l.qty}, "updatedAt" = NOW()
            WHERE "productId" = ${l.product.id} AND "quantity" - "reserved" >= ${l.qty}`;
          if (reserved !== 1) throw new CheckoutError("STOCK_CHANGED", `“${l.product.title}” is no longer available in that quantity.`);
        }

        // 3. One payment for the whole checkout
        const payment = await tx.payment.create({
          data: {
            provider: "demo",
            providerPaymentId: `demo_${randomUUID()}`,
            amountCents: quote.total,
            currency: "EUR",
            idempotencyKey: input.idempotencyKey,
          },
        });

        // 4. One order per seller, with prices frozen at purchase time
        const created: PlacedCheckout["orders"] = [];
        for (const [i, sellerId] of sellerIds.entries()) {
          const lines = bySeller.get(sellerId)!;
          const total = subtotals[i] + shippingPerSeller + fees[i];
          const order = await tx.order.create({
            data: {
              number: newOrderNumber(),
              customerId: input.customerId,
              sellerId,
              paymentId: payment.id,
              subtotalCents: subtotals[i],
              shippingCents: shippingPerSeller,
              serviceFeeCents: fees[i],
              taxCents: vatIncluded(total),
              totalCents: total,
              shippingAddress: { ...address },
              deliveryMethod: input.delivery,
              idempotencyKey: input.idempotencyKey,
              expiresAt,
              items: {
                create: lines.map((l) => ({
                  productId: l.product.id,
                  titleSnapshot: l.product.title,
                  partNumber: l.product.partNumber || null,
                  unitPriceCents: l.unitCents,
                  quantity: l.qty,
                })),
              },
            },
          });
          created.push({ id: order.id, number: order.number, totalCents: total, storeName: lines[0].product.seller.storeName });
        }

        await tx.auditLog.create({
          data: { actorId: input.customerId, action: "order.create", entityType: "Payment", entityId: payment.id, after: { orders: created.map((o) => o.number), totalCents: quote.total } },
        });

        return { paymentId: payment.id, totalCents: quote.total, orders: created, replay: false };
      },
      { timeout: 15_000 },
    );
  } catch (e) {
    // Two identical requests at the same moment: the second hits the unique key → return the first one
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      const again = await existingCheckout(input.customerId, input.idempotencyKey);
      if (again) return again;
    }
    throw e;
  }
}

/**
 * Mark a payment as paid: take the reserved stock and confirm all its orders.
 * This is the function the payment-provider webhook will call (Stage 6).
 * Calling it twice is safe.
 */
export async function confirmPayment(paymentId: string) {
  return prisma.$transaction(async (tx) => {
    const payment = await tx.payment.findUnique({ where: { id: paymentId }, include: { orders: { include: { items: true } } } });
    if (!payment) throw new OrderError("Payment not found", 404);
    if (payment.status === "SUCCEEDED") return { alreadyPaid: true };
    if (payment.status !== "PENDING") throw new OrderError("This payment can no longer be completed.");

    const confirmed = await tx.order.updateMany({
      where: { paymentId, status: "PENDING_PAYMENT" },
      data: { status: "PAYMENT_CONFIRMED", expiresAt: null },
    });
    if (confirmed.count !== payment.orders.length) throw new OrderError("This order has expired or was cancelled. Please place it again.");

    for (const item of payment.orders.flatMap((o) => o.items)) {
      await tx.$executeRaw`
        UPDATE "Inventory"
        SET "quantity" = GREATEST("quantity" - ${item.quantity}, 0),
            "reserved" = GREATEST("reserved" - ${item.quantity}, 0),
            "updatedAt" = NOW()
        WHERE "productId" = ${item.productId}`;
    }
    await tx.payment.update({ where: { id: paymentId }, data: { status: "SUCCEEDED" } });
    await tx.auditLog.create({
      data: { action: "payment.succeeded", entityType: "Payment", entityId: paymentId, before: { status: "PENDING" }, after: { status: "SUCCEEDED", orders: payment.orders.map((o) => o.number) } },
    });
    return { alreadyPaid: false };
  });
}

/** Cancel every unpaid order of a payment and give the reserved stock back. */
export async function cancelPayment(paymentId: string, actorId: string | null, reason: "customer" | "expired" | "admin") {
  return prisma.$transaction(async (tx) => {
    const orders = await tx.order.findMany({ where: { paymentId, status: "PENDING_PAYMENT" }, include: { items: true } });
    let cancelled = 0;
    for (const o of orders) {
      const r = await tx.order.updateMany({ where: { id: o.id, status: "PENDING_PAYMENT" }, data: { status: "CANCELLED", expiresAt: null } });
      if (r.count !== 1) continue; // already paid or cancelled by another request
      cancelled++;
      for (const item of o.items) {
        await tx.$executeRaw`
          UPDATE "Inventory" SET "reserved" = GREATEST("reserved" - ${item.quantity}, 0), "updatedAt" = NOW()
          WHERE "productId" = ${item.productId}`;
      }
    }
    if (cancelled) {
      await tx.payment.updateMany({ where: { id: paymentId, status: "PENDING" }, data: { status: "FAILED" } });
      await tx.auditLog.create({
        data: { actorId, action: `order.cancelled.${reason}`, entityType: "Payment", entityId: paymentId, after: { orders: orders.map((o) => o.number) } },
      });
    }
    return cancelled;
  });
}

/**
 * Release stock held by unpaid orders whose payment window has passed.
 * Called on checkout and when order lists are opened. In production also run it
 * every few minutes from a scheduled job (e.g. a Vercel Cron calling an API route).
 */
export async function releaseExpiredOrders() {
  const expired = await prisma.order.findMany({
    where: { status: "PENDING_PAYMENT", expiresAt: { lt: new Date() }, paymentId: { not: null } },
    select: { paymentId: true },
    distinct: ["paymentId"],
    take: 100,
  });
  for (const o of expired) await cancelPayment(o.paymentId!, null, "expired");
  return expired.length;
}

// ── Reading orders ─────────────────────────────────

const orderInclude = {
  items: { include: { product: { select: { slug: true, images: { where: { isPrimary: true }, take: 1, select: { url: true } } } } } },
  seller: { select: { id: true, storeName: true } },
  customer: { select: { firstName: true, lastName: true, email: true } },
  shipment: true,
  payment: { select: { id: true, status: true, provider: true } },
  returns: { orderBy: { createdAt: "desc" }, take: 1 },
} satisfies Prisma.OrderInclude;

type OrderRow = Prisma.OrderGetPayload<{ include: typeof orderInclude }>;

export interface ShippingAddress {
  fullName: string;
  email: string;
  phone: string;
  street: string;
  city: string;
  postalCode: string;
  country: string;
}

function toOrder(o: OrderRow) {
  return {
    id: o.id,
    number: o.number,
    status: o.status as OrderStatus,
    createdAt: o.createdAt,
    expiresAt: o.expiresAt,
    subtotalCents: o.subtotalCents,
    shippingCents: o.shippingCents,
    serviceFeeCents: o.serviceFeeCents,
    taxCents: o.taxCents,
    totalCents: o.totalCents,
    deliveryMethod: o.deliveryMethod,
    address: o.shippingAddress as unknown as ShippingAddress,
    seller: o.seller,
    customer: { name: `${o.customer.firstName} ${o.customer.lastName}`, email: o.customer.email },
    payment: o.payment,
    ret: o.returns[0]
      ? { id: o.returns[0].id, status: o.returns[0].status as ReturnStatus, reason: o.returns[0].reason, details: o.returns[0].details, resolutionNote: o.returns[0].resolutionNote, refundCents: o.returns[0].refundCents, createdAt: o.returns[0].createdAt, updatedAt: o.returns[0].updatedAt }
      : null,
    shipment: o.shipment ? { carrier: o.shipment.carrier, trackingNumber: o.shipment.trackingNumber, shippedAt: o.shipment.shippedAt, deliveredAt: o.shipment.deliveredAt } : null,
    items: o.items.map((i) => ({
      id: i.id,
      productId: i.productId,
      title: i.titleSnapshot,
      partNumber: i.partNumber,
      unitPriceCents: i.unitPriceCents,
      quantity: i.quantity,
      slug: i.product.slug,
      imageUrl: i.product.images[0]?.url ?? null,
    })),
  };
}
export type OrderView = ReturnType<typeof toOrder>;

export async function customerOrders(customerId: string) {
  await releaseExpiredOrders();
  const rows = await prisma.order.findMany({ where: { customerId }, include: orderInclude, orderBy: { createdAt: "desc" }, take: 100 });
  return rows.map(toOrder);
}

/** One order of this customer — looked up by number AND customer id, so nobody can open someone else's order. */
export async function customerOrder(customerId: string, number: string) {
  await releaseExpiredOrders();
  const row = await prisma.order.findFirst({ where: { number, customerId }, include: orderInclude });
  return row ? toOrder(row) : null;
}

export async function sellerOrders(sellerId: string, { status, take = 200 }: { status?: OrderStatus; take?: number } = {}) {
  await releaseExpiredOrders();
  const rows = await prisma.order.findMany({
    where: { sellerId, ...(status ? { status } : {}) },
    include: orderInclude,
    orderBy: { createdAt: "desc" },
    take,
  });
  return rows.map(toOrder);
}

export async function sellerOrder(sellerId: string, orderId: string) {
  const row = await prisma.order.findFirst({ where: { id: orderId, sellerId }, include: orderInclude });
  return row ? toOrder(row) : null;
}

export async function allOrders({ status, q, take = 200 }: { status?: OrderStatus; q?: string; take?: number } = {}) {
  await releaseExpiredOrders();
  const rows = await prisma.order.findMany({
    where: {
      ...(status ? { status } : {}),
      ...(q
        ? { OR: [{ number: { contains: q, mode: "insensitive" } }, { customer: { email: { contains: q, mode: "insensitive" } } }, { seller: { storeName: { contains: q, mode: "insensitive" } } }] }
        : {}),
    },
    include: orderInclude,
    orderBy: { createdAt: "desc" },
    take,
  });
  return rows.map(toOrder);
}

/** Orders that have a return, newest return first — for the seller (sellerId) or admin (no sellerId). */
export async function ordersWithReturns({ sellerId, status }: { sellerId?: string; status?: ReturnStatus } = {}) {
  const returns = await prisma.return.findMany({
    where: { ...(status ? { status } : {}), ...(sellerId ? { order: { sellerId } } : {}) },
    orderBy: { createdAt: "desc" },
    select: { orderId: true },
    take: 200,
  });
  const ids = [...new Set(returns.map((r) => r.orderId))];
  const rows = await prisma.order.findMany({ where: { id: { in: ids } }, include: orderInclude });
  return ids.map((id) => rows.find((r) => r.id === id)).filter((r): r is OrderRow => !!r).map(toOrder);
}

export async function adminOrder(orderId: string) {
  const row = await prisma.order.findUnique({ where: { id: orderId }, include: orderInclude });
  return row ? toOrder(row) : null;
}

// ── Seller fulfilment ──────────────────────────────

/** Move an order one step forward. The seller id comes from the session, never from the form. */
export async function advanceOrder(input: { sellerId: string; actorId: string; orderId: string; action: FulfilmentAction; carrier?: string; trackingNumber?: string }) {
  const step = fulfilmentSteps[input.action];
  return prisma.$transaction(async (tx) => {
    const r = await tx.order.updateMany({
      where: { id: input.orderId, sellerId: input.sellerId, status: step.from },
      data: { status: step.to },
    });
    if (r.count !== 1) throw new OrderError("This order was already updated. Refresh the page.");

    if (input.action === "ship") {
      const data = { carrier: input.carrier ?? null, trackingNumber: input.trackingNumber ?? null, shippedAt: new Date() };
      await tx.shipment.upsert({ where: { orderId: input.orderId }, update: data, create: { orderId: input.orderId, ...data } });
    }
    if (input.action === "deliver") {
      await tx.shipment.upsert({ where: { orderId: input.orderId }, update: { deliveredAt: new Date() }, create: { orderId: input.orderId, deliveredAt: new Date() } });
    }
    await tx.auditLog.create({
      data: {
        actorId: input.actorId,
        action: `order.${step.to.toLowerCase()}`,
        entityType: "Order",
        entityId: input.orderId,
        before: { status: step.from },
        after: { status: step.to, ...(input.action === "ship" ? { carrier: input.carrier, trackingNumber: input.trackingNumber } : {}) },
      },
    });
  });
}

// ── Dashboard numbers ──────────────────────────────

const PAID = ["PAYMENT_CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED"] as const;

export async function orderStats(where: Prisma.OrderWhereInput = {}) {
  const [orders, toFulfil, revenue, returned] = await prisma.$transaction([
    prisma.order.count({ where: { ...where, status: { not: "CANCELLED" } } }),
    prisma.order.count({ where: { ...where, status: { in: ["PAYMENT_CONFIRMED", "PROCESSING"] } } }),
    prisma.order.aggregate({ where: { ...where, status: { in: [...PAID] } }, _sum: { totalCents: true } }),
    prisma.return.count({ where: { status: "REQUESTED", ...(where.sellerId ? { order: { sellerId: where.sellerId as string } } : {}) } }),
  ]);
  return { orders, toFulfil, revenue: revenue._sum.totalCents ?? 0, pendingReturns: returned };
}
