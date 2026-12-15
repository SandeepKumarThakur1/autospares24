import { Badge } from "@/components/ui/badge";
import { orderStatusLabel, type OrderStatus } from "@/data/orders";

type Tone = "neutral" | "accent" | "ok" | "info" | "warn" | "danger";

const tone: Record<OrderStatus, Tone> = {
  PENDING_PAYMENT: "warn", PAYMENT_CONFIRMED: "info", PROCESSING: "accent", SHIPPED: "info",
  DELIVERED: "ok", CANCELLED: "danger", RETURNED: "neutral", REFUNDED: "neutral",
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <Badge tone={tone[status]}>{orderStatusLabel[status]}</Badge>;
}

const returnTone: Record<string, Tone> = {
  REQUESTED: "warn", APPROVED: "info", RECEIVED: "accent",
  REFUNDED: "ok", REJECTED: "danger", CANCELLED: "neutral",
};

export function ReturnStatusBadge({ status }: { status: string }) {
  const label = status.charAt(0) + status.slice(1).toLowerCase().replace(/_/g, " ");
  return <Badge tone={returnTone[status] ?? "neutral"}>{label}</Badge>;
}