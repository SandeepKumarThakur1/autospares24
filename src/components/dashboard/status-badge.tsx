import { Badge } from "@/components/ui/badge";
import { orderStatusLabel, type OrderStatus } from "@/data/orders";

const tone: Record<OrderStatus, "neutral" | "accent" | "ok" | "info" | "warn" | "danger"> = {
  PENDING_PAYMENT: "warn", PAYMENT_CONFIRMED: "info", PROCESSING: "accent", SHIPPED: "info",
  DELIVERED: "ok", CANCELLED: "danger", RETURNED: "neutral", REFUNDED: "neutral",
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <Badge tone={tone[status]}>{orderStatusLabel[status]}</Badge>;
}
