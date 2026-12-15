"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/server/db";
import { assertRole, AuthError, getCurrentUser } from "@/server/auth/session";
import { advanceOrder, cancelPayment, OrderError } from "@/server/orders";
import { decideReturn, requestReturn } from "@/server/returns";
import { returnDecisionSchema, returnRequestSchema } from "@/lib/validation";

export interface OrderActionState {
  ok?: boolean;
  error?: string;
  fields?: Record<string, string | undefined>;
}

/** Customer cancels an unpaid order. Every unpaid order from the same checkout is cancelled with it. */
export async function cancelMyOrder(_prev: OrderActionState | undefined, formData: FormData): Promise<OrderActionState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Please sign in again" };
  const number = String(formData.get("number") ?? "");
  const order = await prisma.order.findFirst({ where: { number, customerId: user.id }, select: { paymentId: true, status: true } });
  if (!order?.paymentId) return { error: "Order not found" };
  if (order.status !== "PENDING_PAYMENT") return { error: "Only orders waiting for payment can be cancelled here. For paid orders, please contact support." };
  await cancelPayment(order.paymentId, user.id, "customer");
  revalidatePath("/account/orders");
  revalidatePath(`/account/orders/${number}`);
  return { ok: true };
}

const advanceSchema = z
  .object({
    orderId: z.string().min(1).max(40),
    action: z.enum(["accept", "ship", "deliver"]),
    carrier: z.string().trim().max(60).optional(),
    trackingNumber: z.string().trim().max(80).optional(),
  })
  .refine((d) => d.action !== "ship" || (d.carrier && d.carrier.length >= 2), { path: ["carrier"], message: "Enter the carrier (e.g. DPD)" })
  .refine((d) => d.action !== "ship" || (d.trackingNumber && d.trackingNumber.length >= 4), { path: ["trackingNumber"], message: "Enter the tracking number" });

/** Seller moves their own order one step forward (Paid → Processing → Shipped → Delivered). */
export async function advanceSellerOrder(_prev: OrderActionState | undefined, formData: FormData): Promise<OrderActionState> {
  let user;
  try {
    user = await assertRole(["SELLER"]);
  } catch (e) {
    return { error: e instanceof AuthError ? e.message : "Not allowed" };
  }
  if (!user.seller) return { error: "No store is linked to this account" };

  const parsed = advanceSchema.safeParse({
    orderId: formData.get("orderId"),
    action: formData.get("action"),
    carrier: formData.get("carrier") ?? undefined,
    trackingNumber: formData.get("trackingNumber") ?? undefined,
  });
  if (!parsed.success) {
    const fe = parsed.error.flatten().fieldErrors;
    return { error: "Please check the highlighted fields.", fields: Object.fromEntries(Object.entries(fe).map(([k, v]) => [k, v?.[0]])) };
  }

  try {
    await advanceOrder({ sellerId: user.seller.id, actorId: user.id, ...parsed.data });
  } catch (e) {
    return { error: e instanceof OrderError ? e.message : "Could not update the order. Please try again." };
  }
  revalidatePath("/seller");
  revalidatePath("/seller/orders");
  revalidatePath(`/seller/orders/${parsed.data.orderId}`);
  return { ok: true };
}

/** Admin cancels an unpaid order (and the rest of its checkout), releasing the reserved stock. */
export async function adminCancelOrder(_prev: OrderActionState | undefined, formData: FormData): Promise<OrderActionState> {
  let admin;
  try {
    admin = await assertRole(["ADMIN"]);
  } catch (e) {
    return { error: e instanceof AuthError ? e.message : "Not allowed" };
  }
  const orderId = String(formData.get("orderId") ?? "");
  const order = await prisma.order.findUnique({ where: { id: orderId }, select: { paymentId: true, status: true } });
  if (!order?.paymentId) return { error: "Order not found" };
  if (order.status !== "PENDING_PAYMENT") return { error: "Only unpaid orders can be cancelled. Paid orders need a refund (payments stage)." };
  await cancelPayment(order.paymentId, admin.id, "admin");
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${orderId}`);
  return { ok: true };
}

const firstErrors = (fe: Record<string, string[] | undefined>) => Object.fromEntries(Object.entries(fe).map(([k, v]) => [k, v?.[0]]));

/** Customer asks to return a delivered order. */
export async function requestMyReturn(_prev: OrderActionState | undefined, formData: FormData): Promise<OrderActionState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Please sign in again" };
  const parsed = returnRequestSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: "Please check the highlighted fields.", fields: firstErrors(parsed.error.flatten().fieldErrors) };
  try {
    await requestReturn({ customerId: user.id, ...parsed.data });
  } catch (e) {
    return { error: e instanceof OrderError ? e.message : "Could not send the request. Please try again." };
  }
  revalidatePath(`/account/orders/${parsed.data.number}`);
  revalidatePath("/account/orders");
  return { ok: true };
}

/** Seller (own orders) or admin moves a return one step: approve / reject / receive / refund (admin). */
export async function decideReturnAction(_prev: OrderActionState | undefined, formData: FormData): Promise<OrderActionState> {
  let user;
  try {
    user = await assertRole(["SELLER", "ADMIN"]);
  } catch (e) {
    return { error: e instanceof AuthError ? e.message : "Not allowed" };
  }
  const raw = Object.fromEntries(formData);
  const parsed = returnDecisionSchema.safeParse({ ...raw, note: raw.note || undefined, refund: raw.refund || undefined, restock: raw.restock || undefined });
  if (!parsed.success) return { error: "Please check the highlighted fields.", fields: firstErrors(parsed.error.flatten().fieldErrors) };
  const d = parsed.data;
  try {
    await decideReturn({
      actor: { id: user.id, role: user.role, sellerId: user.seller?.id },
      returnId: d.returnId,
      action: d.action,
      note: d.note,
      restock: d.restock === "on",
      refundCents: d.refund,
    });
  } catch (e) {
    return { error: e instanceof OrderError ? e.message : "Could not update the return. Please try again." };
  }
  for (const p of ["/seller", "/seller/returns", "/seller/orders", "/admin", "/admin/returns", "/admin/orders"]) revalidatePath(p, "layout");
  return { ok: true };
}
