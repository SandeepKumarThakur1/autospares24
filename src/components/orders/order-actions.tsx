"use client";

import { useActionState } from "react";
import { advanceSellerOrder, adminCancelOrder, cancelMyOrder, decideReturnAction, requestMyReturn, type OrderActionState } from "@/server/actions/orders";
import { fulfilmentSteps, returnReasons, returnSteps, RETURN_WINDOW_DAYS, type OrderStatus, type ReturnStatus } from "@/lib/orders";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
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

/** Customer: request a return for a delivered order. */
export function RequestReturn({ number, deadline }: { number: string; deadline: string }) {
  const [state, action, pending] = useActionState<OrderActionState | undefined, FormData>(requestMyReturn, undefined);
  if (state?.ok) return <Alert tone="ok" title="Return requested">The seller will reply soon. You&apos;ll see the answer on this page.</Alert>;
  return (
    <details className="group rounded-[var(--radius-card)] bg-white ring-1 ring-ink-200">
      <summary className="flex cursor-pointer items-center justify-between gap-3 p-5 font-bold text-ink-900">
        Return this order
        <span className="text-sm font-normal text-ink-500">Possible until {deadline}</span>
      </summary>
      <form action={action} className="space-y-4 border-t border-ink-100 p-5">
        <input type="hidden" name="number" value={number} />
        <p className="text-sm text-ink-600">You can return parts within {RETURN_WINDOW_DAYS} days of delivery, in the same condition and with seller markings intact. The refund is issued after the seller receives and checks the part.</p>
        <Field label="Reason" error={state?.fields?.reason}>
          <Select name="reason" defaultValue="" aria-invalid={!!state?.fields?.reason}>
            <option value="" disabled>Choose a reason</option>
            {returnReasons.map((r) => <option key={r} value={r}>{r}</option>)}
          </Select>
        </Field>
        <Field label="What is the problem?" error={state?.fields?.details}>
          <Textarea name="details" maxLength={1000} placeholder="e.g. The connector is different from the one on my car" aria-invalid={!!state?.fields?.details} />
        </Field>
        {state?.error && !state.fields && <p className="text-sm text-danger-600">{state.error}</p>}
        <Button disabled={pending}>{pending ? "Sending…" : "Request return"}</Button>
      </form>
    </details>
  );
}

/** Seller / admin: the buttons for the next return step. */
export function ReturnDecision({ returnId, status, isAdmin, orderTotalCents }: { returnId: string; status: ReturnStatus; isAdmin: boolean; orderTotalCents: number }) {
  const [state, action, pending] = useActionState<OrderActionState | undefined, FormData>(decideReturnAction, undefined);
  const steps = Object.entries(returnSteps).filter(([, s]) => s.from === status && (isAdmin || !s.admin));

  if (status === "RECEIVED" && !isAdmin) return <p className="text-sm text-ink-500">Part received. The refund is issued by the Auto Spares 24 team.</p>;
  if (steps.length === 0) return null;

  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="returnId" value={returnId} />
      {status === "REQUESTED" && (
        <Field label="Note to the customer" hint="Required when rejecting. Optional when approving — e.g. where to send the part." error={state?.fields?.note}>
          <Textarea name="note" maxLength={500} className="min-h-20" aria-invalid={!!state?.fields?.note} />
        </Field>
      )}
      {status === "APPROVED" && (
        <label className="flex items-center gap-2 text-sm text-ink-700">
          <input type="checkbox" name="restock" defaultChecked className="accent-accent-600" /> Put the part back in stock
        </label>
      )}
      {status === "RECEIVED" && isAdmin && (
        <Field label="Refunded amount (EUR)" hint="Refund the customer through the payment provider first, then record it here." error={state?.fields?.refund}>
          <Input name="refund" defaultValue={(orderTotalCents / 100).toFixed(2)} inputMode="decimal" className="max-w-40" aria-invalid={!!state?.fields?.refund} />
        </Field>
      )}
      <div className="flex flex-wrap gap-2">
        {steps.map(([key, s]) => (
          <Button key={key} name="action" value={key} disabled={pending} variant={key === "reject" ? "outline" : "primary"} size="sm">{s.label}</Button>
        ))}
      </div>
      {state?.error && <p className="text-sm text-danger-600">{state.error}</p>}
      {state?.ok && <p className="text-sm text-ok-700">Return updated.</p>}
    </form>
  );
}
