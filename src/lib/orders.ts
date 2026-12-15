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

// ── Returns ─────────────────────────────────────────

/** Days after delivery during which a customer can request a return (see /help/returns-warranty). */
export const RETURN_WINDOW_DAYS = 14;

export type ReturnStatus = "REQUESTED" | "APPROVED" | "REJECTED" | "RECEIVED" | "REFUNDED";

export const returnStatusLabel: Record<ReturnStatus, string> = {
  REQUESTED: "Return requested",
  APPROVED: "Return approved",
  REJECTED: "Return rejected",
  RECEIVED: "Part received back",
  REFUNDED: "Refunded",
};

export const returnReasons = [
  "Doesn't fit my vehicle",
  "Not as described",
  "Damaged or faulty",
  "Wrong part sent",
  "Changed my mind",
  "Other",
] as const;

/**
 * Return steps. Sellers decide on their own orders; admin can do every step and is
 * the only one who records the refund (until the payment gateway refunds automatically).
 *   REQUESTED → APPROVED (customer sends the part back) or REJECTED (note required)
 *   APPROVED  → RECEIVED (seller checked the part; order becomes RETURNED)
 *   RECEIVED  → REFUNDED (admin; order becomes REFUNDED)
 */
export const returnSteps = {
  approve: { from: "REQUESTED", to: "APPROVED", label: "Approve return", admin: false },
  reject: { from: "REQUESTED", to: "REJECTED", label: "Reject", admin: false },
  receive: { from: "APPROVED", to: "RECEIVED", label: "Part received back", admin: false },
  refund: { from: "RECEIVED", to: "REFUNDED", label: "Mark refunded", admin: true },
} as const satisfies Record<string, { from: ReturnStatus; to: ReturnStatus; label: string; admin: boolean }>;

export type ReturnAction = keyof typeof returnSteps;
