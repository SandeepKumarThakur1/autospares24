import Link from "next/link";
import { Check, Package, Truck, Undo2 } from "lucide-react";
import { OrderStatusBadge, ReturnStatusBadge } from "@/components/dashboard/status-badge";
import { ProductPhoto } from "@/components/product/product-photo";
import { formatPrice } from "@/lib/money";
import { deliveryLabel, type OrderStatus } from "@/lib/orders";
import { countryNames } from "@/data/sellers";
import { cn } from "@/lib/utils";
import type { OrderView } from "@/server/orders";

const track: { status: OrderStatus; label: string }[] = [
  { status: "PENDING_PAYMENT", label: "Placed" },
  { status: "PAYMENT_CONFIRMED", label: "Paid" },
  { status: "PROCESSING", label: "Processing" },
  { status: "SHIPPED", label: "Shipped" },
  { status: "DELIVERED", label: "Delivered" },
];

export const formatDate = (d: Date | string) => new Date(d).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

/** Progress bar Placed → Paid → Processing → Shipped → Delivered. */
export function OrderProgress({ status }: { status: OrderStatus }) {
  const at = track.findIndex((t) => t.status === status);
  if (at === -1) return null; // cancelled / returned / refunded: the badge says it all
  return (
    <ol className="grid grid-cols-5 gap-1 text-center text-[11px] font-semibold sm:text-xs">
      {track.map((t, i) => (
        <li key={t.status} className="flex flex-col items-center gap-1.5">
          <span className={cn("h-1.5 w-full rounded-full", i <= at ? "bg-ok-600" : "bg-ink-200")} />
          <span className={cn("flex items-center gap-1", i <= at ? "text-ink-900" : "text-ink-400")}>
            {i < at && <Check className="size-3 text-ok-600" />}
            {t.label}
          </span>
        </li>
      ))}
    </ol>
  );
}

/** Full order view, shared by customer, seller and admin pages. `productLinks` links items to their public page. */
export function OrderDetail({ order, productLinks = true, showCustomer = false, showSeller = true }: { order: OrderView; productLinks?: boolean; showCustomer?: boolean; showSeller?: boolean }) {
  const a = order.address;
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="space-y-6">
        <section className="rounded-[var(--radius-card)] bg-white p-5 ring-1 ring-ink-200">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-ink-500">Placed {formatDate(order.createdAt)}{showSeller && <> · sold by <span className="font-semibold text-ink-900">{order.seller.storeName}</span></>}</p>
            <OrderStatusBadge status={order.status} />
          </div>
          <OrderProgress status={order.status} />
          <ul className="mt-5 divide-y divide-ink-100">
            {order.items.map((i) => (
              <li key={i.id} className="flex items-center gap-4 py-3">
                <ProductPhoto url={i.imageUrl} alt={i.title} icon="engine" seed={i.productId} size="sm" className="size-16 shrink-0 rounded-lg" sizes="64px" />
                <div className="min-w-0 flex-1">
                  {productLinks ? (
                    <Link href={`/parts/${i.slug}`} className="line-clamp-2 font-medium text-ink-900 hover:underline">{i.title}</Link>
                  ) : (
                    <p className="line-clamp-2 font-medium text-ink-900">{i.title}</p>
                  )}
                  <p className="text-sm text-ink-500">{i.partNumber ? <>Part no. <span className="font-mono">{i.partNumber}</span> · </> : null}{i.quantity} × {formatPrice(i.unitPriceCents)}</p>
                </div>
                <span className="font-semibold">{formatPrice(i.unitPriceCents * i.quantity)}</span>
              </li>
            ))}
          </ul>
        </section>

        {order.shipment && (order.shipment.trackingNumber || order.shipment.deliveredAt) && (
          <section className="rounded-[var(--radius-card)] bg-white p-5 ring-1 ring-ink-200">
            <h2 className="flex items-center gap-2 font-bold text-ink-900"><Truck className="size-4 text-accent-600" /> Shipment</h2>
            <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
              {order.shipment.carrier && <div><dt className="text-ink-500">Carrier</dt><dd className="font-medium text-ink-900">{order.shipment.carrier}</dd></div>}
              {order.shipment.trackingNumber && <div><dt className="text-ink-500">Tracking number</dt><dd className="font-mono font-medium text-ink-900">{order.shipment.trackingNumber}</dd></div>}
              {order.shipment.shippedAt && <div><dt className="text-ink-500">Shipped</dt><dd className="text-ink-900">{formatDate(order.shipment.shippedAt)}</dd></div>}
              {order.shipment.deliveredAt && <div><dt className="text-ink-500">Delivered</dt><dd className="text-ink-900">{formatDate(order.shipment.deliveredAt)}</dd></div>}
            </dl>
          </section>
        )}
      </div>

      <aside className="space-y-4">
        <section className="rounded-[var(--radius-card)] bg-white p-5 text-sm ring-1 ring-ink-200">
          <h2 className="font-bold text-ink-900">Summary</h2>
          <dl className="mt-3 space-y-2">
            <div className="flex justify-between"><dt className="text-ink-500">Parts</dt><dd>{formatPrice(order.subtotalCents)}</dd></div>
            <div className="flex justify-between"><dt className="text-ink-500">Delivery</dt><dd>{formatPrice(order.shippingCents)}</dd></div>
            <div className="flex justify-between"><dt className="text-ink-500">Service fee</dt><dd>{formatPrice(order.serviceFeeCents)}</dd></div>
            <div className="flex justify-between border-t border-ink-100 pt-2 text-base font-bold text-ink-900"><dt>Total</dt><dd>{formatPrice(order.totalCents)}</dd></div>
            <div className="flex justify-between text-xs text-ink-500"><dt>incl. VAT</dt><dd>{formatPrice(order.taxCents)}</dd></div>
          </dl>
        </section>
        <section className="rounded-[var(--radius-card)] bg-white p-5 text-sm ring-1 ring-ink-200">
          <h2 className="flex items-center gap-2 font-bold text-ink-900"><Package className="size-4 text-accent-600" /> Delivery</h2>
          <p className="mt-2 text-ink-600">{deliveryLabel[order.deliveryMethod] ?? order.deliveryMethod}</p>
          <p className="mt-2 text-ink-900">
            {a.fullName}<br />{a.street}<br />{a.postalCode} {a.city}, {countryNames[a.country] ?? a.country}
          </p>
          <p className="mt-2 text-ink-500">{a.phone}<br />{a.email}</p>
          {showCustomer && <p className="mt-3 border-t border-ink-100 pt-3 text-ink-500">Account: <span className="text-ink-900">{order.customer.name}</span> · {order.customer.email}</p>}
        </section>
      </aside>
    </div>
  );
}

