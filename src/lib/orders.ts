// Order status names and labels — safe to use in browser and server code.
// They mirror the OrderStatus enum in prisma/schema.prisma.

export type OrderStatus =
  | "PENDING_PAYMENT"
  | "PAYMENT_CONFIRMED"
  | "PROCESSING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED"
  | "RETURNED"
  | "REFUNDED";

export const orderStatusLabel: Record<OrderStatus, string> = {
  PENDING_PAYMENT: "Pending payment",
  PAYMENT_CONFIRMED: "Paid",
  PROCESSING: "Processing",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
  RETURNED: "Returned",
  REFUNDED: "Refunded",
};

/** Statuses that count as a paid sale (used for revenue). */
export const PAID_STATUSES: OrderStatus[] = ["PAYMENT_CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED"];

/**
 * Seller fulfilment steps. A seller can only move an order one step forward:
 * Paid → Processing → Shipped (with tracking) → Delivered.
 */
export const fulfilmentSteps = {
  accept: { from: "PAYMENT_CONFIRMED", to: "PROCESSING", label: "Start processing" },
  ship: { from: "PROCESSING", to: "SHIPPED", label: "Mark as shipped" },
  deliver: { from: "SHIPPED", to: "DELIVERED", label: "Mark as delivered" },
} as const satisfies Record<string, { from: OrderStatus; to: OrderStatus; label: string }>;

export type FulfilmentAction = keyof typeof fulfilmentSteps;

export const deliveryLabel: Record<string, string> = {
  standard: "Standard courier",
  express: "Express courier",
  pickup: "Parcel locker",
};

/** Minutes an unpaid order keeps its stock reserved. */
export const PAYMENT_WINDOW_MINUTES = 30;
