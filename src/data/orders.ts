import { products } from "./products";

// Demo orders for dashboard previews. Real orders are created by checkout.
export type OrderStatus = "PENDING_PAYMENT" | "PAYMENT_CONFIRMED" | "PROCESSING" | "SHIPPED" | "DELIVERED" | "CANCELLED" | "RETURNED" | "REFUNDED";

export interface DemoOrder {
  id: string;
  number: string;
  customer: string;
  country: string;
  sellerId: string;
  productId: string;
  totalCents: number;
  status: OrderStatus;
  createdAt: string;
}

const statuses: OrderStatus[] = ["PAYMENT_CONFIRMED", "PROCESSING", "PROCESSING", "SHIPPED", "SHIPPED", "DELIVERED", "DELIVERED", "DELIVERED", "PENDING_PAYMENT", "CANCELLED", "RETURNED"];
const names = ["Jonas P.", "Laura K.", "Marek W.", "Anna S.", "Tomas G.", "Elena R.", "Pieter V.", "Sofia M.", "Lukas B.", "Ieva D.", "Karl H.", "Marta L."];
const countries = ["LT", "LV", "EE", "PL", "DE", "LT", "LT"];

export const orders: DemoOrder[] = products.slice(0, 60).map((p, i) => ({
  id: `or_${i + 1}`,
  number: `AS24-2026-${String(104210 + i * 37)}`,
  customer: names[i % names.length],
  country: countries[i % countries.length],
  sellerId: p.sellerId,
  productId: p.id,
  totalCents: p.priceCents + 990 + Math.max(150, Math.round(p.priceCents * 0.025)),
  status: statuses[i % statuses.length],
  createdAt: new Date(Date.UTC(2026, 10, 23) - i * 7 * 3600000).toISOString(),
}));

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