/** "Turbocharger" or "Turbocharger + 2 more" — for order tables. */
export function itemsLabel(order: Pick<OrderView, "items">) {
  const [first, ...rest] = order.items;
  if (!first) return "";
  return rest.length ? `${first.title} + ${rest.length} more` : first.quantity > 1 ? `${first.quantity} × ${first.title}` : first.title;
}

/** The return of an order: reason, details, reply and refund. `children` = action buttons. */
export function ReturnSummary({ ret, children }: { ret: NonNullable<OrderView["ret"]>; children?: React.ReactNode }) {
  return (
    <section className="rounded-[var(--radius-card)] bg-white p-5 ring-1 ring-ink-200">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 font-bold text-ink-900"><Undo2 className="size-4 text-accent-600" /> Return</h2>
        <ReturnStatusBadge status={ret.status} />
      </div>
      <dl className="mt-3 space-y-2 text-sm">
        <div><dt className="text-ink-500">Requested {formatDate(ret.createdAt)}</dt><dd className="font-medium text-ink-900">{ret.reason}</dd></div>
        {ret.details && <div><dt className="text-ink-500">Customer&apos;s description</dt><dd className="whitespace-pre-line text-ink-900">{ret.details}</dd></div>}
        {ret.resolutionNote && <div><dt className="text-ink-500">Reply</dt><dd className="whitespace-pre-line text-ink-900">{ret.resolutionNote}</dd></div>}
        {ret.refundCents != null && <div><dt className="text-ink-500">Refunded</dt><dd className="font-semibold text-ink-900">{formatPrice(ret.refundCents)}</dd></div>}
      </dl>
      {children && <div className="mt-4 border-t border-ink-100 pt-4">{children}</div>}
    </section>
  );
}

/** What the customer should do next, in plain words. */
export const returnNextStep: Record<string, string> = {
  REQUESTED: "The seller is reviewing your request.",
  APPROVED: "Your return is approved. Send the part back to the seller (see the reply above), then the seller confirms when it arrives.",
  REJECTED: "The seller rejected this return. If you disagree, contact support@autospares24.com with the order number.",
  RECEIVED: "The seller received the part. Your refund is being processed.",
  REFUNDED: "Your refund has been issued. It can take a few working days to show on your account.",
};
