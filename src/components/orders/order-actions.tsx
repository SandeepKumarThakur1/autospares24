"use client";

import { useActionState } from "react";
import { advanceSellerOrder, adminCancelOrder, cancelMyOrder, type OrderActionState } from "@/server/actions/orders";
import { fulfilmentSteps, type OrderStatus } from "@/lib/orders";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { Alert } from "@/components/ui/alert";

/** Customer: cancel an order that is still waiting for payment. */
export function CancelMyOrder({ number, multi }: { number: string; multi: boolean }) {
  const [state, action, pending] = useActionState<OrderActionState | undefined, FormData>(cancelMyOrder, undefined);
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!window.confirm(multi ? "Cancel this checkout? All orders from it that are not paid will be cancelled." : "Cancel this order?")) e.preventDefault();
      }}
    >
      <input type="hidden" name="number" value={number} />
      <Button variant="outline" size="sm" disabled={pending}>{pending ? "Cancelling…" : "Cancel order"}</Button>
      {state?.error && <p className="mt-2 text-sm text-danger-600">{state.error}</p>}
    </form>
  );
}

/** Customer: complete the test payment for an unpaid order (development only). */
export function PayTestOrder({ paymentId }: { paymentId: string }) {
  async function pay(_: string | null, __: FormData) {
    const res = await fetch("/api/payments/demo", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ paymentId }) });
    if (res.ok) {
      window.location.reload();
      return null;
    }
    const data = await res.json().catch(() => ({}));
    return (data?.error?.message as string) ?? "Payment failed";
  }
  const [error, action, pending] = useActionState<string | null, FormData>(pay, null);
  return (
    <form action={action}>
      <Button size="sm" disabled={pending}>{pending ? "Processing…" : "Pay now (test payment)"}</Button>
      {error && <p className="mt-2 text-sm text-danger-600">{error}</p>}
    </form>
  );
}

/** Seller: move the order to the next fulfilment step. Shipping asks for carrier + tracking number. */
export function SellerFulfilment({ orderId, status }: { orderId: string; status: OrderStatus }) {
  const [state, action, pending] = useActionState<OrderActionState | undefined, FormData>(advanceSellerOrder, undefined);
  const next = Object.entries(fulfilmentSteps).find(([, s]) => s.from === status);

  if (status === "PENDING_PAYMENT") return <Alert tone="warn" title="Waiting for payment">Don&apos;t ship yet — the customer hasn&apos;t paid. Unpaid orders are cancelled automatically.</Alert>;
  if (!next) return <p className="text-sm text-ink-500">No action needed for this order.</p>;
  const [key, step] = next;

  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="orderId" value={orderId} />
      <input type="hidden" name="action" value={key} />
      {key === "ship" && (
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Carrier" error={state?.fields?.carrier}><Input name="carrier" placeholder="e.g. DPD, DHL, Omniva" aria-invalid={!!state?.fields?.carrier} /></Field>
          <Field label="Tracking number" error={state?.fields?.trackingNumber}><Input name="trackingNumber" aria-invalid={!!state?.fields?.trackingNumber} /></Field>
        </div>
      )}
      <Button disabled={pending}>{pending ? "Saving…" : step.label}</Button>
      {state?.error && !state.fields && <p className="text-sm text-danger-600">{state.error}</p>}
      {state?.ok && <p className="text-sm text-ok-700">Order updated.</p>}
    </form>
  );
}

/** Admin: cancel an unpaid order and release its stock. */
export function AdminCancelOrder({ orderId }: { orderId: string }) {
  const [state, action, pending] = useActionState<OrderActionState | undefined, FormData>(adminCancelOrder, undefined);
  return (
    <form action={action} onSubmit={(e) => { if (!window.confirm("Cancel this unpaid order and release the reserved stock?")) e.preventDefault(); }}>
      <input type="hidden" name="orderId" value={orderId} />
      <Button variant="outline" size="sm" disabled={pending}>{pending ? "Cancelling…" : "Cancel unpaid order"}</Button>
      {state?.error && <p className="mt-2 text-sm text-danger-600">{state.error}</p>}
    </form>
  );
}
